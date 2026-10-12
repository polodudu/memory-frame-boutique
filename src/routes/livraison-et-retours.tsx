import { createFileRoute } from "@tanstack/react-router";
import { StoreInformation } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/livraison-et-retours")({
  head: () => ({ meta: [
    { title: "Livraison et retours — HEMORIA" }, { name: "description", content: "Informations disponibles sur la livraison et les retours HEMORIA." },
    { property: "og:title", content: "Livraison et retours — HEMORIA" }, { property: "og:description", content: "Livraison de votre cadre HEMORIA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: () => <StoreInformation page="delivery" />,
});