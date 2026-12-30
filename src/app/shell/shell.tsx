"use client";
import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Diamond,
  Info,
  LifeBuoy,
  Link2,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  BottomNavigation,
  sections,
  type Section,
} from "../../components/navigation/bottom";
import { useKeyboard } from "../../components/navigation/use-keyboard";
import {
  Button,
  Field,
  Filters,
  Modal,
  Progress,
  SearchField,
  Switch,
  Toast,
} from "../../components/ui/controls";
import {
  CourseCard,
  MarathonCard,
  OfferCard,
  ResourceCard,
} from "../../components/ui/cards";
import { brand } from "../../components/brand/identity";
import { Word } from "../../components/brand/word";
import { Arrival } from "./arrival";
import {
  categories,
  currentLessonIndex,
  lead,
  lessons,
  marathon,
  materials,
  mentor,
  programs,
  resident,
  update,
} from "./demo";
import s from "./shell.module.css";

type Panel = { title: string; body: ReactNode };
const routes = [
  "home",
  "learn",
  "resources",
  "profile",
  "prompts",
  "references",
  "templates",
  "saved",
  "bookmarks",
];
function Row({
  icon: Icon,
  title,
  detail,
  action,
  locked = false,
  count,
}: {
  icon: LucideIcon;
  title: string;
  detail?: string;
  action: string | (() => void);
  locked?: boolean;
  count?: number;
}) {
  const content = (
    <>
      <Icon size={22} />
      <span>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
      {count !== undefined && <small>{count}</small>}
      {locked ? (
        <small className={s.lock}>
          <LockKeyhole size={14} />
          Resident
        </small>
      ) : typeof action === "string" ? (
        <ArrowUpRight size={18} />
      ) : (
        <ChevronRight size={18} />
      )}
    </>
  );
  return typeof action === "string" ? (
    <a
      className={s.row}
      href={action}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  ) : (
    <button className={s.row} onClick={action}>
      {content}
    </button>
  );
}
function Offers({
  one = false,
  open,
}: {
  one?: boolean;
  open: (title: string) => void;
}) {
  return (
    <div className={s.offers}>
      {!one && (
        <OfferCard
          title="Resident"
          description="Курсы и сообщество"
          icon={Diamond}
          art={<i className={s.crystal} />}
          status="В разработке"
          action="Подробнее"
          onOpen={() => open("Resident")}
        />
      )}
      <OfferCard
        title="One-on-One"
        description="Личное менторство"
        icon={Link2}
        art={<i className={s.rings} />}
        status="14 дней"
        action="Оставить заявку"
        onOpen={() => open("One-on-One")}
      />
    </div>
  );
}
function Finder() {
  return (
    <a
      className={s.finder}
      href={lead}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div>
        <h2>Lead Finder</h2>
        <p>
          Бесплатный бот для
          <br />
          поиска клиентов
        </p>
      </div>
      <i className={s.lens} aria-hidden="true" />
      <span>
        Открыть бота <ArrowUpRight size={18} />
      </span>
    </a>
  );
}
type Study = {
  title: string;
  word: ReactNode;
  src: string;
  compact: boolean;
  soft: boolean;
  motion: boolean;
};
export default function Shell({ study }: { study?: Study }) {
  const title = study?.title ?? brand.title;
  const branding = study?.word ?? <Word />;
  const [route, setRoute] = useState(0),
    [filter, setFilter] = useState("Все"),
    [query, setQuery] = useState("");
  const [saved, setSaved] = useState(["Анализ идеи проекта", "Awwwards"]),
    [notifications, setNotifications] = useState(false),
    [unread, setUnread] = useState(true);
  const [panel, setPanel] = useState<Panel | null>(null),
    [leaving, setLeaving] = useState(false),
    [toast, setToast] = useState("");
  const keyboard = useKeyboard();
  const tab = route < 4 ? route : route === 7 ? 3 : 2;
  const viewingSaved = route === 7 || route === 8;
  const offsets = useRef(new Map<number, number>());
  useEffect(() => {
    const read = () =>
      setRoute(Math.max(0, routes.indexOf(location.hash.slice(1))));
    read();
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("hashchange", read);
      history.scrollRestoration = previous;
    };
  }, []);
  useLayoutEffect(() => {
    const map = offsets.current;
    window.scrollTo(0, map.get(route) ?? 0);
    const record = () => map.set(route, window.scrollY);
    window.addEventListener("scroll", record);
    return () => window.removeEventListener("scroll", record);
  }, [route]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(
      () => {
        setLeaving(false);
        setPanel(null);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250,
    );
    return () => clearTimeout(timer);
  }, [leaving]);
  function go(next: number) {
    setToast("");
    if (next === route) {
      window.scrollTo(0, 0);
      return;
    }
    history.pushState({ shell: true }, "", "#" + routes[next]);
    setRoute(next);
  }
  function select(name: Section) {
    go(sections.indexOf(name));
  }
  function show(title: string, body: ReactNode) {
    setToast("");
    setPanel({ title, body });
  }
  function info(title: string, text: string) {
    show(title, <p>{text}</p>);
  }
  function offer(title: string) {
    if (title === "Resident") return info(title, resident);
    show(
      title,
      <>
        <p>{mentor}</p>
        <Field
          label="Над чем хочешь поработать?"
          placeholder="Например, сайт для студии"
          autoComplete="off"
        />
        <Button disabled>Отправка недоступна в демо</Button>
      </>,
    );
  }
  function resume() {
    show(
      marathon.title,
      <>
        <p>
          Пройдено {marathon.completed} из {marathon.total} уроков. Это
          демоверсия программы.
        </p>
        <ol className={s.lessons}>
          {lessons.map((title, i) => (
            <li
              key={title}
              aria-current={i === currentLessonIndex ? "step" : undefined}
            >
              <span>
                {i < marathon.completed ? (
                  <Check size={18} aria-label="Урок пройден" role="img" />
                ) : (
                  i + 1
                )}
              </span>
              <span>{title}</span>
            </li>
          ))}
        </ol>
      </>,
    );
  }
  function save(title: string, value: boolean) {
    setSaved((old) =>
      value ? [...old, title] : old.filter((t) => t !== title),
    );
    setToast(value ? "Добавлено в избранное" : "Закладка снята");
  }
  function category(index: number) {
    const item = categories[index];
    return (
      <Row
        key={item.title}
        {...item}
        detail={item.description}
        locked={index >= 3}
        action={() => (index >= 3 ? info(item.title, resident) : go(index + 4))}
      />
    );
  }
  const currentLesson = lessons[currentLessonIndex];
  const home = (
    <>
      <div className={s.grid}>
        <section className={s.hero}>
          <div
            id="organic-seed"
            role="img"
            aria-label="Серебристый росток из семени"
          />
          <h1>
            Твой путь
            <br />
            начинается здесь
          </h1>
        </section>
        <div className={s.stack}>
          <MarathonCard {...marathon} compact onOpen={resume} />
          <Offers open={offer} />
        </div>
      </div>
      <div className={s.grid}>
        <section>
          <button className={s.heading} onClick={() => go(2)}>
            Ресурсы <ArrowRight size={21} />
          </button>
          <Row
            title="Lead Finder"
            icon={ScanSearch}
            detail="Поиск клиентов в Telegram"
            action={lead}
          />
          {category(0)}
          {category(1)}
          {category(2)}
        </section>
        <div className={s.stack}>
          <section>
            <h2>Founder Journal</h2>
            <button
              className={s.story}
              onClick={() =>
                info(
                  "Как рождается " + title,
                  "Здесь будут заметки основателя о разработке продукта, решениях и ошибках. Это пример оформления первой записи.",
                )
              }
            >
              <span>Заметка основателя</span>
              <strong>Как рождается {title}</strong>
              <ChevronRight size={20} />
            </button>
          </section>
          <section>
            <h2>Обновления</h2>
            <Row
              icon={Bell}
              title="Поиск по библиотеке"
              action={() => info("Поиск по библиотеке", update)}
            />
          </section>
        </div>
      </div>
    </>
  );
  const learn = (
    <>
      <h1>Обучение</h1>
      <Filters
        options={["Все", "Бесплатно", "Resident"]}
        value={filter}
        onChange={setFilter}
        label="Доступ"
      />
      <div className={[s.grid, s.learning].join(" ")}>
        {filter !== "Resident" && (
          <MarathonCard
            {...marathon}
            art={<div className={s.bud} />}
            onOpen={resume}
          />
        )}
        {filter !== "Бесплатно" && (
          <div className={s.programColumn}>
            <section className={s.programs}>
              <div className={s.programHeading}>
                <h2>Resident</h2>
                <span id="program-status">
                  <LockKeyhole size={15} />В разработке
                </span>
              </div>
              {programs.map((p) => (
                <CourseCard
                  key={p.title}
                  {...p}
                  statusId="program-status"
                  locked
                  onOpen={() => info(p.title, resident)}
                />
              ))}
            </section>
            {filter === "Все" && <Offers one open={offer} />}
          </div>
        )}
      </div>
    </>
  );
  const search = query.trim().toLowerCase();
  const items = materials.filter((m) =>
    viewingSaved
      ? saved.includes(m.title)
      : route > 3
        ? m.category === route - 4
        : (m.title + " " + categories[m.category].title)
            .toLowerCase()
            .includes(search),
  );
  const list = (
    <div className={s.results}>
      {items.map((m) => (
        <ResourceCard
          key={m.title}
          compact
          title={m.title}
          description={
            viewingSaved || route === 2 ? categories[m.category].title : ""
          }
          external={Boolean(m.url)}
          onOpen={() =>
            m.url
              ? window.open(m.url, "_blank", "noopener,noreferrer")
              : info(
                  m.title,
                  "Демонстрационная карточка. Материал можно добавить в избранное. Содержимое появится после публикации.",
                )
          }
          saved={saved.includes(m.title)}
          onSave={(v) => save(m.title, v)}
        />
      ))}
      {!items.length && (
        <p role="status">
          {viewingSaved
            ? "Сохраняй материалы с помощью закладки в ресурсах."
            : "Ничего не найдено. Попробуй другое название."}
        </p>
      )}
      {!items.length &&
        (viewingSaved ? (
          <Button
            variant="text"
            onClick={() => {
              setQuery("");
              go(2);
            }}
          >
            К ресурсам <ArrowRight size={18} />
          </Button>
        ) : (
          <Button variant="text" onClick={() => setQuery("")}>
            Сбросить поиск
          </Button>
        ))}
    </div>
  );
  const favorites = (
    <Row
      title="Избранное"
      count={saved.length}
      icon={Bookmark}
      action={() => go(tab === 2 ? 8 : 7)}
    />
  );
  const resources = (
    <>
      <h1>Ресурсы</h1>
      <div className={[s.grid, s.resources].join(" ")}>
        <div className={s.stack}>
          <div
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target instanceof HTMLInputElement)
                e.target.blur();
            }}
          >
            <SearchField value={query} onChange={setQuery} />
          </div>
          {!search && <Finder />}
        </div>
        <section>
          <h2 aria-live="polite">
            {search ? "Результаты поиска · " + items.length : "Библиотека"}
          </h2>
          {search ? (
            list
          ) : (
            <>
              {categories.map((_, i) => category(i))}
              {favorites}
            </>
          )}
        </section>
      </div>
    </>
  );
  const profile = (
    <>
      <h1>Профиль</h1>
      <div className={s.grid}>
        <div className={s.stack}>
          <div className={s.person}>
            <i aria-hidden="true">А</i>
            <div>
              <h2>Артём</h2>
              <p>Бесплатный доступ · № 0042</p>
            </div>
          </div>
          <section>
            <h2>Моё обучение</h2>
            <button className={s.resume} onClick={resume}>
              <span>
                {currentLesson
                  ? "Урок " + (currentLessonIndex + 1)
                  : "Бесплатный марафон"}
                <b>
                  Пройдено {marathon.completed} из {marathon.total}
                </b>
              </span>
              {currentLesson && <strong>{currentLesson}</strong>}
              <Progress
                segments
                value={marathon.completed}
                total={marathon.total}
                label="Пройдено уроков"
              />
              <small>
                {currentLesson ? "Продолжить обучение" : "Посмотреть итоги"}{" "}
                <ArrowRight size={16} />
              </small>
            </button>
            {favorites}
          </section>
          <button className={s.member} onClick={() => offer("Resident")}>
            <strong>Resident</strong>
            <span>В разработке</span>
            <ChevronRight size={20} />
          </button>
        </div>
        <div className={s.stack}>
          <section>
            <h2>Настройки</h2>
            <Switch
              label="Уведомления"
              checked={notifications}
              onChange={(v) => {
                setNotifications(v);
                setToast("Настройка изменена в демо");
              }}
            />
          </section>
          <section>
            <h2>Поддержка</h2>
            <Row
              title="Обратная связь"
              icon={LifeBuoy}
              action={() =>
                info(
                  "Обратная связь",
                  "Связь с поддержкой появится после подключения Telegram. В демо сообщения не отправляются.",
                )
              }
            />
            <Row
              title="О продукте"
              icon={Info}
              action={() =>
                info(
                  title,
                  "Практика с ИИ, создание сайтов и Telegram-ботов, инструменты для поиска заказов. В этой версии все данные демонстрационные.",
                )
              }
            />
            <Row
              title="Конфиденциальность"
              icon={ShieldCheck}
              action={() =>
                info(
                  "Данные демо",
                  "Избранное и настройки хранятся в памяти этой страницы и сбрасываются после перезагрузки. Ссылки на внешние ресурсы открывают сторонние сервисы.",
                )
              }
            />
          </section>
        </div>
      </div>
    </>
  );
  return (
    <>
      {(!study || study.motion) && <Arrival word={branding} />}
      <div
        className={s.shell}
        data-matte="false"
        data-compact-hero={study?.compact ?? "main"}
        style={
          {
            "--seed-image": "url(" + (study?.src ?? brand.symbol) + ")",
            "--edge-strength": study?.soft === false ? "1" : ".67",
          } as CSSProperties
        }
      >
        <header className={s.header}>
          {route > 3 ? (
            <button
              onClick={() => (history.state?.shell ? history.back() : go(tab))}
            >
              <ArrowLeft size={20} />
              Назад
            </button>
          ) : (
            <span>{branding}</span>
          )}
          <button
            aria-label="Уведомления"
            aria-description={unread ? "Есть непрочитанные" : undefined}
            data-unread={unread}
            onClick={() => {
              setUnread(false);
              info("Уведомления", update);
            }}
          >
            <Bell size={22} />
          </button>
        </header>
        <main key={route} className={s.screen}>
          {route < 4 ? (
            [home, learn, resources, profile][route]
          ) : (
            <div className={s.collection}>
              <h1>
                {viewingSaved ? "Избранное" : categories[route - 4].title}
              </h1>
              {route === 5 && (
                <p className={s.accessNote}>
                  Два источника доступны бесплатно. Остальные — только для
                  участников Resident.
                </p>
              )}
              {list}
            </div>
          )}
        </main>
        {!keyboard && (
          <div className={s.dock}>
            <BottomNavigation
              variant="Floating Glass"
              value={sections[tab]}
              onChange={select}
            />
          </div>
        )}
        {panel && (
          <Modal
            elevated
            leaving={leaving}
            title={panel.title}
            onClose={() => setLeaving(true)}
          >
            {panel.body}
          </Modal>
        )}
        {toast && (
          <div className={s.notice}>
            <Toast
              key={toast}
              text={toast}
              floating
              dismiss={() => setToast("")}
            />
          </div>
        )}
      </div>
    </>
  );
}
