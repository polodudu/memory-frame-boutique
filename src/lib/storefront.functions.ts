import { createServerFn } from "@tanstack/react-start";
import type { FrameFinish } from "@/config/store";
import type { Storefront } from "@/lib/storefront";

/** Public read of the CMS data the shop needs. No admin capability is exposed. */
export const getStorefront = createServerFn({ method: "GET" }).handler(async (): Promise<Storefront> => {
  const { createPublicClient, signMediaPaths } = await import("@/lib/storefront.server");
  const db = createPublicClient();
  const [models, content, faq, media, sizes, sections] = await Promise.all([
    db.from("frame_models").select("id, name, price_cents, reference_price_cents, currency, visual, image_path").eq("active", true).order("sort_order").order("name"),
    db.from("site_content").select("key, value"),
    db.from("faq_items").select("id, question, answer").eq("active", true).order("sort_order"),
    db.from("media_assets").select("key, storage_path, alt"),
    db.from("frame_sizes").select("id, label, width, height, unit, surcharge_cents").eq("active", true).order("sort_order"),
    db.from("sales_sections").select("id, eyebrow, title, subtitle, items, note").eq("active", true).order("sort_order"),
  ]);
  const error = models.error ?? content.error ?? faq.error ?? media.error ?? sizes.error ?? sections.error;
  if (error) throw new Error(error.message);

  const paths = [...(models.data ?? []).map(m => m.image_path), ...(media.data ?? []).map(m => m.storage_path)].filter((p): p is string => !!p);
  const signed = await signMediaPaths(paths);

  return {
    models: (models.data ?? []).map(m => ({ id: m.id, name: m.name, priceCents: m.price_cents, referencePriceCents: m.reference_price_cents, currency: m.currency, visual: m.visual as FrameFinish, imageUrl: m.image_path ? signed[m.image_path] ?? null : null })),
    sizes: (sizes.data ?? []).map(z => ({ id: z.id, label: z.label, width: Number(z.width), height: Number(z.height), unit: z.unit, surchargeCents: z.surcharge_cents })),
    sections: (sections.data ?? []).map(x => ({ id: x.id, eyebrow: x.eyebrow, title: x.title, subtitle: x.subtitle, note: x.note,
      items: (Array.isArray(x.items) ? x.items : []).flatMap(i => i && typeof i === "object" && !Array.isArray(i) ? [{ title: String((i as Record<string, unknown>)["title"] ?? ""), text: String((i as Record<string, unknown>)["text"] ?? "") }] : []) })),
    content: Object.fromEntries((content.data ?? []).map(row => [row.key, row.value])),
    faq: faq.data ?? [],
    media: Object.fromEntries((media.data ?? []).map(row => [row.key, { url: row.storage_path ? signed[row.storage_path] ?? null : null, alt: row.alt }])),
  };
});
