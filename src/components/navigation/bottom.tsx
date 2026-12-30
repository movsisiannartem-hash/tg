"use client";
import {
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from "react";
import { House, BookOpen, Layers, UserRound } from "lucide-react";
import s from "./bottom.module.css";

export const sections = ["Главная", "Обучение", "Ресурсы", "Профиль"] as const;
const icons = [House, BookOpen, Layers, UserRound];
export const variants = [
  "Floating Glass",
  "Minimal Glass",
  "Adaptive Capsule",
] as const;
export type Variant = (typeof variants)[number];
export type Section = (typeof sections)[number];

// A static displacement texture bends the backdrop only within the rounded rim.
// A neutral centre leaves glyphs and the wide frosted layer undisturbed.
function rimMap(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - width / 2,
        dy = y + 0.5 - height / 2;
      const nx = Math.sign(dx) * Math.max(0, Math.abs(dx) - width / 2 + radius);
      const ny =
        Math.sign(dy) * Math.max(0, Math.abs(dy) - height / 2 + radius);
      const length = Math.hypot(nx, ny),
        depth = radius - length;
      const bend =
        depth > 0 && depth < 9
          ? (Math.sin((depth * Math.PI) / 9) * 110) / (length || 1)
          : 0;
      const i = (y * width + x) * 4;
      img.data[i] = 128 - nx * bend;
      img.data[i + 1] = 128 - ny * bend;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}
type Props = {
  value: Section;
  variant: Variant;
  onChange: (section: Section) => void;
  matte?: boolean;
  quiet?: boolean;
};
export function BottomNavigation({
  value,
  variant,
  onChange,
  matte = false,
  quiet = false,
}: Props) {
  const nav = useRef<HTMLElement>(null),
    texture = useRef<SVGFEImageElement>(null);
  const id = "rim" + useId().replace(/[^a-z0-9]/gi, "");
  const start = useRef<number[]>([]);
  useLayoutEffect(() => {
    const node = nav.current;
    if (!node || !start.current.length) return;
    const from = start.current;
    start.current = [];
    if (quiet || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const symbols = Array.from(node.querySelectorAll("button svg"));
    const offsets = symbols.map(
      (icon, i) => from[i] - icon.getBoundingClientRect().left,
    );
    symbols.forEach((icon, i) => {
      icon.getAnimations().forEach((a) => a.cancel());
      icon.animate(
        [
          { transform: "translateX(" + offsets[i] + "px)" },
          { transform: "translateX(0px)" },
        ],
        {
          duration: 250,
          easing: getComputedStyle(node).getPropertyValue("--ease-out").trim(),
        },
      );
    });
  }, [value, quiet]);
  const style = variants.indexOf(variant),
    index = sections.indexOf(value),
    ActiveIcon = icons[index];
  useEffect(() => {
    const node = nav.current,
      image = texture.current;
    if (
      !node ||
      !image ||
      matte ||
      !window.ResizeObserver ||
      !CSS.supports("backdrop-filter", "url(#rim)") ||
      !("chrome" in window)
    )
      return;
    const motion = window.matchMedia(
      "(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)",
    );
    const update = () => {
      node.removeAttribute("data-refraction");
      node.style.removeProperty("--rim");
      if (motion.matches) return;
      const w = node.offsetWidth,
        h = node.offsetHeight;
      if (!w || !h) return;
      const map = rimMap(w, h, style === 1 ? 20 : h / 2);
      if (map) {
        image.setAttribute("href", map);
        node.setAttribute("data-refraction", "");
        node.style.setProperty("--rim", "url(#" + id + ")");
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      node.removeAttribute("data-refraction");
      node.style.removeProperty("--rim");
    };
  }, [style, matte, id]);
  return (
    <nav
      ref={nav}
      aria-label={"Разделы · " + variant}
      className={s.bar}
      data-style={style}
      data-matte={matte}
      data-quiet={quiet}
    >
      <svg aria-hidden="true" width="0" height="0" className={s.filter}>
        <defs>
          <filter
            id={id}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              ref={texture}
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="lens"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lens"
              xChannelSelector="R"
              yChannelSelector="G"
              scale="20"
            />
          </filter>
        </defs>
      </svg>
      <div className={s.bevel} aria-hidden="true" />
      <div className={s.track}>
        <span
          aria-hidden="true"
          className={s.indicator}
          style={{
            transform:
              "translateX(" +
              (style === 2 ? ((index * 19) / 43) * 100 : index * 100) +
              "%)",
          }}
        >
          {style === 2 && (
            <span className={s.capsule}>
              <ActiveIcon size={21} />
              {value}
            </span>
          )}
        </span>
        {sections.map((name, i) => {
          const active = index === i,
            Icon = icons[i];
          const position =
            style === 2
              ? {
                  left: i * 19 + (i > index ? 24 : 0) + "%",
                  width: active ? "43%" : "19%",
                }
              : undefined;
          return (
            <button
              type="button"
              key={name}
              aria-current={active ? "page" : undefined}
              aria-label={name}
              onClick={(e) => {
                if (
                  !active &&
                  style === 2 &&
                  e.detail > 0 &&
                  nav.current &&
                  "animate" in Element.prototype
                ) {
                  const icons = Array.from(
                    nav.current.querySelectorAll("button svg"),
                  );
                  start.current = icons.map(
                    (icon) => icon.getBoundingClientRect().left,
                  );
                  icons.forEach((icon) =>
                    icon.getAnimations().forEach((a) => a.cancel()),
                  );
                }
                onChange(name);
              }}
              style={position as CSSProperties}
            >
              <span className={s.content}>
                <Icon size={22} aria-hidden="true" />
                <span>{name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
