import { useState, useEffect } from "react";
export function useKeyboard() {
  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    let maxHeight = viewport?.height ?? innerHeight;
    let timer: number;
    function check() {
      const height = viewport?.height ?? innerHeight;
      const typing = document.activeElement?.matches(
        "input,textarea,[contenteditable=true]",
      );
      if (!typing) maxHeight = height;
      document.documentElement.style.setProperty(
        "--review-height",
        height + "px",
      );
      const show =
        !!typing &&
        (maxHeight - height > 100 ||
          window.matchMedia("(pointer:coarse)").matches);
      setKeyboard(show);
      if (show) {
        clearTimeout(timer);
        timer = window.setTimeout(
          () => document.activeElement?.scrollIntoView({ block: "nearest" }),
          100,
        );
      }
    }
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", check);
    viewport?.addEventListener("resize", check);
    window.addEventListener("resize", check);
    return () => {
      clearTimeout(timer);
      document.documentElement.style.removeProperty("--review-height");
      document.removeEventListener("focusin", check);
      document.removeEventListener("focusout", check);
      viewport?.removeEventListener("resize", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  return keyboard;
}
