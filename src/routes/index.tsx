import { createFileRoute } from "@tanstack/react-router";

import { AccessProvider } from "@/components/esentora/access-dialog";
import { Header } from "@/components/esentora/header";
import { Hero } from "@/components/esentora/hero";
import { About } from "@/components/esentora/about";
import { Solutions } from "@/components/esentora/solutions";
import { Benefits } from "@/components/esentora/benefits";
import { Relationship } from "@/components/esentora/relationship";
import { Plans } from "@/components/esentora/plans";
import { Faq } from "@/components/esentora/faq";
import { FinalCta } from "@/components/esentora/final-cta";
import { Footer } from "@/components/esentora/footer";

const TITLE = "ESENTORA — Sua história merece uma presença";
const DESCRIPTION =
  "Biografias, portfólios e experiências profissionais em um só lugar. Organize e apresente sua trajetória com a ESENTORA.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AccessProvider>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-deep focus:px-4 focus:py-2 focus:text-deep-foreground"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <About />
        <Solutions />
        <Benefits />
        <Relationship />
        <Plans />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </AccessProvider>
  );
}
