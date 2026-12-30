"use client";
import { useCallback, useState, type ReactNode } from "react";
import {
  Aperture,
  ArrowUp,
  ArrowDownRight,
  Layers,
  LayoutGrid,
  List,
  RotateCcw,
  CodeXml,
  BriefcaseBusiness,
  Command,
  MessagesSquare,
  PanelsTopLeft,
  FileText,
  ScanSearch,
  Terminal,
  ArrowRight,
  Copy,
} from "lucide-react";
import {
  Button,
  Checklist,
  Feedback,
  Filters,
  Field,
  Mark,
  Modal,
  Progress,
  SearchField,
  Switch,
  Toast,
  Access,
} from "../../components/ui/controls";
import {
  MarathonCard,
  OfferCard,
  CourseCard,
  ResourceCard,
} from "../../components/ui/cards";
import { Metal } from "../design-foundation/metal";
import s from "./showcase.module.css";

const lessons = [
  "Что такое вайбкодинг",
  "Инструменты и работа с ИИ",
  "Основы веб-дизайна",
  "Создание первого сайта",
  "Первый Telegram-бот",
  "Портфолио и первые клиенты",
  "План на 30 дней",
];
const tasks = [
  ["Выбрать пример проекта", "Определить роль ИИ", "Записать ограничения"],
  ["Выбрать редактор", "Подготовить рабочую папку", "Проверить первый промпт"],
  ["Подобрать референсы", "Выбрать типографику", "Собрать палитру"],
  [
    "Определить цель сайта",
    "Составить техническое задание",
    "Собрать первый экран",
    "Проверить мобильную версию",
  ],
  ["Описать сценарий диалога", "Настроить команды", "Проверить ответы бота"],
  ["Описать задачу клиента", "Подготовить кейс", "Составить предложение"],
  ["Выбрать направление", "Запланировать практику", "Назначить дату проверки"],
];
const library = [
  {
    title: "Анализ идеи проекта",
    type: "Промпты",
    icon: Terminal,
    detail:
      "Опиши идею сайта. Определи его аудиторию, основную задачу и три вопроса, которые стоит задать будущим пользователям.",
  },
  {
    title: "Коммерческое предложение",
    type: "Шаблоны",
    icon: FileText,
    detail:
      "Сайт-презентация с описанием задачи, этапами работы и оценкой стоимости.",
  },
  {
    title: "Аудит готового сайта",
    type: "Промпты",
    icon: ScanSearch,
    detail:
      "Проверь, понятна ли цель страницы. Назови три места, где пользователь может потеряться, и предложи конкретные исправления.",
  },
  {
    title: "Awwwards",
    type: "Референсы",
    icon: PanelsTopLeft,
    detail: "Подборка сайтов для изучения композиции, типографики и анимации.",
  },
  {
    title: "Создание Telegram-бота",
    type: "Промпты",
    icon: Command,
    detail:
      "Спроектируй диалог бота для записи на консультацию. Покажи основные команды и варианты ответа при ошибке.",
  },
  {
    title: "Pinterest",
    type: "Референсы",
    icon: Layers,
    detail: "Идеи для подбора палитры и визуальных образов проекта.",
  },
];
const courses = [
  {
    title: "AI & Vibe Coding",
    icon: CodeXml,
    description: "От постановки задачи до публикации сайта или бота.",
  },
  {
    title: "Фриланс и продажи",
    icon: BriefcaseBusiness,
    description: "Поиск клиентов, переговоры и работа с заказчиками.",
  },
];
const links = [
  ["practice", "Обучение"],
  ["offers", "Программы"],
  ["resources", "Ресурсы"],
  ["form", "Заявка"],
  ["states", "Состояния"],
];
type Dialog = { title: string; content: ReactNode };
type LabProps = {
  open: (d: Dialog | null) => void;
  notify: (s: string) => void;
};
function Practice({ open, notify }: LabProps) {
  const [compact, setCompact] = useState(false);
  const [done, setDone] = useState(3);
  const [checked, setChecked] = useState(["3-0", "3-1"]);
  const [saved, setSaved] = useState<number[]>([]);
  const index = Math.min(done, 6),
    title = lessons[index];
  const items = tasks[index].map((text, i) => ({ id: index + "-" + i, text }));
  const progress = items.filter((item) => checked.includes(item.id)).length;
  const complete = done === 7;
  function lesson() {
    open({
      title: complete ? "Все уроки пройдены" : title,
      content: (
        <>
          <p>
            {complete
              ? "Пройдено 7 из 7 уроков. Результаты работы над сайтом и ботом отмечаются отдельно."
              : "Урок " +
                (index + 1) +
                " из 7. Можно завершить урок и вернуться к заданиям позже."}
          </p>
          <Button
            onClick={() => {
              if (complete) {
                setDone(0);
                setChecked([]);
                notify("Прогресс примера сброшен");
              } else {
                setDone(done + 1);
                notify("Урок завершён");
              }
            }}
          >
            {complete ? "Начать пример заново" : "Завершить урок"}
          </Button>
        </>
      ),
    });
  }
  return (
    <section id="practice">
      <div className={s.head}>
        <h2>Обучение</h2>
        <Switch label="Компактно" checked={compact} onChange={setCompact} />
      </div>
      <div className={s.practice}>
        <MarathonCard
          compact={compact}
          title="От нуля до первых проектов"
          description="7 уроков · 2 проекта"
          completed={done}
          total={7}
          art={<Metal />}
          onOpen={() => {
            if (complete) lesson();
            else
              open({
                title,
                content: (
                  <>
                    <p>Практика · Урок {index + 1} из 7</p>
                    <p>
                      {items.find((item) => !checked.includes(item.id))?.text ??
                        "Все задания отмечены. Заверши урок, когда будешь готов."}
                    </p>
                    <Button
                      onClick={() => {
                        open(null);
                        requestAnimationFrame(() =>
                          document
                            .querySelector<HTMLInputElement>(
                              "#practice input[type=checkbox]:not(:checked), #practice [role=group] ~ button",
                            )
                            ?.focus(),
                        );
                      }}
                    >
                      К заданию
                    </Button>
                  </>
                ),
              });
          }}
        />
        <div className={s.lesson}>
          <div className={s.between}>
            <Access>Урок {index + 1} из 7</Access>
            <Mark
              name={title}
              selected={saved.includes(index)}
              onChange={(v) => {
                setSaved(
                  v ? [...saved, index] : saved.filter((n) => n !== index),
                );
                notify(v ? "Урок в избранном" : "Закладка снята");
              }}
            />
          </div>
          <h3>{title}</h3>
          <div className={s.between}>
            <span>Практическое задание</span>
            <span>
              {progress} / {items.length}
            </span>
          </div>
          <Progress
            value={progress}
            total={items.length}
            label="Выполнено заданий"
          />
          <Checklist
            label={title}
            items={items}
            checked={checked}
            onChange={(ids) =>
              setChecked([
                ...checked.filter(
                  (id) => !items.some((item) => item.id === id),
                ),
                ...ids,
              ])
            }
          />
          <Button variant="text" onClick={lesson}>
            {complete ? "Посмотреть итоги" : "Завершить урок"}
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </section>
  );
}
function Offers({ open }: Pick<LabProps, "open">) {
  function details(title: string, description: string) {
    open({
      title,
      content: (
        <>
          <Access locked>В разработке</Access>
          <p>{description}</p>
          <p>
            Планируемая цена Resident — 1 490 ₽ за бессрочный доступ к
            материалам на время поддержки продукта.
          </p>
          <Button disabled>В разработке</Button>
        </>
      ),
    });
  }
  return (
    <section id="offers">
      <h2>Программы</h2>
      <div className={s.two}>
        <OfferCard
          title="Resident"
          status="В разработке"
          locked
          icon={Layers}
          description="Курсы, закрытое сообщество и авторские инструменты."
          action="Подробнее"
          onOpen={() =>
            details(
              "Resident",
              "В доступ войдут курсы по разработке и продажам, расширенная библиотека и закрытое сообщество.",
            )
          }
        />
        <OfferCard
          title="One-on-One"
          status="14 дней · 12 990 ₽"
          icon={MessagesSquare}
          description="Личная работа с автором над твоим проектом и портфолио."
          action="Обсудить участие"
          onOpen={() =>
            open({
              title: "One-on-One",
              content: (
                <>
                  <p>
                    14 дней индивидуальной работы. Стоимость — 12 990 ₽. Старт
                    согласуем лично.
                  </p>
                  <p>На стенде можно подготовить пример заявки без отправки.</p>
                  <Button
                    onClick={() => {
                      open(null);
                      requestAnimationFrame(() =>
                        document
                          .querySelector<HTMLInputElement>("#form input")
                          ?.focus(),
                      );
                    }}
                  >
                    К форме заявки
                  </Button>
                </>
              ),
            })
          }
        />
      </div>
      {courses.map((c) => (
        <CourseCard
          key={c.title}
          {...c}
          status="В разработке"
          locked
          onOpen={() => details(c.title, c.description)}
        />
      ))}
    </section>
  );
}
function Resources({ open, notify }: LabProps) {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("Все"),
    [rows, setRows] = useState(true);
  const [favorites, setFavorites] = useState(["Анализ идеи проекта"]);
  const results = library.filter(
    (m) =>
      (filter === "Все" ||
        filter === m.type ||
        (filter === "Избранное" && favorites.includes(m.title))) &&
      m.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function save(name: string, v: boolean) {
    setFavorites(
      v ? [...favorites, name] : favorites.filter((t) => t !== name),
    );
    notify(v ? "Материал в избранном" : "Материал удалён из избранного");
  }
  return (
    <section id="resources">
      <div className={s.head}>
        <h2>Ресурсы</h2>
        <div className={s.views}>
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              type="button"
              key={i}
              aria-label={i ? "Список" : "Карточки"}
              aria-pressed={rows === Boolean(i)}
              onClick={() => setRows(Boolean(i))}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>
      </div>
      <div className={s.search}>
        <SearchField value={query} onChange={setQuery} />
        <Filters
          label="Категория"
          options={["Все", "Промпты", "Шаблоны", "Референсы", "Избранное"]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      {results.length ? (
        <div className={rows ? undefined : s.grid}>
          {results.map((m) => (
            <ResourceCard
              key={m.title}
              {...m}
              description={m.type + " · Бесплатно"}
              compact={rows}
              onOpen={() =>
                open({
                  title: m.title,
                  content: (
                    <>
                      <Access>{m.type} · Бесплатно</Access>
                      <p>{m.detail}</p>
                      {m.type === "Промпты" ? (
                        <Button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(m.detail);
                              notify("Промпт скопирован");
                            } catch {
                              notify("Копирование недоступно");
                            }
                          }}
                        >
                          <Copy size={18} />
                          Скопировать промпт
                        </Button>
                      ) : (
                        <Button
                          onClick={() =>
                            save(m.title, !favorites.includes(m.title))
                          }
                        >
                          {favorites.includes(m.title)
                            ? "Убрать из избранного"
                            : "В избранное"}
                        </Button>
                      )}
                    </>
                  ),
                })
              }
              saved={favorites.includes(m.title)}
              onSave={(v) => save(m.title, v)}
            />
          ))}
        </div>
      ) : (
        <Feedback
          state="empty"
          title={
            filter === "Избранное" && !query
              ? "Нет сохранённых материалов"
              : "Ничего не найдено"
          }
          description="Попробуй другую категорию или измени запрос."
          action="Показать все материалы"
          onAction={() => {
            setFilter("Все");
            setQuery("");
          }}
        />
      )}
    </section>
  );
}
function Application({ open, notify }: LabProps) {
  const [goal, setGoal] = useState(""),
    [contact, setContact] = useState(""),
    [attempt, setAttempt] = useState(false),
    [call, setCall] = useState(true);
  const error =
    attempt && goal.trim().length < 5
      ? "Опиши цель подробнее, хотя бы в 5 символах."
      : undefined;
  return (
    <section id="form">
      <h2>Заявка на менторство</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAttempt(true);
          if (goal.trim().length < 5) {
            e.currentTarget.querySelector("input")?.focus();
            return;
          }
          open({
            title: "Проверить заявку",
            content: (
              <>
                <p>{goal}</p>
                <p>
                  {contact || "Связь через бота"} ·{" "}
                  {call ? "С предварительным созвоном" : "Без созвона"}
                </p>
                <p>Данные останутся в этом примере до перезагрузки страницы.</p>
                <Button onClick={() => notify("Заявка проверена без отправки")}>
                  Подтвердить пример
                </Button>
                <Button variant="secondary" onClick={() => open(null)}>
                  Вернуться к форме
                </Button>
              </>
            ),
          });
        }}
      >
        <div className={s.two}>
          <Field
            aria-required="true"
            label="Чему хочешь научиться?"
            placeholder="Создавать сайты для кафе"
            value={goal}
            error={error}
            maxLength={200}
            onChange={(e) => setGoal(e.target.value)}
          />
          <Field
            label="Telegram · необязательно"
            placeholder="@username"
            value={contact}
            maxLength={40}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>
        <Switch
          label="Предварительный созвон"
          checked={call}
          onChange={setCall}
        />
        <div className={s.actions}>
          <Button type="submit">Проверить заявку</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setAttempt(false);
              setGoal("");
              setContact("");
              setCall(true);
            }}
          >
            Очистить
          </Button>
          <Button
            variant="text"
            onClick={() =>
              open({
                title: "Как проходит созвон",
                content: (
                  <p>
                    На бесплатной встрече обсудим твой опыт, проект и цель на
                    ближайшие две недели.
                  </p>
                ),
              })
            }
          >
            О созвоне
          </Button>
        </div>
      </form>
    </section>
  );
}
function States({ notify }: Pick<LabProps, "notify">) {
  const [view, setView] = useState("Ошибка");
  return (
    <section id="states">
      <div className={s.head}>
        <h2>Состояния</h2>
        <Filters
          label="Состояние библиотеки"
          options={["Загрузка", "Ошибка", "Пусто", "Готово"]}
          value={view}
          onChange={setView}
        />
      </div>
      <div className={s.state}>
        {view === "Загрузка" ? (
          <Feedback state="loading" title="Загружаем материалы…" />
        ) : view === "Ошибка" ? (
          <Feedback
            state="error"
            title="Не удалось загрузить материалы"
            description="Проверь подключение к интернету."
            action="Повторить"
            onAction={() => {
              setView("Готово");
              notify("Материалы загружены");
            }}
          />
        ) : view === "Пусто" ? (
          <Feedback
            state="empty"
            title="Здесь появятся твои закладки"
            description="Сохрани промпт или шаблон, чтобы вернуться к нему позже."
            action="К ресурсам"
            onAction={() => {
              location.hash = "resources";
            }}
          />
        ) : (
          <Feedback
            state="success"
            title="Библиотека обновлена"
            action="Показать уведомление"
            onAction={() => notify("Библиотека обновлена")}
          />
        )}
      </div>
      <div className={s.actions}>
        <Button busy>Сохранение</Button>
        <Button disabled variant="secondary">
          В разработке
        </Button>
        <Button variant="text" onClick={() => notify("Изменения сохранены")}>
          Проверить уведомление
        </Button>
      </div>
    </section>
  );
}
export default function Showcase() {
  const [key, setKey] = useState(0),
    [dialog, setDialog] = useState<Dialog | null>(null),
    [toast, setToast] = useState("");
  const dismiss = useCallback(() => setToast(""), []);
  const props = {
    open: (d: Dialog | null) => setDialog(d),
    notify: (text: string) => {
      setDialog(null);
      setToast(text);
    },
  };
  return (
    <main className={s.lab} id="top">
      <header>
        <span>
          <Aperture size={28} />
          werb0 lab
        </span>
        <span>
          Дизайн-система <b>/</b> 02.2
        </span>
      </header>
      <div className={s.title}>
        <h1>UI Components</h1>
        <Button
          variant="text"
          aria-label="Сбросить"
          onClick={() => {
            setKey(key + 1);
            props.notify("Стенд сброшен");
          }}
        >
          <RotateCcw size={17} />
          Сбросить
        </Button>
      </div>
      <nav aria-label="Разделы компонентов">
        {links.map(([id, text]) => (
          <a key={id} href={"#" + id}>
            {text}
            <ArrowDownRight size={16} />
          </a>
        ))}
      </nav>
      <div key={key}>
        <Practice {...props} />
        <Offers {...props} />
        <Resources {...props} />
        <Application {...props} />
        <States {...props} />
      </div>
      <footer>
        <span>Данные примеров хранятся до перезагрузки</span>
        <a href="#top">
          Наверх <ArrowUp size={16} />
        </a>
      </footer>
      {dialog && (
        <Modal title={dialog.title} onClose={() => setDialog(null)}>
          {dialog.content}
        </Modal>
      )}
      {toast && <Toast key={toast} text={toast} dismiss={dismiss} />}
    </main>
  );
}
