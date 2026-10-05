import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { adminOrdersQuery, ORDER_STATUSES } from "@/features/admin/data";
import { formatPriceCents } from "@/lib/storefront";

export const Route = createFileRoute("/_authenticated/admin/commandes")({ component: OrdersPage });

type Status = Database["public"]["Enums"]["order_status"];

function OrdersPage() {
  const { data = [], isLoading } = useQuery(adminOrdersQuery);
  const qc = useQueryClient();
  const setStatus = async (id: string, status: Status) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Statut mis à jour.");
    qc.invalidateQueries({ queryKey: ["admin", "orders"] });
  };
  return <div className="max-w-6xl">
    <h1 className="text-2xl font-semibold">Commandes</h1>
    <p className="mt-1 text-sm text-muted-foreground">Les commandes apparaîtront ici automatiquement une fois le paiement en ligne connecté.</p>
    <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-background">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs text-muted-foreground"><tr>{["N°", "Date", "Client", "E-mail", "Modèle", "Prix payé", "Photo", "Statut"].map(h => <th key={h} className="px-4 py-2">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {isLoading && <tr><td colSpan={8} className="px-4 py-4 text-muted-foreground">Chargement…</td></tr>}
          {!isLoading && !data.length && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">Aucune commande pour le moment.</td></tr>}
          {data.map(o => <tr key={o.id}>
            <td className="px-4 py-2 font-medium">{o.order_number}</td>
            <td className="px-4 py-2">{new Date(o.created_at).toLocaleDateString("fr-FR")}</td>
            <td className="px-4 py-2">{o.customer_name ?? "—"}</td>
            <td className="px-4 py-2">{o.customer_email ?? "—"}</td>
            <td className="px-4 py-2">{o.model_name}</td>
            <td className="px-4 py-2 tabular-nums">{formatPriceCents(o.amount_cents, o.currency)}</td>
            <td className="px-4 py-2">{o.photo_path ? "Reçue" : "—"}</td>
            <td className="px-4 py-2"><select aria-label="Statut" className="h-8 rounded-md border border-input bg-background px-2 text-sm" value={o.status} onChange={e => setStatus(o.id, e.target.value as Status)}>{ORDER_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="mt-4 text-xs text-muted-foreground">Parcours : En attente → Payée → Personnalisation → En production → Expédiée → Livrée / Annulée.</p>
  </div>;
}
