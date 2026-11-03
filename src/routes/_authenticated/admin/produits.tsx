import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminModelsQuery, refreshCms, VISUALS } from "@/features/admin/data";
import { formatPriceCents } from "@/lib/storefront";
import { parseReferencePrice } from "@/lib/reference-price";

export const Route = createFileRoute("/_authenticated/admin/produits")({ head: () => ({ meta: [
    { title: "Produits et modèles — HEMORIA" },
    { name: "description", content: "Gestion des modèles et prix de la boutique HEMORIA." },
    { property: "og:title", content: "Produits et modèles — HEMORIA" },
    { property: "og:description", content: "Gestion des modèles et prix de la boutique HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: ProductsPage });

type Model = Tables<"frame_models">;
type Draft = { id?: string; name: string; price: string; referencePrice: string; visual: string; active: boolean; sort_order: string };
const toDraft = (m?: Model): Draft => m ? { id: m.id, name: m.name, price: (m.price_cents / 100).toFixed(2).replace(".00", ""), referencePrice: m.reference_price_cents == null ? "" : (m.reference_price_cents / 100).toFixed(2).replace(".00", ""), visual: m.visual, active: m.active, sort_order: String(m.sort_order) } : { name: "", price: "89", referencePrice: "", visual: "oak", active: true, sort_order: "10" };

function ProductsPage() {
  const { data = [], isLoading } = useQuery(adminModelsQuery);
  const [editing, setEditing] = useState<Draft>();
  const qc = useQueryClient();

  const toggle = async (m: Model) => {
    const { error } = await supabase.from("frame_models").update({ active: !m.active }).eq("id", m.id);
    if (error) { toast.error(error.message); return; }
    toast.success(`${m.name} ${m.active ? "désactivé" : "activé"}.`);
    refreshCms(qc);
  };

  return <div className="max-w-5xl">
    <div className="flex items-center justify-between gap-4"><h1 className="text-2xl font-semibold">Produits / Modèles</h1><Button onClick={() => setEditing(toDraft())}><Plus className="h-4 w-4" />Nouveau modèle</Button></div>
    <p className="mt-1 text-sm text-muted-foreground">Le prix saisi ici est celui affiché dans la boutique et celui qui sera facturé au paiement.</p>
    {editing && <ModelForm key={editing.id ?? "new"} draft={editing} onDone={() => setEditing(undefined)} />}
    <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-background">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs text-muted-foreground"><tr><th className="px-4 py-2">Ordre</th><th className="px-4 py-2">Nom</th><th className="px-4 py-2">Visuel</th><th className="px-4 py-2">Prix</th><th className="px-4 py-2">Actif</th><th /></tr></thead>
        <tbody className="divide-y divide-border">
          {isLoading && <tr><td colSpan={6} className="px-4 py-4 text-muted-foreground">Chargement…</td></tr>}
          {data.map(m => <tr key={m.id}>
            <td className="px-4 py-2 tabular-nums">{m.sort_order}</td>
            <td className="px-4 py-2 font-medium">{m.name}</td>
            <td className="px-4 py-2 text-muted-foreground">{VISUALS.find(v => v.value === m.visual)?.label}</td>
            <td className="px-4 py-2 tabular-nums">{m.reference_price_cents != null && <s className="mr-2 text-muted-foreground">{formatPriceCents(m.reference_price_cents, m.currency)}</s>}{formatPriceCents(m.price_cents, m.currency)}</td>
            <td className="px-4 py-2"><Switch checked={m.active} onCheckedChange={() => toggle(m)} aria-label={`Activer ${m.name}`} /></td>
            <td className="px-4 py-2 text-right"><Button size="sm" variant="outline" onClick={() => setEditing(toDraft(m))}>Modifier</Button></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </div>;
}

function ModelForm({ draft, onDone }: { draft: Draft; onDone: () => void }) {
  const [d, setD] = useState(draft);
  const [saving, setSaving] = useState(false);
  const qc = useQueryClient();
  const set = (patch: Partial<Draft>) => setD(prev => ({ ...prev, ...patch }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const price = Number(d.price.replace(",", "."));
    if (!d.name.trim()) { toast.error("Le nom est obligatoire."); return; }
    if (!Number.isFinite(price) || price < 1 || price > 10000) { toast.error("Prix invalide (entre 1 € et 10 000 €)."); return; }
    let referencePrice: number | null;
    try { referencePrice = parseReferencePrice(d.referencePrice, Math.round(price * 100)); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Prix de référence invalide."); return; }
    const row = { name: d.name.trim(), price_cents: Math.round(price * 100), reference_price_cents: referencePrice, visual: d.visual, active: d.active, sort_order: Number.parseInt(d.sort_order, 10) || 0 };
    setSaving(true);
    const { error } = d.id ? await supabase.from("frame_models").update(row).eq("id", d.id) : await supabase.from("frame_models").insert(row);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Modèle enregistré — la boutique est à jour.");
    await refreshCms(qc);
    onDone();
  };

  return <form onSubmit={save} className="mt-6 grid gap-4 rounded-lg border border-border bg-background p-4 sm:grid-cols-2">
    <h2 className="text-sm font-medium sm:col-span-2">{d.id ? "Modifier le modèle" : "Nouveau modèle"}</h2>
    <div className="grid gap-1.5"><Label htmlFor="m-name">Nom</Label><Input id="m-name" value={d.name} maxLength={80} onChange={e => set({ name: e.target.value })} /></div>
    <div className="grid gap-1.5"><Label htmlFor="m-price">Prix (€ TTC)</Label><Input id="m-price" inputMode="decimal" value={d.price} onChange={e => set({ price: e.target.value })} /></div>
    <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="m-reference-price">Prix de référence / Prix barré (€ TTC) — facultatif</Label><Input id="m-reference-price" inputMode="decimal" value={d.referencePrice} onChange={e => set({ referencePrice: e.target.value })} aria-describedby="m-reference-note" /><p id="m-reference-note" className="text-xs text-muted-foreground">Laissez vide pour retirer l’offre. En cas d’annonce de réduction, renseignez le prix le plus bas pratiqué pendant les 30 jours précédents, conformément à la réglementation applicable. Le prix de vente reste le montant facturé.</p></div>
    <div className="grid gap-1.5"><Label htmlFor="m-visual">Visuel du cadre dans l’aperçu</Label>
      <select id="m-visual" className="h-9 rounded-md border border-input bg-background px-3 text-sm" value={d.visual} onChange={e => set({ visual: e.target.value })}>{VISUALS.map(v => <option key={v.value} value={v.value}>{v.label}</option>)}</select>
    </div>
    <div className="grid gap-1.5"><Label htmlFor="m-order">Ordre d’affichage</Label><Input id="m-order" type="number" value={d.sort_order} onChange={e => set({ sort_order: e.target.value })} /></div>
    <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={active => set({ active })} />Visible dans la boutique</label>
    <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="ghost" onClick={onDone}>Annuler</Button><Button type="submit" disabled={saving}>Enregistrer</Button></div>
  </form>;
}
