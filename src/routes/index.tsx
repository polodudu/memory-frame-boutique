import { BrandLogo } from "@/components/brand-logo";
import { AnnouncementBar } from "@/components/announcement-bar";
import { ShopMenu } from "@/components/shop-menu";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CartLink } from "@/components/cart-link";
import { useSuspenseQuery } from "@tanstack/react-query";
import { storefrontQuery, text } from "@/lib/storefront";
import { FrameComposer } from "@/components/frame-composer";
import { SalesSections } from "@/components/sales-sections";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "HEMORIA — Votre souvenir au bout des doigts" },
    { name: "description", content: "Personnalisez votre HEMORIA : quatre finitions, votre photo et un aperçu dans un intérieur chaleureux. Livraison en 3-5 jours ouvrés." },
    { property: "og:title", content: "HEMORIA — Votre souvenir au bout des doigts" },
    { property: "og:description", content: "Votre photo, un cadre élégant et toute votre histoire. Personnalisez votre HEMORIA avec un aperçu réaliste." },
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
    <AnnouncementBar message={data.content["announcement_text"]} />
    <header className="purchase-header site-container">
      <div className="purchase-header-side"><ShopMenu /></div>
      <BrandLogo />
      <div className="purchase-header-side purchase-header-end"><CartLink /></div>
    </header>
    <FrameComposer key={edit ?? "new"} defaultPhoto={demo} data={data} editLineId={edit} />
    <SalesSections data={data} />
    <footer className="site-container purchase-footer grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs text-muted-foreground">
      <span>© 2026 HEMORIA</span><span>{text(data.content, "footer_tagline")}</span>
    </footer>
  </main>;
}

