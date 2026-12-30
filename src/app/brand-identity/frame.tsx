import Shell from "../shell/shell";
import { symbols, names, types, type Sample } from "./identity";
import { Word } from "../../components/brand/word";
import s from "./studio.module.css";
export default function Frame({
  art,
  type,
  name,
  compact,
  soft,
  still,
  motion,
}: Sample) {
  const title = names.includes(name) ? name : names[1];
  const mark = symbols.find((x) => x.label === art) ?? symbols[0];
  const word = <Word name={title} variant={types.indexOf(type)} />;
  if (still)
    return (
      <main className={s.still}>
        <div
          role="img"
          aria-label={mark.label}
          style={{ backgroundImage: "url(" + mark.src + ")" }}
        />
        {word}
      </main>
    );
  return (
    <Shell
      study={{
        title,
        word,
        compact,
        soft,
        src: motion ? symbols[1].src : mark.src,
        motion,
      }}
    />
  );
}
