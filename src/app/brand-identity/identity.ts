import { brand } from "../../components/brand/identity";
import abstract from "./art/abstract.webp";
import signature from "./art/signature.webp";
export const symbols = [
  { label: "Исходный", src: "/sprout-preview.webp" },
  { label: "Organic", src: brand.symbol },
  { label: "Abstract", src: abstract.src },
  { label: "Signature", src: signature.src },
];
export const names = ["werb0", brand.title];
export const types = ["Классика", "Контраст", "Ноль"];
export const modes = ["Название", "Символ", "Размер", "Контур"];
export const screens = [
  "Главная",
  "Загрузка",
  "Профиль",
  "Ресурсы",
  "Обучение",
];
export const routes = ["home", "", "profile", "resources", "learn"];
export type Sample = {
  name: string;
  art: string;
  type: string;
  compact: boolean;
  soft: boolean;
  still: boolean;
  motion: boolean;
};
export function link(sample: Sample, screen: number) {
  const params = new URLSearchParams({
    name: sample.name,
    art: sample.art,
    type: sample.type,
    size: sample.compact ? "88" : "100",
    rim: sample.soft ? "soft" : "base",
  });
  if (sample.still) params.set("still", "1");
  if (sample.motion) params.set("intro", "1");
  return (
    "/brand-identity/preview?" +
    params.toString() +
    (routes[screen] ? "#" + routes[screen] : "")
  );
}
