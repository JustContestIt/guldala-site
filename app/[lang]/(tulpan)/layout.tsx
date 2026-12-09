import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

// Tulip site chrome; Botanica (app/[lang]/botanica) has its own and lives on botanica.<domain>
// «Назад» floats under the header on each inner page (components/BackButton.tsx)
export default function TulpanLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
