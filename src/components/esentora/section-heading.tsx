import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
  tone = "default",
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  align?: "left" | "center";
  tone?: "default" | "onDeep";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      <p
        className={cn(
          "eyebrow reveal flex items-center gap-3",
          align === "center" && "justify-center",
          tone === "onDeep" && "!text-aqua",
        )}
      >
        <span className="h-px w-8 bg-aqua" aria-hidden />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "reveal mt-5 font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1] tracking-[-0.015em]",
          tone === "onDeep" && "text-deep-foreground",
        )}
        style={delay(100)}
      >
        {title}
      </h2>
      {sub && (
        <p
          className={cn(
            "reveal mt-5 text-lg leading-relaxed",
            tone === "onDeep" ? "text-deep-muted" : "text-muted-foreground",
          )}
          style={delay(200)}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
