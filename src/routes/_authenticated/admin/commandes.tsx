import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Copy, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { adminOrdersQuery, ORDER_STATUSES } from "@/features/admin/data";
import { retryProvisioning } from "@/lib/provisioning.functions";
import { formatPriceCents } from "@/lib/storefront";
import { OrderPhotoDownload } from "@/features/admin/order-photo-download";

export const Route = createFileRoute("/_authenticated/admin/commandes")({ head: () => ({ meta: [
    { title: "Commandes — HEMORIA" },
    { name: "description", content: "Suivi des commandes et personnalisations HEMORIA." },
    { property: "og:title", content: "Commandes — HEMORIA" },
    { property: "og:description", content: "Suivi des commandes et personnalisations HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: OrdersPage });

type Status = Database["public"]["Enums"]["order_status"];

const MEMORY_STATUSES: Record<string, string> = {
  a_provisionner: "À provisionner",
  provisionne: "Provisionné",
  echec: "Échec — à réessayer",
};

const PERSONALIZATION_STATUSES: Record<string, string> = {
  a_personnaliser: "À personnaliser",
  en_cours: "En cours",
  personnalise: "Personnalisé",
  a_produire: "À produire",
};

function OrdersPage() {
  const { data = [], isLoading } = useQuery(adminOrdersQuery);
  const qc = useQueryClient();
  const retry = useServerFn(retryProvisioning);

  const setStatus = async (id: string, status: Status) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Statut mis à jour.");
    qc.invalidateQueries({ queryKey: ["admin", "orders"] });
  };

  const copyNfcUrl = async (url: string) => {
    try { await navigator.clipboard.writeText(url); toast.success("URL NFC copiée."); }
    catch { toast.error("Copie impossible."); }
  };

  const retryMemory = async (id: string) => {
    try {
      const res = await retry({ data: { orderId: id } });
      if (res.ok) toast.success("Souvenir provisionné dans Memory Frame Connect.");
      else toast.error("Provisionnement impossible pour le moment — nouvelle tentative possible plus tard.");
    } catch { toast.error("Provisionnement impossible pour le moment."); }
    qc.invalidateQueries({ queryKey: ["admin", "orders"] });
  };

  return <div className="max-w-7xl">
    <h1 className="text-2xl font-semibold">Commandes</h1>
    <p className="mt-1 text-sm text-muted-foreground">Chaque ligne est un cadre indépendant, avec sa mémoire Memory Frame Connect associée après paiement.</p>
    <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-background">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs text-muted-foreground"><tr>{["N°", "Date", "Client", "Modèle", "Prix payé", "Statut", "Souvenir (Memory Frame Connect)", "Personnalisation"].map(h => <th key={h} className="px-4 py-2">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {isLoading && <tr><td colSpan={8} className="px-4 py-4 text-muted-foreground">Chargement…</td></tr>}
          {!isLoading && !data.length && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">Aucune commande pour le moment.</td></tr>}
          {data.map(o => <tr key={o.id} className="align-top">
            <td className="px-4 py-2 font-medium">{o.order_number}</td>
            <td className="px-4 py-2">{new Date(o.created_at).toLocaleDateString("fr-FR")}</td>
            <td className="px-4 py-2">{o.customer_name ?? "—"}<br /><span className="text-xs text-muted-foreground">{o.customer_email ?? ""}</span></td>
            <td className="px-4 py-2">{o.model_name}{o.size_label ? <><br /><span className="text-xs text-muted-foreground">{o.size_label}</span></> : null}{o.photo_path ? <><br /><span className="text-xs text-muted-foreground">Photo reçue</span><br /><OrderPhotoDownload order={o} /></> : null}</td>
            <td className="px-4 py-2 tabular-nums">{formatPriceCents(o.amount_cents, o.currency)}</td>
            <td className="px-4 py-2"><select aria-label="Statut" className="h-8 rounded-md border border-input bg-background px-2 text-sm" value={o.status} onChange={e => setStatus(o.id, e.target.value as Status)}>{ORDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></td>
            <td className="px-4 py-2">
              {o.memory_id ? <div className="space-y-1">
                <p className="text-xs text-muted-foreground">ID : <span className="font-mono">{o.memory_id.slice(0, 8)}…</span></p>
                {o.memory_public_url && <button type="button" onClick={() => copyNfcUrl(o.memory_public_url!)} className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline underline-offset-2"><Copy className="h-3 w-3" />Copier l’URL NFC</button>}
                {o.memory_personalization_url && <p><a href={o.memory_personalization_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground underline underline-offset-2">Lien de personnalisation</a></p>}
              </div> : <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{MEMORY_STATUSES[o.memory_status] ?? o.memory_status}</span>
                {o.status === "paid" && <button type="button" aria-label="Réessayer le provisionnement" onClick={() => retryMemory(o.id)} className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-input text-muted-foreground hover:text-foreground"><RefreshCw className="h-3.5 w-3.5" /></button>}
              </div>}
            </td>
            <td className="px-4 py-2 text-xs text-muted-foreground">{PERSONALIZATION_STATUSES[o.personalization_status] ?? o.personalization_status}</td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="mt-4 text-xs text-muted-foreground">Parcours : En attente → Payée → Personnalisation → En production → Expédiée → Livrée / Annulée.</p>
  </div>;
}
