import { createFileRoute, Link, Outlet, useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, FileText, Image, LayoutDashboard, LayoutTemplate, LogOut, Package, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [
    { title: "Administration — Memory Frame" },
    { name: "description", content: "Gestion des modèles, contenus, médias et commandes de la boutique Memory Frame." },
    { property: "og:title", content: "Administration — Memory Frame" },
    { property: "og:description", content: "Espace d’administration de la boutique Memory Frame." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  beforeLoad: async ({ context }) => {
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (isAdmin) return { isAdmin: true, adminExists: true };
    const { data: adminExists } = await supabase.rpc("admin_exists");
    return { isAdmin: false, adminExists: !!adminExists };
  },
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { to: "/admin/produits", label: "Produits / Modèles", icon: Package },
  { to: "/admin/page-de-vente", label: "Page de vente", icon: LayoutTemplate },
  { to: "/admin/contenu", label: "Contenu du site", icon: FileText },
  { to: "/admin/medias", label: "Médias", icon: Image },
  { to: "/admin/commandes", label: "Commandes", icon: ShoppingCart },
] as const;

function AdminLayout() {
  const { isAdmin, adminExists, user } = Route.useRouteContext();
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [claiming, setClaiming] = useState(false);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (!isAdmin) {
    const claim = async () => {
      setClaiming(true);
      const { data, error } = await supabase.rpc("claim_first_admin");
      setClaiming(false);
      if (error || !data) { toast.error("Impossible d’activer l’accès administrateur."); return; }
      toast.success("Vous êtes désormais administrateur.");
      router.invalidate();
    };
    return <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-lg border border-border bg-card p-6 text-center">
        <h1 className="font-serif text-2xl">Accès réservé</h1>
        <p className="mt-2 text-sm text-muted-foreground">Le compte {user.email} n’a pas les droits d’administration.</p>
        {!adminExists && <><p className="mt-4 text-sm">Aucun administrateur n’existe encore. En tant que propriétaire, vous pouvez activer ce compte comme premier administrateur.</p><Button className="mt-4" disabled={claiming} onClick={claim}>Devenir administrateur</Button></>}
        <Button variant="ghost" className="mt-4 w-full" onClick={signOut}><LogOut className="h-4 w-4" />Se déconnecter</Button>
      </div>
    </main>;
  }

  return <div className="admin-shell grid min-h-screen bg-muted/40 md:grid-cols-[230px_minmax(0,1fr)]">
    <aside className="border-b border-border bg-background p-4 md:border-b-0 md:border-r">
      <p className="px-2 font-serif text-lg">Memory Frame</p>
      <p className="px-2 text-xs text-muted-foreground">Administration</p>
      <nav className="mt-6 grid gap-1">
        {NAV.map(item => <Link key={item.to} to={item.to} activeOptions={{ exact: "exact" in item }} className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "bg-muted text-foreground font-medium" }}><item.icon className="h-4 w-4" />{item.label}</Link>)}
      </nav>
      <div className="mt-6 grid gap-1 border-t border-border pt-4">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-muted"><ExternalLink className="h-4 w-4" />Voir la boutique</a>
        <button type="button" onClick={signOut} className="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-muted-foreground hover:bg-muted"><LogOut className="h-4 w-4" />Se déconnecter</button>
        <p className="truncate px-2 pt-2 text-xs text-muted-foreground">{user.email}</p>
      </div>
    </aside>
    <main className="min-w-0 p-4 md:p-8"><Outlet /></main>
  </div>;
}
