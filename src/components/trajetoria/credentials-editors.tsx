import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { certificationSchema, awardSchema, publicationSchema, uid, type Story } from "@/lib/trajetoria/story";
import { AddButton, Field, RecordCard, type EditorProps } from "./editors";

type Collection = "certifications" | "awards" | "publications";
type FieldSpec = { key: string; label: string; hint?: string; long?: boolean; max: number };

const configurations = {
  certifications: {
    action: "Adicionar certificação ou licença",
    create: () => certificationSchema.parse({ id: uid() }),
    fields: [
      { key: "title", label: "Certificação ou licença", max: 200 },
      { key: "issuer", label: "Instituição emissora", max: 200 },
      { key: "issued", label: "Data de emissão", hint: "Mês/ano, quando conhecido.", max: 20 },
      { key: "expires", label: "Validade", hint: "Deixe em branco se não houver prazo.", max: 20 },
      { key: "credential", label: "Código da credencial", max: 160 },
      { key: "link", label: "Link da credencial", max: 500 },
      { key: "notes", label: "Competências ou habilitações certificadas", long: true, max: 2000 },
    ],
  },
  awards: {
    action: "Adicionar reconhecimento",
    create: () => awardSchema.parse({ id: uid() }),
    fields: [
      { key: "title", label: "Prêmio ou reconhecimento", max: 200 },
      { key: "issuer", label: "Organização responsável", max: 200 },
      { key: "date", label: "Data do reconhecimento", max: 20 },
      { key: "link", label: "Link de referência", max: 500 },
      { key: "context", label: "Contexto e contribuição reconhecida", hint: "Informe o motivo e se a distinção foi individual ou coletiva.", long: true, max: 3000 },
    ],
  },
  publications: {
    action: "Adicionar publicação ou palestra",
    create: () => publicationSchema.parse({ id: uid() }),
    fields: [
      { key: "title", label: "Título da produção", max: 200 },
      { key: "kind", label: "Tipo de produção", hint: "Artigo, palestra, livro, tese ou outra produção.", max: 80 },
      { key: "venue", label: "Veículo, instituição ou evento", max: 200 },
      { key: "date", label: "Data da produção", max: 20 },
      { key: "link", label: "Link da produção", max: 500 },
      { key: "contribution", label: "Sua contribuição", hint: "Identifique autoria, coautoria ou papel na apresentação.", long: true, max: 3000 },
    ],
  },
} satisfies Record<Collection, { action: string; create: () => { id: string }; fields: FieldSpec[] }>;

function CredentialsEditor({ story, onChange, collection }: EditorProps & { collection: Collection }) {
  const config = configurations[collection];
  const records = story[collection];
  function update(id: string, key: string, value: string) {
    // All keys are defined by the schema-backed catalogue above.
    onChange({ ...story, [collection]: records.map(record => record.id === id ? { ...record, [key]: value } : record) });
  }
  return <div className="space-y-6">
    {!records.length && <p className="text-sm text-muted-foreground">Esta seção é opcional. Inclua apenas registros que façam parte da sua trajetória.</p>}
    {records.map(record => <RecordCard key={record.id} onRemove={() => onChange({ ...story, [collection]: records.filter(r => r.id !== record.id) })}>
      <div className="grid gap-5 sm:grid-cols-2">
        {config.fields.map((field: FieldSpec) => {
          const value = field.key in record ? Reflect.get(record, field.key) : "";
          return <div key={field.key} className={field.long ? "sm:col-span-2" : ""}><Field label={field.label} {...(field.hint ? { hint: field.hint } : {})}>
            {field.long ? <Textarea className="atelier-input" rows={4} maxLength={field.max} value={typeof value === "string" ? value : ""} onChange={e => update(record.id, field.key, e.target.value)} /> : <Input className="atelier-input" maxLength={field.max} value={typeof value === "string" ? value : ""} onChange={e => update(record.id, field.key, e.target.value)} />}
          </Field></div>;
        })}
      </div>
    </RecordCard>)}
    {records.length < 40 && <AddButton label={config.action} onClick={() => onChange({ ...story, [collection]: [...records, config.create()] })} />}
  </div>;
}

export function CertificationsEditor(props: EditorProps) { return <CredentialsEditor {...props} collection="certifications" />; }
export function AwardsEditor(props: EditorProps) { return <CredentialsEditor {...props} collection="awards" />; }
export function PublicationsEditor(props: EditorProps) { return <CredentialsEditor {...props} collection="publications" />; }