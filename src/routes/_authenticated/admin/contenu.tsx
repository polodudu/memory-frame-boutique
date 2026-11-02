import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminContentQuery, refreshCms } from "@/features/admin/data";

export const Route = createFileRoute("/_authenticated/admin/contenu")({ head: () => ({ meta: [
    { title: "Contenu du site — HEMORIA" },
    { name: "description", content: "Gestion des textes de la boutique HEMORIA." },
    { property: "og:title", content: "Contenu du site — HEMORIA" },
    { property: "og:description", content: "Gestion des textes de la boutique HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: ContentPage });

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
      const value = values[row.key];
      if (value === undefined) continue;
      const { error } = await supabase.from("site_content").update({ value }).eq("key", row.key);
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
        {(row.key === "announcement_text" || (values[row.key] ?? "").length > 80) ? <Textarea id={`c-${row.key}`} value={values[row.key] ?? ""} onChange={e => setValues(v => ({ ...v, [row.key]: e.target.value }))} /> : <Input id={`c-${row.key}`} value={values[row.key] ?? ""} onChange={e => setValues(v => ({ ...v, [row.key]: e.target.value }))} />}
      </div>)}
      <div className="flex justify-end gap-2 border-t border-border pt-4"><Button variant="ghost" disabled={!changed.length} onClick={reset}>Annuler</Button><Button disabled={!changed.length || saving} onClick={save}>Enregistrer et publier{changed.length ? ` (${changed.length})` : ""}</Button></div>
    </div>
    <p className="mt-8 text-sm text-muted-foreground">Les sections de la page de vente, la FAQ et les tailles se gèrent dans « Page de vente ».</p>
  </div>;
}

