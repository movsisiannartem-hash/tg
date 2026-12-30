import { notFound } from "next/navigation";
export const metadata = {
  title: "Brand Identity · 02.5",
  icons: { icon: "data:," },
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { default: Studio } = await import("./studio");
  return <Studio />;
}
