import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, MessageCircleHeart, Mic, MicOff, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { improveStoryText, storyAssistant } from "@/lib/trajetoria.functions";
import { CHAPTERS, type ChapterId, type Story } from "@/lib/trajetoria/story";

type Exchange = { q: string; a: string };

/**
 * AI panel: a contextual interviewer that knows the whole story, plus
 * text-improvement with explicit compare/accept and voice input where the
 * browser supports it. Nothing is applied without the user's confirmation.
 */
export function AssistantPanel({
  story,
  chapter,
  pro,
  onApply,
}: {
  story: Story;
  chapter: ChapterId;
  pro: boolean;
  onApply: (chapter: ChapterId, text: string) => void;
}) {
  const ask = useServerFn(storyAssistant);
  const improve = useServerFn(improveStoryText);
  const [history, setHistory] = useState<Exchange[]>([]);
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState("");
  const [suggestion, setSuggestion] = useState<{ original: string; text: string } | null>(null);
  const chapterInfo = CHAPTERS.find((c) => c.id === chapter)!;

  const interview = useMutation({
    mutationFn: (input: { answer: string; history: Exchange[] }) =>
      ask({ data: { chapter, story, answer: input.answer, history: input.history } }),
    onSuccess: (res) => {
      if (res.ok) setQuestion(res.question);
      else toast.error(res.error);
    },
    onError: () => toast.error("Não foi possível continuar a conversa agora."),
  });

  // New chapter → fresh conversation with an opening question.
  useEffect(() => {
    setHistory([]);
    setAnswer("");
    setSuggestion(null);
    setQuestion("");
    interview.mutate({ answer: "", history: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  function respond() {
    const a = answer.trim();
    if (!a) return;
    const next = [...history, { q: question, a }];
    setHistory(next);
    setAnswer("");
    interview.mutate({ answer: a, history: next });
  }

  const improveMut = useMutation({
    mutationFn: (mode: "organizar" | "resumir" | "detalhar" | "objetivo" | "estrategico" | "gramatica") => {
      const text = chapter === "apresentacao" ? story.summary : chapter === "objetivos" ? story.objective : answer;
      return improve({ data: { chapter, text, mode } });
    },
    onSuccess: (res, _mode, ctx) => {
      if (res.ok) setSuggestion({ original: "", text: res.suggestion });
      else toast.error(res.error);
    },
    onError: () => toast.error("Não foi possível melhorar o texto agora."),
  });

  const improveTarget = chapter === "apresentacao" ? story.summary : chapter === "objetivos" ? story.objective : "";

  return (
    <aside className="flex flex-col rounded-3xl border border-border bg-card p-5" aria-label="Assistente de IA">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-full bg-aqua/15">
          <MessageCircleHeart className="size-4 text-aqua-ink" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Entrevista com IA</h3>
          <p className="text-[11px] text-muted-foreground">Ela conhece tudo o que você já contou.</p>
        </div>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1" style={{ maxHeight: 420 }}>
        {history.slice(-4).map((h, i) => (
          <div key={i} className="space-y-2">
            <p className="rounded-2xl rounded-tl-sm bg-secondary px-3.5 py-2.5 text-xs leading-relaxed text-foreground">{h.q}</p>
            <p className="ml-6 rounded-2xl rounded-tr-sm bg-aqua/10 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">{h.a}</p>
          </div>
        ))}
        {interview.isPending ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Pensando na próxima pergunta…
          </p>
        ) : (
          question && (
            <p className="rounded-2xl rounded-tl-sm bg-secondary px-3.5 py-2.5 text-xs leading-relaxed text-foreground swap-in" key={question}>
              {question}
            </p>
          )
        )}
      </div>

      <div className="mt-4 space-y-2 border-t border-border pt-4">
        <Textarea
          rows={3}
          placeholder={`Responda sobre: ${chapterInfo.name.toLowerCase()}…`}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          aria-label="Sua resposta"
        />
        <div className="flex items-center gap-2">
          <VoiceButton
            pro={pro}
            onTranscript={(t) => setAnswer((prev) => (prev ? `${prev} ${t}` : t))}
          />
          <Button size="sm" className="ml-auto" disabled={!answer.trim() || interview.isPending} onClick={respond}>
            <Send className="size-3.5" /> Responder
          </Button>
        </div>
        <p className="text-[10px] leading-relaxed text-muted-foreground">
          Suas respostas orientam a conversa; nada entra no currículo sem você revisar nos capítulos.
        </p>
      </div>

      {!!improveTarget.trim() && improveTarget.trim().length >= 20 && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="size-3.5 text-aqua-ink" /> Melhorar este capítulo
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["organizar", "Organizar"],
                ["resumir", "Resumir"],
                ["objetivo", "Mais objetivo"],
                ["estrategico", "Mais estratégico"],
                ["gramatica", "Gramática"],
              ] as const
            ).map(([mode, label]) => (
              <Button key={mode} size="sm" variant="outline" className="h-7 text-[11px]" disabled={improveMut.isPending} onClick={() => improveMut.mutate(mode)}>
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {suggestion && (
        <div className="mt-4 rounded-2xl border border-aqua/40 bg-aqua/5 p-4 swap-in">
          <p className="text-[11px] font-semibold uppercase text-aqua-ink">Sugestão para revisar</p>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-foreground">{suggestion.text}</p>
          <p className="mt-2 text-[10px] text-muted-foreground">
            Nada foi inventado: a sugestão usa apenas o que você escreveu. Compare com o original antes de aceitar.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                onApply(chapter, suggestion.text);
                setSuggestion(null);
                toast.success("Sugestão aplicada — continue editando à vontade.");
              }}
            >
              <Check className="size-3.5" /> Aceitar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSuggestion(null)}>
              <X className="size-3.5" /> Descartar
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}

/** Voice input via the browser's speech recognition, with an honest fallback. */
function VoiceButton({ pro, onTranscript }: { pro: boolean; onTranscript: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const supported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => () => recRef.current?.stop(), []);

  if (!pro)
    return (
      <Button
        size="sm"
        variant="ghost"
        className="text-muted-foreground"
        onClick={() => toast.info("A entrada por voz faz parte do Vita e do Premium.")}
      >
        <Mic className="size-3.5" /> Voz
      </Button>
    );
  if (!supported)
    return (
      <Button
        size="sm"
        variant="ghost"
        className="text-muted-foreground"
        onClick={() => toast.info("Seu navegador não oferece reconhecimento de voz. Tente pelo Chrome.")}
      >
        <MicOff className="size-3.5" /> Voz indisponível
      </Button>
    );

  function toggle() {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => any }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    const rec = new Ctor!();
    rec.lang = "pt-BR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e: { results: { [k: number]: { [k: number]: { transcript: string } } }; length?: number }) => {
      const idx = (e.results as { length?: number }).length ?? 0;
      const last = idx > 0 ? e.results[idx - 1] : undefined;
      const transcript = last?.[0]?.transcript;
      if (transcript) onTranscript(transcript.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      toast.error("Não consegui ouvir agora. Verifique a permissão do microfone.");
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  return (
    <Button size="sm" variant={listening ? "destructive" : "ghost"} onClick={toggle} aria-pressed={listening}>
      <Mic className={listening ? "size-3.5 animate-pulse" : "size-3.5"} />
      {listening ? "Ouvindo… tocar para parar" : "Falar"}
    </Button>
  );
}
