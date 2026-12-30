import s from "./word.module.css";
import { brand } from "./identity";
export function Word({
  name = brand.title,
  variant = 0,
}: {
  name?: string;
  variant?: number;
}) {
  return (
    <b className={s.word} data-face={variant}>
      werb<i>0</i>
      {name.endsWith(" lab") && <em> lab</em>}
    </b>
  );
}
