import { editorialText } from "./editorial";
import { Plus } from "lucide-react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";

import { useReveal } from "@/hooks/use-reveal";
import { FAQ } from "./content";
import { delay, SectionHeading } from "./section-heading";

export function Faq() {
  const ref = useReveal<HTMLElement>({ threshold: 0.1 });

  return (
    <section ref={ref} className="relative py-24 sm:py-32" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={editorialText("faq.001", "Perguntas frequentes")}
            title={<span id="faq-title">{editorialText("faq.002", "Dúvidas comuns")}</span>}
            sub={editorialText("faq.003", "Respostas curtas sobre como a ESENTORA funciona.")}
          />
        </div>

        <AccordionPrimitive.Root type="single" collapsible className="border-t border-border">
          {FAQ.map((item, i) => (
            <AccordionPrimitive.Item
              key={item.q}
              value={`item-${i}`}
              className="reveal border-b border-border"
              style={delay(100 + i * 70)}
            >
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left text-base font-semibold transition-colors hover:text-aqua-ink sm:text-lg dark:hover:text-aqua">
                  {item.q}
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 group-data-[state=open]:rotate-45 group-data-[state=open]:border-aqua group-data-[state=open]:bg-aqua group-data-[state=open]:text-deep">
                    <Plus className="size-4" />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="max-w-xl pb-6 pr-14 leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}
