"use client";
import { useKeyboard } from "../../components/navigation/use-keyboard";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Aperture,
  ArrowRight,
  Bookmark,
  Check,
  Columns2,
  SlidersHorizontal,
  Bell,
  PanelsTopLeft,
  ScanSearch,
  Terminal,
  BookOpen,
  Layers,
  FileText,
  X,
  ChevronRight,
} from "lucide-react";
import {
  BottomNavigation,
  sections,
  variants,
  type Section,
  type Variant,
} from "../../components/navigation/bottom";
import {
  Button,
  Modal,
  Toast,
  Switch,
  SearchField,
} from "../../components/ui/controls";
import { ResourceCard } from "../../components/ui/cards";
import { Metal } from "../design-foundation/metal";
import s from "./bench.module.css";

const examples = [
  [
    "От идеи до сайта",
    "Выбери задачу, набросай структуру и собери первый экран.",
  ],
  [
    "Работа с композицией",
    "Сравни размеры заголовков и расстояния между блоками.",
  ],
  [
    "Инструменты проекта",
    "Подбери референсы и подготовь запрос для генерации макета.",
  ],
  [
    "Моя коллекция",
    "Собери материалы, к которым хочется вернуться во время работы.",
  ],
];
const materials = [
  {
    icon: Terminal,
    title: "Анализ идеи проекта",
    description: "Промпт",
    text: "Определи аудиторию проекта и одну задачу, которую решает сайт.",
  },
  {
    icon: PanelsTopLeft,
    title: "Визуальные референсы",
    description: "Подборка",
    text: "Сравни три примера первого экрана. Отметь, как автор расставляет акценты.",
  },
  {
    icon: FileText,
    title: "Техническое задание",
    description: "Шаблон",
    text: "Опиши цель сайта, разделы, основные действия и критерии приёмки.",
  },
  {
    icon: ScanSearch,
    title: "Проверка сайта",
    description: "Чек-лист",
    text: "Проверь читаемость, навигацию и все кнопки на телефоне.",
  },
  {
    icon: BookOpen,
    title: "Композиция и сетка",
    description: "Материал урока",
    text: "Попробуй собрать одну и ту же страницу на четырёх и двенадцати колонках.",
  },
  {
    icon: Layers,
    title: "Коммерческое предложение",
    description: "Шаблон",
    text: "Собери в одном документе задачу клиента, объём работ, сроки и стоимость.",
  },
];

