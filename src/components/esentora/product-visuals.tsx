import { editorialText } from "./editorial";
import { Check, Headset, QrCode } from "lucide-react";

import imgA from "@/assets/solution-portfolio.jpg";
import imgB from "@/assets/solution-site.jpg";
import imgC from "@/assets/solution-curriculo.jpg";
import imgD from "@/assets/benefits-professional.jpg";
import { cn } from "@/lib/utils";
import type { ProductId } from "./content";

const Line = ({ w, strong }: { w: string; strong?: boolean }) => (
  <div
    className={cn("h-1.5 rounded-full", strong ? "bg-foreground/60" : "bg-foreground/15")}
    style={{ width: w }}
  />
);

const Browser = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div
    className={cn("overflow-hidden rounded-xl border border-border bg-card shadow-soft", className)}
  >
    <div className="flex items-center gap-1 border-b border-border px-2.5 py-1.5">
      <span className="size-1.5 rounded-full bg-foreground/20" />
      <span className="size-1.5 rounded-full bg-foreground/20" />
      <span className="size-1.5 rounded-full bg-foreground/20" />
    </div>
    {children}
  </div>
);

function Vita() {
  return (
    <div className="relative mx-auto h-full w-[62%] rotate-[-3deg] rounded-lg border border-border bg-card p-3 shadow-soft">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-full bg-aqua/40" />
        <div className="space-y-1">
          <Line w="60px" strong />
          <Line w="40px" />
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        {["90%", "70%", "80%"].map((w) => (
          <Line key={w} w={w} />
        ))}
      </div>
      <div className="mt-3 h-px bg-aqua/60" />
      <div className="mt-2.5 space-y-1.5">
        {["85%", "60%", "75%", "50%"].map((w) => (
          <Line key={w} w={w} />
        ))}
      </div>
      <span className="absolute -right-3 bottom-3 rounded-md bg-deep px-1.5 py-0.5 text-[0.55rem] font-bold text-deep-foreground dark:bg-aqua dark:text-deep">
        {editorialText("product-visuals.001", "PDF")}
      </span>
    </div>
  );
}

function Perfil() {
  return (
    <div className="mx-auto flex h-full w-[48%] flex-col items-center rounded-[1.1rem] border border-border bg-card px-3 pt-4 shadow-soft">
      <span className="size-9 rounded-full bg-gradient-to-br from-aqua to-sage" />
      <div className="mt-2 flex flex-col items-center gap-1">
        <Line w="56px" strong />
        <Line w="38px" />
      </div>
      <div className="mt-2.5 flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2.5 w-7 rounded-full bg-aqua/30" />
        ))}
      </div>
      <div className="mt-auto mb-3 flex w-full items-center justify-between">
        <span className="text-[0.5rem] font-semibold text-muted-foreground">
          {editorialText("product-visuals.002", "esentora/seunome")}
        </span>
        <QrCode className="size-5 text-foreground/70" />
      </div>
    </div>
  );
}

function Portfolio() {
  return (
    <div className="mx-auto grid h-full w-[78%] grid-cols-3 grid-rows-2 gap-1.5">
      <img
        src={imgA}
        alt=""
        loading="lazy"
        className="col-span-2 row-span-2 size-full rounded-lg object-cover"
      />
      <img src={imgB} alt="" loading="lazy" className="size-full rounded-lg object-cover" />
      <img src={imgD} alt="" loading="lazy" className="size-full rounded-lg object-cover" />
    </div>
  );
}

function Identidade() {
  return (
    <div className="relative mx-auto h-full w-[70%]">
      {[
        {
          c: "left-0 top-3 rotate-[-6deg]",
          label: editorialText("product-visuals.003", "Biografia"),
        },
        {
          c: "left-[18%] top-1 rotate-[2deg]",
          label: editorialText("product-visuals.004", "Currículo"),
        },
        {
          c: "left-[36%] top-4 rotate-[7deg]",
          label: editorialText("product-visuals.005", "Projetos"),
        },
      ].map((s) => (
        <div
          key={s.label}
          className={cn(
            "absolute w-[64%] rounded-lg border border-border bg-card p-2.5 shadow-soft",
            s.c,
          )}
        >
          <p className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-aqua-ink dark:text-aqua">
            {s.label}
          </p>
          <div className="mt-2 space-y-1">
            <Line w="90%" />
            <Line w="70%" />
            <Line w="80%" />
          </div>
        </div>
      ))}
      <span className="orb absolute bottom-1 right-2 size-6" />
    </div>
  );
}

function Signature() {
  return (
    <Browser className="mx-auto h-full w-[82%]">
      <div className="grid grid-cols-[1.2fr_1fr] gap-2 p-2.5">
        <div>
          <p className="font-display text-base italic leading-none">
            {editorialText("product-visuals.006", "Sua história,")}
          </p>
          <p className="font-display text-base leading-none text-aqua-ink dark:text-aqua">
            {editorialText("product-visuals.007", "em detalhe.")}
          </p>
          <div className="mt-2 space-y-1">
            <Line w="90%" />
            <Line w="65%" />
          </div>
        </div>
        <img
          src={imgC}
          alt=""
          loading="lazy"
          className="aspect-[4/5] w-full rounded-t-[999px] object-cover"
        />
      </div>
    </Browser>
  );
}

function Business() {
  return (
    <Browser className="mx-auto h-full w-[82%]">
      <div className="flex items-center justify-between px-2.5 pt-2">
        <Line w="28px" strong />
        <div className="flex gap-1.5">
          <Line w="14px" />
          <Line w="14px" />
          <Line w="14px" />
        </div>
      </div>
      <div className="mx-2.5 mt-2 h-8 rounded-md bg-gradient-to-r from-deep to-aqua/70" />
      <div className="mt-2 flex justify-center gap-1.5 pb-2">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="size-4 rounded-full bg-sage/70" />
        ))}
      </div>
    </Browser>
  );
}

function Care() {
  return (
    <div className="relative mx-auto flex h-full w-[70%] items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-soft">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-aqua/20 text-aqua-ink dark:text-aqua">
        <Headset className="size-5" />
      </span>
      <div className="flex-1 space-y-1.5">
        {["80%", "65%", "72%"].map((w) => (
          <div key={w} className="flex items-center gap-1.5">
            <Check className="size-3 text-aqua-ink dark:text-aqua" />
            <Line w={w} />
          </div>
        ))}
      </div>
    </div>
  );
}

const MAP: Record<ProductId | "care", () => React.JSX.Element> = {
  care: Care,
  vita: Vita,
  perfil: Perfil,
  portfolio: Portfolio,
  identidade: Identidade,
  signature: Signature,
  business: Business,
};

export function ProductVisual({ id, className }: { id: ProductId | "care"; className?: string }) {
  const V = MAP[id];
  return (
    <div className={cn("h-32", className)} aria-hidden>
      <V />
    </div>
  );
}
