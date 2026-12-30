import {
  Blocks,
  CodeXml,
  Images,
  LayoutTemplate,
  Library,
  SquareTerminal,
  BriefcaseBusiness,
  Rocket,
} from "lucide-react";

export const lead = "https://t.me/leadssfinder_bot";
export const marathon = {
  title: "От нуля до первых проектов",
  description: "7 уроков · Сайт и Telegram-бот",
  completed: 3,
  total: 7,
};
export const programs = [
  {
    title: "AI & Vibe Coding",
    description: "Разработка с помощью ИИ",
    icon: CodeXml,
  },
  {
    title: "Freelance & Sales",
    description: "Поиск клиентов и продажи",
    icon: BriefcaseBusiness,
  },
  {
    title: "Pro Marathon",
    description: "Практика на сложных проектах",
    icon: Rocket,
  },
];
export const categories = [
  {
    title: "Промпты",
    icon: SquareTerminal,
    description: "12 промптов для работы с ИИ",
  },
  {
    title: "Референсы",
    icon: Images,
    description: "2 бесплатно · остальные для Resident",
  },
  {
    title: "Шаблоны",
    icon: LayoutTemplate,
    description: "Коммерческое предложение",
  },
  { title: "Skills", icon: Blocks, description: "Навыки для Codex" },
  { title: "Knowledge", icon: Library, description: "Гайды и разборы" },
];
export const materials: { title: string; category: number; url?: string }[] = [
  ...[
    "Анализ идеи проекта",
    "Составление ТЗ",
    "Анализ бизнеса клиента",
    "Создание визуальных концепций",
    "Палитра и типографика",
    "Критическая оценка дизайна",
    "Планирование разработки",
    "Поиск и исправление ошибок",
    "Аудит готового сайта",
    "Создание Telegram-бота",
    "Подготовка сообщения клиенту",
    "Подготовка коммерческого предложения",
  ].map((title) => ({ title, category: 0 })),
  { title: "Pinterest", category: 1, url: "https://www.pinterest.com/" },
  { title: "Awwwards", category: 1, url: "https://www.awwwards.com/" },
  { title: "Коммерческое предложение", category: 2 },
];
export const resident =
  "В разработке. В Resident войдут курсы, расширенная библиотека и закрытое сообщество. Планируемая цена на старте — 1 490 ₽.";
export const mentor =
  "14 дней индивидуальной работы над твоим проектом. Стоимость — 12 990 ₽. В демо можно посмотреть форму без отправки заявки.";
export const update =
  "В ресурсах появился поиск по названию. Чтобы вернуться к материалу позже, нажми на закладку и открой «Избранное» в профиле.";
// Position and completion are independent because lessons can be taken out of order.
export const currentLessonIndex = 3;
export const lessons = [
  "Что такое вайбкодинг",
  "Инструменты и работа с ИИ",
  "Основы веб-дизайна",
  "Создание первого сайта",
  "Создание первого Telegram-бота",
  "Портфолио и первые клиенты",
  "Твой дальнейший путь",
];
