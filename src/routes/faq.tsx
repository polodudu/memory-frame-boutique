import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [
    { title: "Questions fréquentes — HEMORIA" },
    { name: "description", content: "Les réponses à vos questions sur les cadres et les souvenirs HEMORIA." },
    { property: "og:title", content: "Questions fréquentes — HEMORIA" },
    { property: "og:description", content: "Retrouvez les réponses aux questions sur votre HEMORIA." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: FaqPage,
});