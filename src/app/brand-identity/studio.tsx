"use client";
import { useState } from "react";
import { ArrowUpRight, RotateCcw, Play, Check, Pause } from "lucide-react";
import {
  names,
  types,
  symbols,
  modes,
  screens,
  link,
  type Sample,
} from "./identity";
import { Word } from "../../components/brand/word";
import s from "./studio.module.css";

function Options({
  label,
  items,
  index,
  pick,
}: {
  label: string;
  items: string[];
  index: number;
  pick: (i: number) => void;
}) {
  return (
    <div className={s.options} role="group" aria-label={label}>
      {items.map((x, i) => (
        <button
          key={x}
          aria-pressed={i === index}
          aria-label={x}
          onClick={() => pick(i)}
        >
          {x}
        </button>
      ))}
    </div>
  );
}
function Mark({ index, size }: { index: number; size: number }) {
  return (
    <i
      className={s.mark}
      style={{
        width: size,
        height: size,
        backgroundImage: "url(" + symbols[index].src + ")",
      }}
    />
  );
}
function Gallery({ choose }: { choose: (i: number) => void }) {
  const [round, setRound] = useState(0);
  return (
    <>
      <div className={s.galleryHead}>
        <h2>Иконки приложения</h2>
        <Options
          label="Форма иконок"
          items={["Квадрат", "Круг"]}
          index={round}
          pick={setRound}
        />
      </div>
      <div className={s.gallery} data-round={round}>
        {symbols.map((x, i) => (
          <button key={x.label} onClick={() => choose(i)}>
            <span>
              {x.label}
              <ArrowUpRight size={17} />
            </span>
            <div
              className={s.large}
              style={{ backgroundImage: "url(" + x.src + ")" }}
            />
            <div className={s.sizes}>
              {[64, 40, 24].map((size) => (
                <div key={size}>
                  <Mark size={size} index={i} />
                  <small>{size} px</small>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
      <h2 className={s.subhead}>Материал и свет</h2>
      <div className={s.objects}>
        {["Resident", "One-on-One", "Lead Finder"].map((item, i) => (
          <div key={item}>
            <i
              style={{
                backgroundImage:
                  "url(/" + ["gem", "links", "finder"][i] + ".webp)",
              }}
            />
            {item}
          </div>
        ))}
      </div>
    </>
  );
}
export default function Studio() {
  const [page, setPage] = useState(0),
    [mode, setMode] = useState(0),
    [screen, setScreen] = useState(0);
  const [art, setArt] = useState(1),
    [name, setName] = useState(1),
    [face, setFace] = useState(0),
    [size, setSize] = useState(1),
    [rim, setRim] = useState(1),
    [side, setSide] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [motion, setMotion] = useState(0);
  function stop() {
    setMotion(0);
  }
  function compare(i: number) {
    stop();
    setMode(i);
    setSide(1);
    if (i === 1 && !art) setArt(1);
    if (i >= 2) setScreen(0);
  }
  function open(i: number) {
    setArt(i);
    setMode(0);
    setScreen(0);
    stop();
    setPage(0);
    window.scrollTo(0, 0);
  }
  const pair = [0, 1].map((i) => {
    const sample: Sample = {
      name: names[mode === 0 ? i : name],
      art: symbols[motion ? 1 : mode === 1 && !i ? 0 : art].label,
      type: types[face],
      compact: !!(mode === 2 ? i : size),
      soft: !!(mode === 3 ? i : rim),
      still: screen === 1 && !motion,
      motion: !!motion,
    };
    return {
      url: link(sample, screen),
      label: [
        sample.name,
        sample.art,
        sample.compact ? "Компактный · 88%" : "Исходный · 100%",
        sample.soft ? "Мягкий" : "Исходный",
      ][mode],
    };
  });
  const [revision, setRevision] = useState(0);
  const animated = screen === 1 && mode === 0;
  return (
    <main className={s.studio}>
      <header className={s.head}>
        <h1>
          Brand Identity <small>02.5</small>
        </h1>
        <Options
          label="Режим стенда"
          items={["Интерфейс", "Иконки и материал"]}
          index={page}
          pick={(i) => {
            stop();
            setPage(i);
          }}
        />
      </header>
      {page ? (
        <Gallery choose={open} />
      ) : (
        <div className={s.workspace}>
          <aside className={s.controls}>
            <div className={s.group}>
              <h2>Сравнить</h2>
              <Options
                label="Что сравнить"
                items={modes}
                index={mode}
                pick={compare}
              />
            </div>
            <button
              className={s.disclose}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              Настройки · {symbols[motion ? 1 : art].label}{" "}
              <span>{expanded ? "−" : "+"}</span>
            </button>
            <div className={s.settings} data-open={expanded}>
              {" "}
              {mode !== 0 && (
                <div className={s.group}>
                  <h3>Название</h3>
                  <Options
                    items={names}
                    label="Название продукта"
                    index={name}
                    pick={setName}
                  />
                </div>
              )}
              <div className={s.group}>
                <h3>
                  {mode === 1 ? "Сравнить с исходным" : "Символ"}
                  <span>{symbols[motion ? 1 : art].label}</span>
                </h3>
                <div className={s.marks}>
                  {symbols.map((x, i) => (
                    <button
                      key={x.label}
                      title={x.label}
                      aria-label={x.label}
                      aria-pressed={(motion ? 1 : art) === i}
                      disabled={mode === 1 && !i}
                      onClick={() => {
                        stop();
                        setArt(i);
                      }}
                    >
                      <Mark index={i} size={56} />
                    </button>
                  ))}
                </div>
              </div>
              <div className={s.group}>
                <h3>
                  Начертание <span>Onest</span>
                </h3>
                <div className={s.faces}>
                  {types.map((x, i) => (
                    <button
                      key={x}
                      aria-label={x}
                      aria-pressed={face === i}
                      onClick={() => setFace(i)}
                    >
                      <Word name={names[mode === 0 ? 1 : name]} variant={i} />
                      <small>{x}</small>
                      {face === i && <Check size={16} />}
                    </button>
                  ))}
                </div>
              </div>
              {mode !== 2 && screen === 0 && (
                <div className={s.inline}>
                  <h3>Размер ростка</h3>
                  <Options
                    label="Размер ростка"
                    items={["100%", "88%"]}
                    index={size}
                    pick={setSize}
                  />
                </div>
              )}
              {mode !== 3 && screen !== 1 && (
                <div className={s.inline}>
                  <h3>Контур</h3>
                  <Options
                    label="Контур"
                    items={["Исходный", "Мягкий"]}
                    index={rim}
                    pick={setRim}
                  />
                </div>
              )}
            </div>{" "}
            {animated && (
              <div className={s.group}>
                <button className={s.run} onClick={() => setMotion(motion + 1)}>
                  <Play size={16} />{" "}
                  {motion ? "Повторить" : "Проиграть Organic"}
                </button>
                {motion > 0 && (
                  <button className={s.run} onClick={stop}>
                    <Pause size={16} />К статичным вариантам
                  </button>
                )}
              </div>
            )}
            <p data-open={expanded}>
              {screen === 1
                ? "Для анимации используется утверждённый знак Organic. Остальные формы доступны для статичного сравнения."
                : mode === 2
                  ? "Один знак в двух масштабах. На низких экранах компактный вариант также сокращает интервалы над кнопкой."
                  : "Оба экрана интерактивны. Стрелка открывает выбранный вариант в отдельной вкладке."}
            </p>
            <button
              className={s.reset}
              data-open={expanded}
              onClick={() => {
                open(1);
                setSize(1);
                setFace(0);
                setRim(1);
                setName(1);
                setSide(1);
              }}
            >
              <RotateCcw size={15} />
              Сбросить
            </button>
          </aside>
          <section className={s.compare}>
            <div className={s.top}>
              <Options
                label="Экран"
                items={
                  mode === 2
                    ? ["Главная"]
                    : mode === 3
                      ? ["Главная", "Профиль", "Ресурсы", "Обучение"]
                      : screens
                }
                index={mode === 3 && screen ? screen - 1 : screen}
                pick={(i) => {
                  stop();
                  setRevision((x) => x + 1);
                  setScreen(mode === 3 && i ? i + 1 : i);
                }}
              />
            </div>
            <div className={s.mobile}>
              <Options
                label="Выбор варианта"
                items={pair.map((x) => x.label)}
                index={side}
                pick={setSide}
              />
            </div>
            <div className={s.previews}>
              {pair.map(({ label, url }, i) => (
                <article key={i} data-active={side === i}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label}
                    <ArrowUpRight size={17} />
                  </a>
                  <iframe
                    title={label}
                    key={url + ":" + motion + ":" + revision}
                    src={url}
                  />
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
