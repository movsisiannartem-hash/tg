import { useId } from "react";
// Material study only. One static series of polished cross-sections, no animation loop.
export function Metal() {
  const id = useId();
  return (
    <svg viewBox="0 0 680 400" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "face"} x1="0" x2="1" y1="0" y2=".38">
          {[
            "#080808",
            "#55565a",
            "#1b1b1d",
            "#070708",
            "#a9aaae",
            "#f5f6fa",
            "#7b7c80",
            "#181818",
            "#111",
            "#636469",
            "#eceef2",
            "#141416",
          ].map((c, i) => (
            <stop key={i} offset={i / 11} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "rim"} x1="0" x2=".28" y1="0" y2="1">
          {[
            "#fff",
            "#909194",
            "#202124",
            "#b8b8ba",
            "#fbfbfb",
            "#434449",
            "#090909",
            "#858689",
            "#fafbff",
          ].map((c, i) => (
            <stop key={i} offset={i / 8} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      {Array.from({ length: 76 }, (_, i) => {
        const t = i / 75;
        const x = 114 + t * 452,
          y = (224 + Math.sin(t * 2 * Math.PI) * 42 - 50 * t).toFixed(3);
        const a = -47 + 140 * t;
        const r = 94 + Math.sin(Math.PI * t) * 67;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={(22 + Math.pow(Math.cos(t * Math.PI), 2) * 24).toFixed(3)}
            ry={r.toFixed(3)}
            transform={`rotate(${a} ${x} ${y})`}
            stroke={`url(#${id}rim)`}
            strokeWidth="1.25"
            fill={`url(#${id}face)`}
          />
        );
      })}
    </svg>
  );
}
