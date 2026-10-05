import { queryOptions } from "@tanstack/react-query";
import type { FrameFinish } from "@/config/store";
import { getStorefront } from "@/lib/storefront.functions";

export type StoreModel = { id: string; name: string; priceCents: number; currency: string; visual: FrameFinish; imageUrl: string | null };
export type StoreFaq = { id: string; question: string; answer: string };
export type StoreMedia = { url: string | null; alt: string };
export type Storefront = {
  models: StoreModel[];
  content: Record<string, string>;
  faq: StoreFaq[];
  media: Record<string, StoreMedia>;
};

/** Fallback copy only used if a CMS key is missing; mirrors the seeded CMS values. */
export const CONTENT_DEFAULTS: Record<string, string> = {
  header_tagline: "Une photo. Toute une histoire.",
  delivery_badge: "Livraison en 3-5 jours ouvrés",
  experience_button: "Voir l’expérience",
  model_label: "Modèle du cadre",
  photo_label: "Votre photo",
  selection_eyebrow: "Votre sélection",
  product_name: "Memory Frame",
  reassurance_delivery: "3-5 jours ouvrés",
  reassurance_privacy: "Photo privée",
  price_note: "Personnalisation incluse",
  add_to_cart: "Ajouter au panier",
  availability: "Commandes prochainement disponibles.",
  footer_tagline: "Vos souvenirs, autrement.",
};

export const text = (content: Record<string, string>, key: string) => content[key]?.trim() || CONTENT_DEFAULTS[key] || "";

export function formatPriceCents(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

export const storefrontQuery = queryOptions({
  queryKey: ["storefront"],
  queryFn: () => getStorefront(),
  staleTime: 30_000,
});
