import { createFileRoute } from "@tanstack/react-router";
import { StoreInformation } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/politique-de-confidentialite")({
  head: () => ({ meta: [
    { title: "Politique de confidentialité — HEMORIA" }, { name: "description", content: "Page de la politique de confidentialité HEMORIA." },
    { property: "og:title", content: "Politique de confidentialité — HEMORIA" }, { property: "og:description", content: "Confidentialité de la boutique HEMORIA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: () => <StoreInformation page="privacy" />,
});