import { createFileRoute, Link } from "@tanstack/react-router";
import { CartLink } from "@/components/cart-link";
import { useSuspenseQuery } from "@tanstack/react-query";
import { storefrontQuery, text } from "@/lib/storefront";
import { FrameComposer } from "@/components/frame-composer";
import { SalesSections } from "@/components/sales-sections";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Memory Frame Boutique — Votre cadre personnalisé" },
    { name: "description", content: "Personnalisez votre Memory Frame : quatre finitions, votre photo et un aperçu dans un intérieur chaleureux. Livraison en 3-5 jours ouvrés." },
    { property: "og:title", content: "Memory Frame Boutique — Votre cadre personnalisé" },
    { property: "og:description", content: "Votre photo, un cadre élégant et toute votre histoire. Personnalisez votre Memory Frame avec un aperçu réaliste." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  validateSearch: (search: Record<string, unknown>): { edit?: string } => (typeof search["edit"] === "string" && search["edit"] ? { edit: search["edit"] } : {}),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  errorComponent: () => <main className="purchase-page site-container py-16 text-sm">La boutique est momentanément indisponible. Merci de réessayer dans un instant.</main>,
  notFoundComponent: () => <main className="purchase-page site-container py-16 text-sm">Page introuvable.</main>,
  component: PurchasePage,
});

function PurchasePage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  const { edit } = Route.useSearch();
  const demo = data.media["demo_photo"]?.url ?? demoPhoto;
  return <main className="purchase-page">
    <header className="purchase-header site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <a href="/" className="brand-mark min-w-0">Memory Frame<span className="purchase-brand-dot">.</span></a>
      <div className="flex items-center gap-4"><span className="purchase-header-tagline text-xs text-muted-foreground">{text(data.content, "header_tagline")}</span><CartLink /></div>
    </header>
    <FrameComposer key={edit ?? "new"} defaultPhoto={demo} data={data} editLineId={edit} />
    <SalesSections data={data} />
    <footer className="site-container purchase-footer grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs text-muted-foreground">
      <span>© 2026 Memory Frame</span><span>{text(data.content, "footer_tagline")}</span>
    </footer>
  </main>;
}

