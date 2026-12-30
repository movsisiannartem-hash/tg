"use client";
import {
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Bookmark,
  Check,
  Search,
  X,
  LoaderCircle,
  SearchX,
  CloudOff,
  CircleCheck,
  LockKeyhole,
} from "lucide-react";
import s from "./ui.module.css";
type Action = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "text";
  busy?: boolean;
};
export function Button({
  variant = "primary",
  busy = false,
  children,
  disabled,
  className = "",
  ...props
}: Action) {
  return (
    <button
      type="button"
      {...props}
      className={[s.button, s[variant], className].join(" ")}
      disabled={disabled || busy}
      aria-busy={busy}
    >
      {busy && <LoaderCircle className={s.spin} size={18} />}
      {children}
    </button>
  );
}
export function Mark({
  name,
  selected,
  onChange,
}: {
  name: string;
  selected: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={s.icon}
      aria-label={"Закладка · " + name}
      aria-pressed={selected}
      onClick={() => onChange(!selected)}
    >
      <Bookmark size={21} fill={selected ? "currentColor" : "none"} />
    </button>
  );
}
export function Field({
  label,
  error,
  ...props
}: Omit<ComponentProps<"input">, "id"> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && (
        <span role="alert" id={id + "-error"}>
          {error}
        </span>
      )}
    </div>
  );
}
export function SearchField({
  value,
  onChange,
  label = "Поиск по материалам",
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className={s.search}>
      <Search size={20} />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        placeholder={label}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className={s.icon}
          aria-label="Очистить поиск"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
export function Filters({
  options,
  value,
  onChange,
  label,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className={s.filters} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={s.switch}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      {label}
      <i />
    </button>
  );
}
export function Progress({
  value,
  total,
  label,
  segments = false,
}: {
  value: number;
  total: number;
  label: string;
  segments?: boolean;
}) {
  const n = Math.min(total, Math.max(0, value));
  return (
    <div
      className={s.progress}
      data-segments={segments}
      role="progressbar"
      aria-label={label}
      aria-valuenow={n}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      {segments ? (
        Array.from({ length: total }, (_, i) => <i key={i} data-full={i < n} />)
      ) : (
        <i
          style={{
            flex: "none",
            width: (total > 0 ? (100 * n) / total : 0) + "%",
          }}
          data-full
        />
      )}
    </div>
  );
}
export function Checklist({
  items,
  checked,
  onChange,
  label,
}: {
  items: { id: string; text: string }[];
  checked: string[];
  onChange: (ids: string[]) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className={s.tasks}>
      {items.map(({ id, text }) => (
        <label key={id}>
          <input
            type="checkbox"
            checked={checked.includes(id)}
            onChange={(e) =>
              onChange(
                e.target.checked
                  ? [...checked, id]
                  : checked.filter((k) => k !== id),
              )
            }
          />
          <i>
            <Check size={15} />
          </i>
          {text}
        </label>
      ))}
    </div>
  );
}
export function Access({
  children,
  locked = false,
}: {
  children: ReactNode;
  locked?: boolean;
}) {
  return (
    <span className={s.access}>
      {locked && <LockKeyhole size={15} />}
      {children}
    </span>
  );
}
export function Modal({
  elevated = false,
  leaving = false,
  title,
  onClose,
  children,
}: {
  elevated?: boolean;
  leaving?: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.modal}
      data-elevated={elevated}
      data-leaving={leaving}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>
        <header>
          <h2 id={id}>{title}</h2>
          <button
            className={s.icon}
            type="button"
            aria-label="Закрыть"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function Toast({
  revision = 0,
  floating = false,
  text,
  dismiss,
}: {
  text: string;
  dismiss: () => void;
  revision?: number;
  floating?: boolean;
}) {
  const [leaving, setLeaving] = useState<number | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setLeaving(revision), 2950);
    return () => clearTimeout(id);
  }, [revision, text]);
  useEffect(() => {
    if (leaving !== revision) return;
    const id = setTimeout(dismiss, 250);
    return () => clearTimeout(id);
  }, [leaving, revision, dismiss]);
  return (
    <div
      className={s.toast}
      data-floating={floating}
      data-leaving={leaving === revision}
    >
      <CircleCheck size={20} />
      <span role="status">{text}</span>
      <button
        type="button"
        className={s.icon}
        aria-label="Скрыть уведомление"
        onClick={() => setLeaving(revision)}
      >
        <X size={16} />
      </button>
    </div>
  );
}
export function Feedback({
  state,
  title,
  description,
  action,
  onAction,
}: {
  state: "loading" | "error" | "empty" | "success";
  title: string;
  description?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className={s.feedback} role={state === "error" ? "alert" : "status"}>
      {state === "loading" ? (
        <LoaderCircle className={s.spin} />
      ) : state === "error" ? (
        <CloudOff />
      ) : state === "success" ? (
        <CircleCheck />
      ) : (
        <SearchX />
      )}
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}
