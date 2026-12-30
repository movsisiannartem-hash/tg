"use client";
import {
  ArrowRight,
  ChevronRight,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Access, Button, Mark, Progress } from "./controls";
import s from "./ui.module.css";
type Base = { title: string; description: string; onOpen: () => void };
export function MarathonCard({
  title,
  description,
  onOpen,
  completed,
  total,
  art,
  compact = false,
}: Base & {
  completed: number;
  total: number;
  art?: ReactNode;
  compact?: boolean;
}) {
  const done = completed === total;
  return (
    <article className={s.marathon} data-compact={compact}>
      {!compact && art && <div className={s.art}>{art}</div>}
      <div>
        <Access>Бесплатный марафон</Access>
        <h3>{title}</h3>
        {!compact && <p>{description}</p>}
      </div>
      <div>
        <div className={s.count}>
          {done ? "Марафон завершён" : "Пройдено уроков"}{" "}
          <span>
            {completed} / {total}
          </span>
        </div>
        <Progress
          value={completed}
          total={total}
          label="Пройдено уроков"
          segments
        />
        <Button onClick={onOpen}>
          {done
            ? "Посмотреть итоги"
            : completed
              ? "Продолжить"
              : "Начать бесплатно"}
          <ArrowRight size={19} />
        </Button>
      </div>
    </article>
  );
}
export function OfferCard({
  title,
  description,
  onOpen,
  icon: Icon,
  art,
  action,
  status,
  locked,
}: Base & {
  icon: LucideIcon;
  art?: ReactNode;
  action: string;
  status: string;
  locked?: boolean;
}) {
  return (
    <article className={s.offer}>
      <div>
        {art ?? <Icon size={28} />}
        <Access locked={locked}>{status}</Access>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <Button variant="text" onClick={onOpen}>
        {action}
        <ArrowRight size={17} />
      </Button>
    </article>
  );
}
export function CourseCard({
  title,
  description,
  onOpen,
  icon: Icon,
  status,
  statusId,
  locked,
}: Base & { icon: LucideIcon; locked: boolean } & (
    { status: string; statusId?: never } | { status?: never; statusId: string }
  )) {
  return (
    <button
      aria-describedby={statusId}
      className={s.course}
      type="button"
      onClick={onOpen}
    >
      <Icon size={22} />
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      {status && <Access locked={locked}>{status}</Access>}
      <ChevronRight size={18} />
    </button>
  );
}
export function ResourceCard({
  title,
  description,
  onOpen,
  icon: Icon,
  compact = false,
  external = false,
  saved,
  onSave,
}: Base & {
  icon?: LucideIcon;
  compact?: boolean;
  external?: boolean;
  saved: boolean;
  onSave: (saved: boolean) => void;
}) {
  return (
    <article className={s.resource} data-row={compact}>
      <button type="button" onClick={onOpen}>
        {Icon && <Icon size={22} />}
        <span>
          <strong>
            {title}
            {external && <ArrowUpRight size={15} aria-label="Внешняя ссылка" />}
          </strong>
          {description && <small>{description}</small>}
        </span>
      </button>
      <Mark name={title} selected={saved} onChange={onSave} />
    </article>
  );
}
