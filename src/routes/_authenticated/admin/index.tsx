import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Image, Package, ShoppingCart } from "lucide-react";
import { adminModelsQuery, adminOrdersQuery } from "@/features/admin/data";
import { formatPriceCents } from "@/lib/storefront";

export const Route = createFileRoute("/_authenticated/admin/")({ head: () => ({ meta: [
    { title: "Tableau de bord — HEMORIA" },
    { name: "description", content: "Vue d’ensemble des produits et commandes HEMORIA." },
    { property: "og:title", content: "Tableau de bord — HEMORIA" },
    { property: "og:description", content: "Vue d’ensemble des produits et commandes HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: Dashboard });

function Dashboard() {
  const models = useQuery(adminModelsQuery);
  const orders = useQuery(adminOrdersQuery);
  const active = (models.data ?? []).filter(m => m.active);
  return <div className="max-w-5xl">
    <h1 className="text-2xl font-semibold">Tableau de bord</h1>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      <Stat label="Modèles actifs" value={models.isLoading ? "…" : String(active.length)} />
      <Stat label="Modèles au total" value={models.isLoading ? "…" : String(models.data?.length ?? 0)} />
      <Stat label="Commandes" value={orders.isLoading ? "…" : String(orders.data?.length ?? 0)} />
    </div>
    <section className="mt-8 rounded-lg border border-border bg-background">
      <h2 className="border-b border-border px-4 py-3 text-sm font-medium">Prix par modèle</h2>
      <ul className="divide-y divide-border">{(models.data ?? []).map(m => <li key={m.id} className="flex items-center justify-between px-4 py-2.5 text-sm"><span>{m.name}{!m.active && <span className="ml-2 text-xs text-muted-foreground">(désactivé)</span>}</span><span className="tabular-nums">{formatPriceCents(m.price_cents, m.currency)}</span></li>)}</ul>
    </section>
    <div className="mt-8 grid gap-3 sm:grid-cols-4">
      {([["/admin/produits", "Produits", Package], ["/admin/contenu", "Contenu", FileText], ["/admin/medias", "Médias", Image], ["/admin/commandes", "Commandes", ShoppingCart]] as const).map(([to, label, Icon]) => <Link key={to} to={to} className="flex items-center gap-2 rounded-lg border border-border bg-background p-4 text-sm hover:bg-muted"><Icon className="h-4 w-4" />{label}</Link>)}
    </div>
  </div>;
}

const Stat = ({ label, value }: { label: string; value: string }) => <div className="rounded-lg border border-border bg-background p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p></div>;
