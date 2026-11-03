import { queryOptions } from "@tanstack/react-query";
import type { FrameFinish } from "@/config/store";
import { getStorefront } from "@/lib/storefront.functions";

export type StoreModel = { id: string; name: string; priceCents: number; referencePriceCents?: number | null; currency: string; visual: FrameFinish; imageUrl: string | null };
export type StoreSize = { id: string; label: string; width: number; height: number; unit: string; surchargeCents: number };
export type StoreSectionItem = { title: string; text: string };
export type StoreSection = { id: string; eyebrow: string; title: string; subtitle: string; items: StoreSectionItem[]; note: string };
export type StoreFaq = { id: string; question: string; answer: string };
export type StoreMedia = { url: string | null; alt: string };
export type Storefront = {
  models: StoreModel[];
  sizes: StoreSize[];
  sections: StoreSection[];
  content: Record<string, string>;
  faq: StoreFaq[];
  media: Record<string, StoreMedia>;
};

/** Fallback copy only used if a CMS key is missing; mirrors the seeded CMS values. */
export const CONTENT_DEFAULTS: Record<string, string> = {
  header_tagline: "Votre souvenir au bout des doigts",
  delivery_badge: "Livraison en 3-5 jours ouvrés",
  experience_button: "Voir l’expérience",
  model_label: "Modèle du cadre",
  photo_label: "Votre photo",
  selection_eyebrow: "Votre sélection",
  product_name: "HEMORIA",
  reassurance_delivery: "3-5 jours ouvrés",
  reassurance_privacy: "Photo privée",
  price_note: "Personnalisation incluse",
  add_to_cart: "Ajouter au panier",
  availability: "Commandes prochainement disponibles.",
  footer_tagline: "Votre souvenir au bout des doigts",
  size_label: "Taille du cadre",
  faq_title: "Questions fréquentes",
  faq_eyebrow: "Vos questions",
};

/** Single display pricing rule, mirrored server-side by getCheckoutPrice: model + size surcharge. */
export const linePriceCents = (model: StoreModel, size?: StoreSize) => model.priceCents + (size?.surchargeCents ?? 0);
/** A line is purchasable when its model exists and, if sizes are offered, its size exists. */
export const sizeFor = (sizes: StoreSize[], id: string | null | undefined) => sizes.find(s => s.id === id);
export const sizeOk = (sizes: StoreSize[], id: string | null | undefined) => !sizes.length || !!sizeFor(sizes, id);

export const text = (content: Record<string, string>, key: string) => content[key]?.trim() || CONTENT_DEFAULTS[key] || "";

export function formatPriceCents(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

export const storefrontQuery = queryOptions({
  queryKey: ["storefront"],
  queryFn: () => getStorefront(),
  staleTime: 30_000,
});
