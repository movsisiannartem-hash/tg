"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { brand } from "../../components/brand/identity";
import styles from "./arrival.module.css";

// Decide before the first paint. The default without JS (or with blocked scripts)
// is the usable application. The preview switch contains no user-generated code.
const decide = `(() => {
  if (new URLSearchParams(location.search).get("preview") === "1") return;
  if ((location.hash && location.hash !== '#home') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const preview = new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!preview && sessionStorage.getItem('werb0-lab:intro')) return;
    sessionStorage.setItem('werb0-lab:intro', '1');
  } catch { if (!preview) return; }
  document.currentScript.dataset.play = 'yes';
})()`;

export function Arrival({ word }: { word: ReactNode }) {
  const cover = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = cover.current;
    if (!el || !el.getClientRects().length) return;
    const controller = new AbortController();
    function dismiss() {
      controller.abort();
      el?.setAttribute("hidden", "");
    }
    for (const event of [
      "keydown",
      "wheel",
      "touchmove",
      "hashchange",
      "pagehide",
    ]) {
      window.addEventListener(event, dismiss, {
        passive: true,
        signal: controller.signal,
      });
    }
    el.addEventListener("click", dismiss, { signal: controller.signal });
    el.addEventListener(
      "animationend",
      (event) => {
        if (event.target === el) dismiss();
      },
      { signal: controller.signal },
    );
    // Match the projected sprout to the real hero, including the desktop column.
    el.addEventListener(
      "animationstart",
      (event) => {
        if (event.target !== el) return;
        const sprout = el.querySelector("span");
        const hero = document.getElementById("organic-seed");
        if (!sprout || !hero || !sprout.animate) return;
        const a = sprout.getBoundingClientRect(),
          b = hero.getBoundingClientRect();
        const x = b.left + b.width / 2 - a.left - a.width / 2;
        const y = b.top + b.height / 2 - a.top - a.height / 2;
        const scale = Math.min(b.width, b.height) / a.width;
        sprout.animate(
          [
            { transform: "none" },
            { transform: `translate(${x}px,${y}px) scale(${scale})` },
          ],
          {
            duration: 280,
            easing: getComputedStyle(el).getPropertyValue("--ease-out").trim(),
            fill: "forwards",
          },
        );
        el.querySelector("strong")?.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 150,
          fill: "forwards",
        });
      },
      { signal: controller.signal },
    );
    // Start the handoff clock with the growth asset, not the static hero.
    // A slow connection must not spend the animation budget before the first frame.
    const image = new Image();
    const timeout = window.setTimeout(dismiss, 6000);
    controller.signal.addEventListener("abort", () =>
      window.clearTimeout(timeout),
    );
    image.addEventListener(
      "load",
      () => {
        if (!controller.signal.aborted) el.dataset.growing = "true";
      },
      { signal: controller.signal },
    );
    image.addEventListener("error", dismiss, { signal: controller.signal });
    image.src = brand.growth;
    return () => controller.abort();
  }, []);
  return (
    <>
      <script
        className={styles.decision}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: decide }}
      />
      <button
        type="button"
        className={styles.cover}
        ref={cover}
        aria-label="Пропустить заставку"
      >
        <span
          aria-hidden="true"
          style={{ "--growth": "url(" + brand.growth + ")" } as CSSProperties}
        />
        <strong>{word}</strong>
      </button>
    </>
  );
}
