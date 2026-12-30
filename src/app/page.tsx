import { brand } from "../components/brand/identity";
import Shell from "./shell/shell";
export const metadata = {
  title: brand.title,
  icons: { icon: brand.symbol },
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Shell />;
}
