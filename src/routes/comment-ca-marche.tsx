import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/components/information-page";
import { storefrontQuery } from "@/lib/storefront";

export const Route = createFileRoute("/comment-ca-marche")({
  head: () => ({ meta: [
    { title: "Comment ça marche ? — HEMORIA" },
    { name: "description", content: "Découvrez les étapes de création et de personnalisation de votre cadre HEMORIA." },
    { property: "og:title", content: "Comment ça marche ? — HEMORIA" },
    { property: "og:description", content: "La création de votre souvenir HEMORIA, étape par étape." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: HowItWorksPage,
});