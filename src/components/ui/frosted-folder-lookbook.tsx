import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Paperclip } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/** ESENTORA adaptation of the supplied Frosted Folder Lookbook.
 * Retains the spine, frosted cover, pointer sheen, clip and sliding prints.
 * Documents are live React previews rather than external fashion photos.
 */
export type FolderSheet = { id: string; title: string; detail: string; content: ReactNode; locked?: boolean };
export function FrostedFolderLookbook({ sheets, selected, onSelect }: {
  sheets: FolderSheet[]; selected: string; onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reduced.current = mq.matches; };
    update(); mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return (
    <div ref={ref} className={cn("ffl-root", open && "ffl-open")}
      onPointerMove={e => {
        if (reduced.current || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--ffl-light", `${(e.clientX - r.left) / r.width * 100}%`);
      }} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <div className="ffl-table">
        <div className="ffl-back" aria-hidden="true"><span className="ffl-tab" /></div>
        <div className="ffl-sheets" id="resume-lookbook-sheets">
          {sheets.map((s, i) => (
            <Button key={s.id} variant="ghost" className={cn("ffl-sheet", selected === s.id && "is-selected")}
              style={{ "--sheet-index": i, "--sheet-turn": `${(i - 2) * 2}deg` } as CSSProperties}
              tabIndex={open ? 0 : -1} aria-hidden={!open} aria-pressed={selected === s.id}
              aria-label={`Selecionar modelo ${s.title}${s.locked ? " · Vita ou Premium" : ""}`}
              onClick={() => onSelect(s.id)}>
              <div className="ffl-print">{s.content}</div>
              <div className="ffl-caption"><span>0{i + 1} / {s.locked ? "VITA" : "DISPONÍVEL"}</span><strong>{s.title}</strong><small>{s.detail}</small><ArrowUpRight /></div>
            </Button>
          ))}
        </div>
        <Button variant="ghost" className="ffl-cover" aria-expanded={open} aria-controls="resume-lookbook-sheets"
          aria-label={open ? "Fechar pasta de modelos" : "Abrir pasta de modelos"} onClick={() => setOpen(!open)}>
          <span className="ffl-spine" aria-hidden="true" />
          <span className="ffl-face"><span className="ffl-file-number">ESENTORA / VITA</span><strong>Sua história.<br /><em>Cinco presenças.</em></strong><span className="ffl-file-footer">ESTÚDIO DE CURRÍCULOS <ChevronDown /></span></span>
        </Button>
        <Paperclip className="ffl-clip" aria-hidden="true" />
      </div>
      <Button variant="ghost" className="ffl-open-control" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "Fechar coleção" : "Explorar os cinco modelos"}<ChevronDown className={cn("size-4", open && "rotate-180")} />
      </Button>
    </div>
  );
}