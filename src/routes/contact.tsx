import { createFileRoute } from "@tanstack/react-router";
import { StoreInformation } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Nous contacter — HEMORIA" }, { name: "description", content: "Informations de contact de la boutique HEMORIA." },
    { property: "og:title", content: "Nous contacter — HEMORIA" }, { property: "og:description", content: "Contact de la boutique HEMORIA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: () => <StoreInformation page="contact" />,
});