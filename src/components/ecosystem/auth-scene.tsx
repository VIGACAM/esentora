import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowUpRight, BookOpen, FileText, Globe } from "lucide-react";
import { Logo } from "@/components/esentora/logo";
import portrait from "@/assets/hero-portrait.jpg";
export function AuthScene({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.08fr_1fr]">
      <section className="auth-story relative flex min-h-72 flex-col overflow-hidden bg-deep px-7 py-8 text-deep-foreground sm:px-12 lg:min-h-screen lg:py-12">
        <Link to="/" className="relative z-10 w-fit">
          <Logo tone="onDeep" />
        </Link>
        <div className="relative z-10 my-auto max-w-xl py-10 lg:py-16">
          <p className="mb-5 text-xs font-semibold uppercase text-aqua">
            ESENTORA · SUA PRESENÇA COMEÇA AQUI
          </p>
          <h2 className="font-display text-5xl leading-none sm:text-6xl">
            A sua trajetória.
            <br />
            Um novo <em className="text-aqua">capítulo.</em>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-deep-muted">
            Sua história, suas experiências e tudo o que você ainda vai construir.
          </p>
          <div className="relative mt-10 hidden h-72 sm:block">
            <img
              src={portrait}
              alt="Apresentação profissional ilustrativa"
              className="absolute left-10 top-0 h-64 w-52 rounded-t-full object-cover"
            />
            <div className="absolute bottom-0 left-0 flex max-w-72 items-center gap-4 rounded-lg border border-deep-foreground/20 bg-deep/90 p-5 backdrop-blur">
              <BookOpen className="text-aqua" />
              <div>
                <p className="text-sm font-semibold">Uma história. Muitas possibilidades.</p>
                <p className="mt-1 text-xs text-deep-muted">Currículo · Perfil · Portfólio</p>
              </div>
            </div>
            <div className="absolute right-4 top-10 flex items-center gap-3 rounded-lg border border-aqua/30 bg-deep/90 px-5 py-4 text-aqua">
              <Globe />
              <span className="text-sm">Sua presença</span>
              <ArrowUpRight />
            </div>
            <FileText className="absolute bottom-8 right-12 size-10 text-aqua/60" />
          </div>
        </div>
        <p className="relative z-10 text-xs text-deep-muted">Sua história merece uma presença.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md swap-in">{children}</div>
      </section>
    </main>
  );
}
