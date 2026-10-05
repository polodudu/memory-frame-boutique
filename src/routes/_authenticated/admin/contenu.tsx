import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { adminContentQuery, adminFaqQuery, refreshCms } from "@/features/admin/data";

export const Route = createFileRoute("/_authenticated/admin/contenu")({ component: ContentPage });

function ContentPage() {
  const { data = [] } = useQuery(adminContentQuery);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const qc = useQueryClient();
  const reset = () => setValues(Object.fromEntries(data.map(r => [r.key, r.value])));
  useEffect(reset, [data]);
  const changed = data.filter(r => values[r.key] !== undefined && values[r.key] !== r.value);

  const save = async () => {
    setSaving(true);
    for (const row of changed) {
      const { error } = await supabase.from("site_content").update({ value: values[row.key]! }).eq("key", row.key);
      if (error) { setSaving(false); { toast.error(`${row.label} : ${error.message}`); return; } }
    }
    setSaving(false);
    toast.success("Textes publiés sur la boutique.");
    refreshCms(qc);
  };

  return <div className="max-w-3xl">
    <h1 className="text-2xl font-semibold">Contenu du site</h1>
    <p className="mt-1 text-sm text-muted-foreground">Les changements sont publiés sur la boutique dès l’enregistrement.</p>
    <div className="mt-6 grid gap-4 rounded-lg border border-border bg-background p-4">
      {data.map(row => <div key={row.key} className="grid gap-1.5"><Label htmlFor={`c-${row.key}`}>{row.label}</Label>
        {(values[row.key] ?? "").length > 80 ? <Textarea id={`c-${row.key}`} value={values[row.key] ?? ""} onChange={e => setValues(v => ({ ...v, [row.key]: e.target.value }))} /> : <Input id={`c-${row.key}`} value={values[row.key] ?? ""} onChange={e => setValues(v => ({ ...v, [row.key]: e.target.value }))} />}
      </div>)}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="ghost" disabled={!changed.length} onClick={reset}>Annuler</Button><Button disabled={!changed.length || saving} onClick={save}>Enregistrer et publier{changed.length ? ` (${changed.length})` : ""}</Button></div>
    </div>
    <FaqEditor />
  </div>;
}

function FaqEditor() {
  const { data = [] } = useQuery(adminFaqQuery);
  const qc = useQueryClient();
  const add = async () => {
    const { error } = await supabase.from("faq_items").insert({ question: "Nouvelle question", answer: "Réponse", sort_order: (data.at(-1)?.sort_order ?? 0) + 1, active: false });
    if (error) { toast.error(error.message); return; }
    refreshCms(qc);
  };
  return <section className="mt-10">
    <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">FAQ</h2><Button size="sm" variant="outline" onClick={add}><Plus className="h-4 w-4" />Ajouter</Button></div>
    <div className="mt-4 grid gap-3">{data.map(item => <FaqRow key={item.id} item={item} />)}</div>
  </section>;
}

function FaqRow({ item }: { item: { id: string; question: string; answer: string; active: boolean; sort_order: number } }) {
  const [d, setD] = useState(item);
  const qc = useQueryClient();
  useEffect(() => setD(item), [item]);
  const dirty = d.question !== item.question || d.answer !== item.answer || d.active !== item.active || d.sort_order !== item.sort_order;
  const save = async () => {
    const { error } = await supabase.from("faq_items").update({ question: d.question, answer: d.answer, active: d.active, sort_order: d.sort_order }).eq("id", item.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Question enregistrée.");
    refreshCms(qc);
  };
  const remove = async () => {
    const { error } = await supabase.from("faq_items").delete().eq("id", item.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Question supprimée.");
    refreshCms(qc);
  };
  return <div className="grid gap-2 rounded-lg border border-border bg-background p-4">
    <Input aria-label="Question" value={d.question} onChange={e => setD({ ...d, question: e.target.value })} />
    <Textarea aria-label="Réponse" value={d.answer} onChange={e => setD({ ...d, answer: e.target.value })} />
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={active => setD({ ...d, active })} />Visible</label>
      <label className="flex items-center gap-2 text-sm">Ordre<Input type="number" className="h-8 w-20" value={d.sort_order} onChange={e => setD({ ...d, sort_order: Number(e.target.value) || 0 })} /></label>
      <div className="ml-auto flex gap-2">
        <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogTitle>Supprimer cette question ?</AlertDialogTitle><AlertDialogDescription>Cette action est définitive.</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={remove}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
        </AlertDialog>
        <Button size="sm" variant="ghost" disabled={!dirty} onClick={() => setD(item)}>Annuler</Button>
        <Button size="sm" disabled={!dirty} onClick={save}>Enregistrer</Button>
      </div>
    </div>
  </div>;
}