type Info = { title: string; description: string; index: number };
export default function Bench() {
  const [style, setStyle] = useState<Variant>(variants[0]);
  const [tab, setTab] = useState<Section>(sections[0]);
  const [matte, setMatte] = useState(false),
    [quiet, setQuiet] = useState(false),
    [compare, setCompare] = useState(false),
    [settings, setSettings] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [modal, setModal] = useState<Info | null>(null),
    [toast, setToast] = useState(""),
    [query, setQuery] = useState(""),
    [saved, setSaved] = useState<number[]>([]);
  const [count, setCount] = useState(0);
  const keyboard = useKeyboard(),
    feed = useRef<HTMLDivElement>(null);
  const dismiss = useCallback(() => setToast(""), []);
  useEffect(() => {
    const wide = matchMedia("(min-width:821px)");
    const reset = () => setSettings(false);
    wide.addEventListener("change", reset);
    return () => wide.removeEventListener("change", reset);
  }, []);
  const [title, description] = examples[sections.indexOf(tab)];
  const filtered = materials.filter((m) =>
    m.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function notify(message: string) {
    setSettings(false);
    setCount((v) => v + 1);
    setToast(message);
  }
  function save(index: number, value: boolean) {
    setSaved((list) =>
      value ? [...new Set([...list, index])] : list.filter((i) => i !== index),
    );
    notify(value ? "Добавлено в избранное" : "Закладка снята");
  }
  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(
      () => {
        setModal(null);
        setLeaving(false);
      },
      quiet || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250,
    );
    return () => clearTimeout(id);
  }, [leaving, quiet]);
  function inspect(info: Info) {
    if (settings)
      document
        .querySelector<HTMLButtonElement>("[aria-expanded=true]")
        ?.focus();
    setToast("");
    setSettings(false);
    setModal(info);
  }
  function toggleCompare() {
    setCompare(!compare);
    setSettings(false);
    setToast("");
  }
  function pick(variant: Variant) {
    setStyle(variant);
    setCompare(false);
    setSettings(false);
  }
  const navProps = { value: tab, matte, quiet, onChange: setTab };
  const tools = (
    <>
      <div className={s.switches}>
        <Switch label="Матовая панель" checked={matte} onChange={setMatte} />
        <Switch label="Снизить движение" checked={quiet} onChange={setQuiet} />
      </div>
      <div className={s.actions}>
        <Button
          variant="secondary"
          onClick={() =>
            inspect({
              title: materials[0].title,
              description: materials[0].text,
              index: 0,
            })
          }
        >
          <PanelsTopLeft size={17} />
          Окно
        </Button>
        <Button variant="secondary" onClick={() => notify("Прогресс сохранён")}>
          <Bell size={17} />
          Уведомление
        </Button>
      </div>
    </>
  );
  return (
    <main
      className={s.lab}
      data-quiet={quiet}
      data-matte={matte}
      data-keyboard={keyboard}
      onKeyDown={(e) => {
        if (e.key === "Escape") setSettings(false);
        if (
          e.target instanceof HTMLInputElement &&
          (e.key === "Enter" || e.key === "Escape")
        )
          e.target.blur();
      }}
    >
      <header>
        <span>
          <Aperture size={26} />
          werb0 lab
        </span>
        <small>
          Дизайн-система <b>/</b> 02.3
        </small>
      </header>
      <div className={s.layout}>
        <section className={s.panel}>
          <h1>
            Navigation &amp;
            <br /> Liquid Glass
          </h1>
          <div className={s.mobile}>
            <strong>{compare ? "Сравнение" : style}</strong>
            <button
              onClick={toggleCompare}
              aria-label="Сравнить варианты"
              aria-pressed={compare}
            >
              <Columns2 size={20} />
            </button>
            <button
              aria-expanded={settings}
              aria-label="Настройки стенда"
              onClick={() => setSettings(!settings)}
            >
              {settings ? <X /> : <SlidersHorizontal size={20} />}
            </button>
          </div>
          <div className={s.selector} role="group" aria-label="Вариант панели">
            {variants.map((v, i) => (
              <button
                type="button"
                key={v}
                onClick={() => pick(v)}
                aria-pressed={!compare && style === v}
                aria-label={v}
              >
                <small>0{i + 1}</small>
                <span>{v}</span>
                <i>{!compare && style === v && <Check size={15} />}</i>
              </button>
            ))}
          </div>
          <div className={s.options} data-open={settings}>
            {tools}
          </div>
          <button className={s.compare} onClick={toggleCompare}>
            <Columns2 size={18} />
            {compare ? "Вернуться к прокрутке" : "Сравнить три варианта"}
            <ArrowRight size={17} />
          </button>
        </section>
        <div className={s.preview} inert={settings}>
          <div className={s.frame} data-compare={compare}>
            <div
              ref={feed}
              className={s.feed}
              aria-label="Пример с прокруткой"
              role="region"
              tabIndex={0}
              inert={compare}
            >
              <div className={s.intro}>
                <div className={s.row}>
                  <span aria-live="polite">{tab}</span>
                  <button
                    aria-label="Показать уведомление"
                    onClick={() => notify("Прогресс сохранён")}
                  >
                    <Bell size={20} />
                  </button>
                </div>
                <div key={tab} className={s.copy}>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
              </div>
              <div className={s.art}>
                <Metal />
              </div>
              <button
                className={s.feature}
                onClick={() =>
                  inspect({
                    title: materials[0].title,
                    description: materials[0].text,
                    index: 0,
                  })
                }
              >
                <span>
                  <small>Промпт недели</small>
                  <strong>Анализ идеи проекта</strong>
                </span>
                <ChevronRight size={21} />
              </button>
              <h3>Материалы</h3>
              <SearchField value={query} onChange={setQuery} />
              {filtered.map((m) => {
                const i = materials.indexOf(m);
                return (
                  <ResourceCard
                    key={m.title}
                    {...m}
                    compact
                    saved={saved.includes(i)}
                    onSave={(v) => save(i, v)}
                    onOpen={() =>
                      inspect({ title: m.title, description: m.text, index: i })
                    }
                  />
                );
              })}
              {!filtered.length && <p className={s.empty}>Нет совпадений</p>}
              <div className={s.band}>
                <Metal />
              </div>
              <Button
                variant="secondary"
                onClick={() => feed.current?.scrollTo({ top: 0 })}
              >
                В начало примера
              </Button>
            </div>
            {!compare && (
              <div className={s.dock} hidden={keyboard}>
                <BottomNavigation {...navProps} variant={style} />
              </div>
            )}
            {compare && (
              <div className={s.trio}>
                {variants.map((variant, i) => (
                  <div key={variant}>
                    <span>
                      0{i + 1} — {variant}
                    </span>
                    <BottomNavigation {...navProps} variant={variant} />
                  </div>
                ))}
              </div>
            )}
            {toast && (
              <Toast text={toast} dismiss={dismiss} revision={count} floating />
            )}
          </div>
        </div>
      </div>
      {modal && (
        <Modal
          title={modal.title}
          onClose={() => setLeaving(true)}
          elevated
          leaving={leaving}
        >
          <p>{modal.description}</p>
          <Button
            onClick={() => {
              save(modal.index, !saved.includes(modal.index));
              setLeaving(true);
            }}
          >
            <Bookmark size={18} />
            {saved.includes(modal.index)
              ? "Убрать из избранного"
              : "В избранное"}
          </Button>
        </Modal>
      )}
    </main>
  );
}
