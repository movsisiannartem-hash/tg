import "@fontsource-variable/onest";
import "./globals.css";
export const viewport = {
  width: "device-width",
  themeColor: "#090909",
  initialScale: 1,
  viewportFit: "cover" as const,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
