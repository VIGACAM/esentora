import { cn } from "@/lib/utils";

/** ESENTORA wordmark: a continuous "trajectory" mark + refined lettering. */
export function Logo({ className, tone = "default" }: { className?: string; tone?: "default" | "onDeep" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <circle cx="16" cy="16" r="14" className="fill-aqua/20" />
        <path
          d="M7 21c3-9 8-12 12-10s3 7-1 8-6-2-3-6 9-5 10 1"
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={tone === "onDeep" ? "stroke-aqua" : "stroke-deep dark:stroke-aqua"}
        />
        <circle cx="25" cy="14" r="2.4" className="fill-aqua" />
      </svg>
      <span
        className={cn(
          "text-[0.95rem] font-extrabold tracking-[0.32em]",
          tone === "onDeep" ? "text-deep-foreground" : "text-foreground",
        )}
      >
        ESENTORA
      </span>
    </span>
  );
}
