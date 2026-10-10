import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { adminSectionsQuery, adminSizesQuery, refreshCms } from "@/features/admin/data";
import { FaqEditor } from "@/features/admin/faq-editor";
import { formatPriceCents } from "@/lib/storefront";

export const Route = createFileRoute("/_authenticated/admin/page-de-vente")({ head: () => ({ meta: [
    { title: "Page de vente — HEMORIA" },
    { name: "description", content: "Gestion des sections, questions et tailles HEMORIA." },
    { property: "og:title", content: "Page de vente — HEMORIA" },
    { property: "og:description", content: "Gestion des sections, questions et tailles HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: SalesPageAdmin });

function SalesPageAdmin() {
  return <div className="max-w-4xl">
    <h1 className="text-2xl font-semibold">Page de vente</h1>
    <p className="mt-1 text-sm text-muted-foreground">Tout ce qui est enregistré ici apparaît immédiatement sur la boutique.</p>
    <Tabs defaultValue="sections" className="mt-6">
      <TabsList><TabsTrigger value="sections">Sections</TabsTrigger><TabsTrigger value="faq">FAQ</TabsTrigger><TabsTrigger value="sizes">Tailles des cadres</TabsTrigger></TabsList>
      <TabsContent value="sections"><SectionsEditor /></TabsContent>
      <TabsContent value="faq"><FaqEditor /></TabsContent>
      <TabsContent value="sizes"><SizesEditor /></TabsContent>
    </Tabs>
  </div>;
}

function DeleteButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  return <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
    <AlertDialogContent><AlertDialogTitle>{label}</AlertDialogTitle><AlertDialogDescription>Cette action est définitive. Vous pouvez aussi simplement la masquer.</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={onConfirm}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
  </AlertDialog>;
}

/* ---------- Sections ---------- */
type Section = Tables<"sales_sections">;
type Item = { title: string; text: string };
const itemsOf = (s: Section): Item[] => (Array.isArray(s.items) ? s.items : []).map(i => { const o = (i ?? {}) as Record<string, unknown>; return { title: String(o["title"] ?? ""), text: String(o["text"] ?? "") }; });

function SectionsEditor() {
  const { data = [] } = useQuery(adminSectionsQuery);
  const qc = useQueryClient();
  const add = async () => {
    const { error } = await supabase.from("sales_sections").insert({ title: "Nouvelle section", sort_order: (data.at(-1)?.sort_order ?? 0) + 1, active: false });
    if (error) { toast.error(error.message); return; }
    refreshCms(qc);
  };
  return <section className="mt-4">
    <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Sections affichées sous le configurateur, dans l’ordre indiqué.</p><Button size="sm" variant="outline" onClick={add}><Plus className="h-4 w-4" />Ajouter</Button></div>
    <div className="mt-4 grid gap-4">{data.map(s => <SectionRow key={s.id} section={s} />)}</div>
  </section>;
}

function SectionRow({ section }: { section: Section }) {
  const init = () => ({ eyebrow: section.eyebrow, title: section.title, subtitle: section.subtitle, note: section.note, active: section.active, sort_order: section.sort_order, items: itemsOf(section) });
  const [d, setD] = useState(init);
  const qc = useQueryClient();
  useEffect(() => setD(init()), [section]);
  const dirty = JSON.stringify(d) !== JSON.stringify(init());
  const setItem = (i: number, patch: Partial<Item>) => setD(v => ({ ...v, items: v.items.map((it, j) => j === i ? { ...it, ...patch } : it) }));
  const move = (i: number, dir: -1 | 1) => setD(v => { const items = [...v.items]; const j = i + dir; if (j < 0 || j >= items.length) return v; [items[i], items[j]] = [items[j]!, items[i]!]; return { ...v, items }; });
  const save = async () => {
    if (!d.title.trim()) { toast.error("Le titre est obligatoire."); return; }
    const { error } = await supabase.from("sales_sections").update({ ...d, title: d.title.trim(), items: d.items.filter(i => i.title.trim() || i.text.trim()) }).eq("id", section.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Section enregistrée.");
    refreshCms(qc);
  };
  const remove = async () => {
    const { error } = await supabase.from("sales_sections").delete().eq("id", section.id);
    if (error) { toast.error(error.message); return; }
    refreshCms(qc);
  };
  return <div className="grid gap-3 rounded-lg border border-border bg-background p-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="grid gap-1.5"><Label>Sur-titre</Label><Input value={d.eyebrow} maxLength={80} onChange={e => setD({ ...d, eyebrow: e.target.value })} /></div>
      <div className="grid gap-1.5"><Label>Titre</Label><Input value={d.title} maxLength={160} onChange={e => setD({ ...d, title: e.target.value })} /></div>
    </div>
    <div className="grid gap-1.5"><Label>Sous-titre</Label><Textarea value={d.subtitle} maxLength={400} onChange={e => setD({ ...d, subtitle: e.target.value })} /></div>
    <div className="grid gap-2">
      <Label>Étapes / éléments</Label>
      {d.items.map((it, i) => <div key={i} className="grid gap-2 rounded-md border border-border p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <Input aria-label="Titre de l’étape" value={it.title} maxLength={120} onChange={e => setItem(i, { title: e.target.value })} />
        <Textarea aria-label="Texte de l’étape" className="min-h-9" value={it.text} maxLength={400} onChange={e => setItem(i, { text: e.target.value })} />
        <div className="flex gap-1"><Button size="sm" variant="ghost" aria-label="Monter" onClick={() => move(i, -1)}>↑</Button><Button size="sm" variant="ghost" aria-label="Descendre" onClick={() => move(i, 1)}>↓</Button><Button size="sm" variant="ghost" aria-label="Retirer" onClick={() => setD(v => ({ ...v, items: v.items.filter((_, j) => j !== i) }))}><Trash2 className="h-4 w-4" /></Button></div>
      </div>)}
      <Button size="sm" variant="outline" className="justify-self-start" onClick={() => setD(v => ({ ...v, items: [...v.items, { title: "", text: "" }] }))}><Plus className="h-4 w-4" />Ajouter une étape</Button>
    </div>
    <div className="grid gap-1.5"><Label>Consigne / note (optionnel)</Label><Textarea value={d.note} maxLength={400} onChange={e => setD({ ...d, note: e.target.value })} /></div>
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
      <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={active => setD({ ...d, active })} />Visible</label>
      <label className="flex items-center gap-2 text-sm">Ordre<Input type="number" className="h-8 w-20" value={d.sort_order} onChange={e => setD({ ...d, sort_order: Number(e.target.value) || 0 })} /></label>
      <div className="ml-auto flex gap-2">
        <DeleteButton label="Supprimer cette section ?" onConfirm={remove} />
        <Button size="sm" variant="ghost" disabled={!dirty} onClick={() => setD(init())}>Annuler</Button>
        <Button size="sm" disabled={!dirty} onClick={save}>Enregistrer</Button>
      </div>
    </div>
  </div>;
}

/* ---------- Sizes ---------- */
type Size = Tables<"frame_sizes">;

function SizesEditor() {
  const { data = [] } = useQuery(adminSizesQuery);
  const qc = useQueryClient();
  const add = async () => {
    const { error } = await supabase.from("frame_sizes").insert({ label: "Nouvelle taille", width: 30, height: 30, unit: "cm", surcharge_cents: 0, sort_order: (data.at(-1)?.sort_order ?? 0) + 1, active: false });
    if (error) { toast.error(error.message); return; }
    refreshCms(qc);
  };
  return <section className="mt-4">
    <div className="flex items-center justify-between gap-4"><p className="text-sm text-muted-foreground">Prix final facturé = prix du modèle + supplément de la taille.</p><Button size="sm" variant="outline" onClick={add}><Plus className="h-4 w-4" />Ajouter</Button></div>
    <div className="mt-4 grid gap-3">{data.map(z => <SizeRow key={z.id} size={z} />)}</div>
  </section>;
}

function SizeRow({ size }: { size: Size }) {
  const init = () => ({ label: size.label, width: String(size.width), height: String(size.height), unit: size.unit, surcharge: (size.surcharge_cents / 100).toFixed(2).replace(".00", ""), sort_order: String(size.sort_order), active: size.active });
  const [d, setD] = useState(init);
  const qc = useQueryClient();
  useEffect(() => setD(init()), [size]);
  const dirty = JSON.stringify(d) !== JSON.stringify(init());
  const save = async () => {
    const width = Number(d.width.replace(",", ".")), height = Number(d.height.replace(",", ".")), surcharge = Number(d.surcharge.replace(",", "."));
    if (!d.label.trim()) { toast.error("Le nom est obligatoire."); return; }
    if (!(width > 0 && width <= 1000 && height > 0 && height <= 1000)) { toast.error("Dimensions invalides."); return; }
    if (!Number.isFinite(surcharge) || surcharge < 0 || surcharge > 10000) { toast.error("Supplément invalide (0 à 10 000 €)."); return; }
    const { error } = await supabase.from("frame_sizes").update({ label: d.label.trim(), width, height, unit: d.unit, surcharge_cents: Math.round(surcharge * 100), sort_order: Number.parseInt(d.sort_order, 10) || 0, active: d.active }).eq("id", size.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Taille enregistrée — la boutique est à jour.");
    refreshCms(qc);
  };
  const remove = async () => {
    const { error } = await supabase.from("frame_sizes").delete().eq("id", size.id);
    if (error) { toast.error(error.message); return; }
    refreshCms(qc);
  };
  return <div className="grid gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-6">
    <div className="grid gap-1.5 sm:col-span-2"><Label>Nom affiché</Label><Input value={d.label} maxLength={60} onChange={e => setD({ ...d, label: e.target.value })} /></div>
    <div className="grid gap-1.5"><Label>Largeur</Label><Input inputMode="decimal" value={d.width} onChange={e => setD({ ...d, width: e.target.value })} /></div>
    <div className="grid gap-1.5"><Label>Hauteur</Label><Input inputMode="decimal" value={d.height} onChange={e => setD({ ...d, height: e.target.value })} /></div>
    <div className="grid gap-1.5"><Label>Unité</Label><select className="h-9 rounded-md border border-input bg-background px-3 text-sm" value={d.unit} onChange={e => setD({ ...d, unit: e.target.value })}><option value="cm">cm</option><option value="mm">mm</option><option value="in">pouces</option></select></div>
    <div className="grid gap-1.5"><Label>Supplément (€)</Label><Input inputMode="decimal" value={d.surcharge} onChange={e => setD({ ...d, surcharge: e.target.value })} /></div>
    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3 sm:col-span-6">
      <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={active => setD({ ...d, active })} />Disponible</label>
      <label className="flex items-center gap-2 text-sm">Ordre<Input type="number" className="h-8 w-20" value={d.sort_order} onChange={e => setD({ ...d, sort_order: e.target.value })} /></label>
      <span className="text-xs text-muted-foreground">Actuel : +{formatPriceCents(size.surcharge_cents)}</span>
      <div className="ml-auto flex gap-2">
        <DeleteButton label="Supprimer cette taille ?" onConfirm={remove} />
        <Button size="sm" variant="ghost" disabled={!dirty} onClick={() => setD(init())}>Annuler</Button>
        <Button size="sm" disabled={!dirty} onClick={save}>Enregistrer</Button>
      </div>
    </div>
  </div>;
}
