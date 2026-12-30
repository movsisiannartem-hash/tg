import { notFound } from "next/navigation";
export const metadata = {
  title: "UI Components · werb0 lab",
  icons: { icon: "data:," },
  robots: { index: false, follow: false },
};
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { default: Showcase } = await import("./showcase");
  return <Showcase />;
}
