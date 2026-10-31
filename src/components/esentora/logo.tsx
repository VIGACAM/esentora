import { cn } from "@/lib/utils";

/** ESENTORA logo: spaced lettering with the final "A" drawn as an open aqua chevron (no crossbar). */
export function Logo({ className, tone = "default" }: { className?: string; tone?: "default" | "onDeep" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center text-[1.05rem] font-medium leading-none tracking-[0.34em]",
        tone === "onDeep" ? "text-deep-foreground" : "text-foreground",
        className,
      )}
    >
      ESENTOR
      <svg viewBox="0 0 12 14" className="ml-[0.05em] h-[0.74em] w-auto" aria-hidden>
        <path
          d="M1 13.5 L6 0.8 L11 13.5"
          fill="none"
          strokeWidth="1.7"
          strokeLinejoin="miter"
          className={tone === "onDeep" ? "stroke-aqua" : "stroke-aqua-ink dark:stroke-aqua"}
        />
      </svg>
      <span className="sr-only">A</span>
    </span>
  );
}
