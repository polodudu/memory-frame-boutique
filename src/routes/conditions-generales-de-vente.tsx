import { createFileRoute } from "@tanstack/react-router";
import { StoreInformation } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/conditions-generales-de-vente")({
  head: () => ({ meta: [
    { title: "Conditions générales de vente — HEMORIA" }, { name: "description", content: "Page des conditions générales de vente de la boutique HEMORIA." },
    { property: "og:title", content: "Conditions générales de vente — HEMORIA" }, { property: "og:description", content: "Conditions de vente HEMORIA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: () => <StoreInformation page="terms" />,
});