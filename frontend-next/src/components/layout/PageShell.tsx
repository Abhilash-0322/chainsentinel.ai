import { Header } from "./Header";
import { Footer } from "./Footer";

interface PageShellProps {
  children: React.ReactNode;
  dark?: boolean;
}

export function PageShell({ children, dark = false }: PageShellProps) {
  return (
    <div className={dark ? "bg-charcoal text-cream min-h-screen" : "min-h-screen"}>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
