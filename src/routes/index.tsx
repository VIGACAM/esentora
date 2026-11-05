import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { AccessProvider } from "@/components/esentora/access-dialog";
import { RegionProvider } from "@/components/esentora/region";
import { Header } from "@/components/esentora/header";
import { Hero } from "@/components/esentora/hero";
import { Reflection } from "@/components/esentora/reflection";
import { NameStory } from "@/components/esentora/name-story";
import { Philosophy } from "@/components/esentora/philosophy";
import { Solutions } from "@/components/esentora/solutions";
import { HowItWorks } from "@/components/esentora/how-it-works";
import { Creator } from "@/components/esentora/creator";
import { Benefits } from "@/components/esentora/benefits";
import { Trust } from "@/components/esentora/trust";
import { Faq } from "@/components/esentora/faq";
import { FinalCta } from "@/components/esentora/final-cta";
import { Footer } from "@/components/esentora/footer";
import { Thread } from "@/components/esentora/motifs";
import { ScrollProgress } from "@/components/esentora/scroll-progress";
import { applyContent, type EditableContent } from "@/components/esentora/content";
import { getSiteContent } from "@/lib/site-content.functions";

const CANONICAL = "https://esentora.lovable.app/";
const TITLE = "ESENTORA — Sua história merece uma presença";
const DESCRIPTION =
  "Biografias, portfólios e experiências profissionais em um só lugar. Currículos, perfis, portfólios e sites para apresentar sua trajetória.";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { preview?: boolean } => ({
    preview: s["preview"] === 1 || s["preview"] === "1",
  }),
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
      { property: "og:url", content: CANONICAL },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "ESENTORA" },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
  }),
  loader: () => getSiteContent(),
  component: Index,
});

function Index() {
  const saved = Route.useLoaderData();
  const { preview } = Route.useSearch();
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  useEffect(() => {
    if (preview) setPreviewContent(sessionStorage.getItem("esentora-content-preview"));
  }, [preview]);
  // Apply saved admin edits before any section reads the content.
  applyContent(JSON.parse(previewContent ?? saved) as Partial<EditableContent>);
  return (
    <RegionProvider>
      <AccessProvider>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-deep focus:px-4 focus:py-2 focus:text-deep-foreground"
        >
          Pular para o conteúdo
        </a>
        <ScrollProgress />
        <Header />
        <main id="conteudo">
          <Hero />
          <Reflection />
          <Thread variant={1} className="-mb-16 -mt-10 sm:-mb-20" />
          <NameStory />
          <Philosophy />
          <Thread variant={2} className="-mb-16 -mt-12 sm:-mb-24" />
          <Solutions />
          <HowItWorks />
          <Thread variant={3} className="-mb-16 -mt-8 sm:-mb-20" />
          <Benefits />
          <Trust />
          <Faq />
          <Creator />
          <FinalCta />
        </main>
        <Footer />
      </AccessProvider>
    </RegionProvider>
  );
}
