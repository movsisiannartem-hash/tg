import { notFound } from "next/navigation";
export const metadata = {
  title: "Brand Identity · Пример",
  icons: { icon: "data:," },
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { default: Frame } = await import("../frame");
  const params = await searchParams;
  const get = (k: string) => (typeof params[k] === "string" ? params[k] : "");
  return (
    <Frame
      name={get("name")}
      art={get("art")}
      type={get("type")}
      compact={get("size") === "88"}
      soft={get("rim") === "soft"}
      still={get("still") === "1"}
      motion={get("intro") === "1"}
    />
  );
}
