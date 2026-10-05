import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { storefrontQuery, text } from "@/lib/storefront";
import { FrameComposer } from "@/components/frame-composer";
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
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  errorComponent: ({ error }) => <main className="purchase-page site-container py-16 text-sm">La boutique est momentanément indisponible. {error instanceof Error ? error.message : ""}</main>,
  notFoundComponent: () => <main className="purchase-page site-container py-16 text-sm">Page introuvable.</main>,
  component: PurchasePage,
});

function PurchasePage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  const demo = data.media["demo_photo"]?.url ?? demoPhoto;
  return <main className="purchase-page">
    <header className="purchase-header site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <a href="/" className="brand-mark min-w-0">Memory Frame<span className="purchase-brand-dot">.</span></a>
      <span className="text-xs text-muted-foreground">{text(data.content, "header_tagline")}</span>
    </header>
    <FrameComposer defaultPhoto={demo} data={data} />
    <footer className="site-container purchase-footer grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-xs text-muted-foreground">
      <span>© 2026 Memory Frame</span><span>{text(data.content, "footer_tagline")}</span>
    </footer>
  </main>;
}
