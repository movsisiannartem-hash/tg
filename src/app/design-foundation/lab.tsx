"use client";
import { useState, useEffect } from "react";
import {
  ArrowUp,
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Search,
  GraduationCap,
  House,
  Layers,
  UserRound,
  Copy,
  Bell,
  Check,
  SlidersHorizontal,
  BookOpen,
  Aperture,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/golos-text";
import { Metal } from "./metal";
import s from "./lab.module.css";

const faces = ["Onest", "Manrope", "Golos Text"];
const links = [
  ["type", "Шрифты"],
  ["palette", "Палитра"],
  ["grid", "Сетка"],
  ["icons", "Иконки"],
  ["material", "Материалы"],
];
const hexCodes: Record<string, string> = {
  canvas: "#090909",
  art: "#000000",
  surface: "#151515",
  divider: "#242424",
  text: "#f2f2f2",
  muted: "#929292",
  outline: "#707070",
  focus: "#d6d6d6",
};
const colors = [
  ["art", "Графика"],
  ["canvas", "Фон"],
  ["surface", "Поверхность"],
  ["divider", "Разделитель"],
  ["outline", "Контур"],
  ["muted", "Подпись"],
  ["focus", "Фокус"],
  ["text", "Текст"],
];
const icons = [
  House,
  GraduationCap,
  Layers,
  UserRound,
  Search,
  Bookmark,
  Bell,
  Copy,
  SlidersHorizontal,
  ArrowUpRight,
  Check,
  BookOpen,
];
const names = [
  "Главная",
  "Обучение",
  "Ресурсы",
  "Профиль",
  "Поиск",
  "Закладка",
  "Уведомления",
  "Копирование",
  "Настройки",
  "Переход",
  "Готово",
  "Урок",
];
const sample =
  "Сначала определи, кто откроет сайт и что этот человек хочет сделать. От ответа зависит, что он увидит на первом экране.";
function SectionHead({ title, note }: { title: string; note: string }) {
  return (
    <div className={s.head}>
      <h2>{title}</h2>
      <span>{note}</span>
    </div>
  );
}
function Swatches() {
  const [active, setActive] = useState("");
  async function copy(token: string) {
    const hex = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-" + token)
      .trim();
    try {
      await navigator.clipboard.writeText(hex);
      setActive(token);
    } catch {
      setActive("error");
    }
  }
  return (
    <>
      <div className={s.colors}>
        {colors.map(([token, label]) => (
          <button
            type="button"
            onClick={() => copy(token)}
            key={token}
            title={"Скопировать цвет · " + label}
            style={
              {
                "--swatch": "var(--color-" + token + ")",
              } as React.CSSProperties
            }
          >
            <i>{active === token ? <Check /> : <Copy />}</i>
            {label}
            <code data-token={token}>{hexCodes[token].toUpperCase()}</code>
          </button>
        ))}
      </div>
      <div className={s.line} aria-live="polite">
        {active === "error"
          ? "Буфер обмена недоступен"
          : active
            ? "Скопировано · " + colors.find((c) => c[0] === active)?.[1]
            : "Нажми на образец, чтобы скопировать HEX"}
      </div>
    </>
  );
}
export default function Lab() {
  const [face, setFace] = useState(0);
  useEffect(() => {
    const stored = Number(new URLSearchParams(location.search).get("face"));
    if (faces[stored]) setFace(stored);
  }, []);
  function selectFace(i: number) {
    setFace(i);
    const url = new URL(location.href);
    url.searchParams.set("face", String(i));
    history.replaceState(null, "", url);
  }
  const [matte, setMatte] = useState(false);
  const [size, setSize] = useState(22);
  const [saved, setSaved] = useState(false);
  const font = (index: number) => '"' + faces[index] + ' Variable", sans-serif';
  return (
    <main className={s.lab} style={{ fontFamily: font(face) }} id="top">
      <header>
        <strong>
          <Aperture />
          werb0 lab
        </strong>
        <span>
          Дизайн-система <b>/</b> 02.1
        </span>
      </header>
      <div className={s.cover}>
        <h1>
          Design
          <br />
          Foundation
        </h1>
        <div className={s.metal}>
          <Metal />
        </div>
      </div>
      <nav aria-label="Разделы стенда">
        {links.map(([id, text]) => (
          <a key={id} href={"#" + id}>
            {text}
            <ArrowDownRight />
          </a>
        ))}
      </nav>
      <section id="type">
        <SectionHead title="Типографика" note="Выбери шрифт для стенда" />
        <div className={s.faces} role="group" aria-label="Шрифт стенда">
          {faces.map((f, i) => (
            <button
              key={f}
              type="button"
              aria-label={f}
              aria-pressed={i === face}
              onClick={() => selectFace(i)}
              style={{ fontFamily: font(i) }}
            >
              <span className={s.label}>
                {f}
                <i>{face === i && <Check />}</i>
              </span>
              <span className={s.big}>
                Аа<span>Бб</span>
              </span>
              <strong>От идеи до сайта</strong>
              <span>{sample}</span>
              <small>Урок 4 из 7 · 12 минут</small>
            </button>
          ))}
        </div>
        <div className={s.scale}>
          {[
            "Первый проект",
            "Структура сайта",
            "Задача страницы",
            "Начни с короткого описания проекта.",
            "Практическое задание",
          ].map((v, i) => (
            <div key={v}>
              <span>
                {["Заголовок", "Раздел", "Подзаголовок", "Текст", "Подпись"][i]}
              </span>
              <b>{v}</b>
              <code>{["", "24 / 30", "20 / 26", "16 / 25", "13 / 18"][i]}</code>
            </div>
          ))}
        </div>
        <div className={s.read}>
          <span>Чтение · {faces[face]}</span>
          <div>
            <h3>Как проверить первый экран</h3>
            <p>
              Представь, что ты ищешь мастерскую, чтобы починить велосипед. В
              одном месте тебе показывают красивое фото горной тропы. В другом
              сразу видно, где находится мастерская, когда она открыта и сколько
              стоит заменить цепь.
            </p>
            <p>
              Посмотри на свой сайт глазами посетителя. Какой вопрос у него
              появится первым? Попробуй ответить на него одним предложением и
              прочитай его вслух.
            </p>
          </div>
        </div>
      </section>
      <section id="palette">
        <SectionHead title="Палитра" note="Тёмная тема · sRGB" />
        <Swatches />
        <div className={s.ratios}>
          {[
            ["Основной текст", "16,31"],
            ["Вторичный текст", "5,87"],
            ["Контур", "3,69"],
          ].map(([label, n]) => (
            <div key={label}>
              {label}
              <code>{n} : 1</code>
            </div>
          ))}
        </div>
        <p>
          Контраст на поверхности #151515. Тонкие разделители служат только для
          группировки.
        </p>
      </section>
      <section id="grid">
        <SectionHead title="Сетка и радиусы" note="Базовый шаг · 4 px" />
        <div className={s.geometry}>
          <div className={s.rhythm}>
            {[4, 8, 12, 16, 20, 24, 32, 48].map((n) => (
              <div key={n}>
                <i style={{ height: "var(--space-" + n / 4 + ")" }} />
                <code>{n}</code>
              </div>
            ))}
          </div>
          <div className={s.radii}>
            {["sm", "md", "lg", "round"].map((r, i) => (
              <div key={r} style={{ borderRadius: "var(--radius-" + r + ")" }}>
                {["8", "12", "16", "∞"][i]}
              </div>
            ))}
          </div>
          <p>
            Поля 16 px до 375 px, затем 20 px. На широком экране от 768 px — 32
            px. Между секциями 24–32 px, внутри группы 8–12 px.
          </p>
          <p>
            На телефоне 4 колонки, на Desktop 12. Текст урока занимает одну
            полосу шириной до 64 знаков. Радиусы 8, 12 и 16 px зависят от
            размера элемента.
          </p>
        </div>
      </section>
      <section id="icons">
        <SectionHead title="Иконки" note="Lucide · линия 1,7" />
        <div className={s.tools}>
          <span>Размер в пикселях</span>
          <div>
            {[20, 22, 24].map((n) => (
              <button
                key={n}
                aria-pressed={size === n}
                onClick={() => setSize(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className={s.icons}>
          {icons.map((Icon, i) => (
            <span
              key={names[i]}
              role="img"
              aria-label={names[i]}
              title={names[i]}
            >
              <Icon size={size} strokeWidth={1.7} />
            </span>
          ))}
        </div>
      </section>
      <section id="material">
        <SectionHead title="Материалы" note="Матовая основа и Liquid Glass" />
        <div className={s.samples}>
          <article>
            <div>
              <span>Практика</span>
              <button
                aria-label="Сохранить пример"
                aria-pressed={saved}
                onClick={() => setSaved(!saved)}
              >
                <Bookmark fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
            <h3>Первый сайт</h3>
            <p>Сформулируй главную задачу страницы в одном предложении.</p>
            <small aria-live="polite">
              {saved ? "Сохранено на стенде" : "Матовая поверхность"}
            </small>
          </article>
          <div className={s.study}>
            <Metal />
            <div className={s.glass} data-matte={matte}>
              <Layers />
              <strong>Слой панели</strong>
              <button
                role="switch"
                aria-label="Матовый режим"
                aria-checked={matte}
                onClick={() => setMatte(!matte)}
              >
                <span>Матовый</span>
                <i />
              </button>
            </div>
          </div>
        </div>
        <p>
          Стекло подходит для плавающих панелей. При сниженной прозрачности или
          без поддержки размытия включается матовая подложка.
        </p>
      </section>
      <footer>
        <span>werb0 lab · {faces[face]}</span>
        <a href="#top">
          Наверх <ArrowUp />
        </a>
      </footer>
    </main>
  );
}
