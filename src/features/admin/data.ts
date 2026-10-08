import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const must = <T,>(r: { data: T | null; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data as T; };

export const adminModelsQuery = queryOptions({ queryKey: ["admin", "models"], queryFn: async () => must(await supabase.from("frame_models").select("*").order("sort_order").order("name")) });
export const adminContentQuery = queryOptions({ queryKey: ["admin", "content"], queryFn: async () => must(await supabase.from("site_content").select("*").order("sort_order")) });
export const adminFaqQuery = queryOptions({ queryKey: ["admin", "faq"], queryFn: async () => must(await supabase.from("faq_items").select("*").order("sort_order")) });
export const adminMediaQuery = queryOptions({ queryKey: ["admin", "media"], queryFn: async () => {
  const rows = must(await supabase.from("media_assets").select("*").order("sort_order"));
  const paths = rows.map(r => r.storage_path).filter((p): p is string => !!p);
  const signed = paths.length ? (await supabase.storage.from("shop-media").createSignedUrls(paths, 3600)).data ?? [] : [];
  return rows.map(r => ({ ...r, previewUrl: signed.find(s => s.path === r.storage_path)?.signedUrl ?? null }));
} });
export const adminSizesQuery = queryOptions({ queryKey: ["admin", "sizes"], queryFn: async () => must(await supabase.from("frame_sizes").select("*").order("sort_order")) });
export const adminSectionsQuery = queryOptions({ queryKey: ["admin", "sections"], queryFn: async () => must(await supabase.from("sales_sections").select("*").order("sort_order")) });
export const adminOrdersQuery = queryOptions({ queryKey: ["admin", "orders"], queryFn: async () => must(await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200)) });

export const ORDER_STATUSES = [
  { value: "pending", label: "En attente" },
  { value: "paid", label: "Payée" },
  { value: "personalization", label: "Personnalisation" },
  { value: "production", label: "En production" },
  { value: "shipped", label: "Expédiée" },
  { value: "delivered", label: "Livrée" },
  { value: "cancelled", label: "Annulée" },
] as const;

export const VISUALS = [
  { value: "oak", label: "Bois clair (chêne)" },
  { value: "black", label: "Noir" },
  { value: "white", label: "Blanc" },
  { value: "walnut", label: "Bois foncé (noyer)" },
] as const;

/** Refresh admin lists and the public storefront after a CMS write. */
export const refreshCms = (qc: QueryClient) => Promise.all([qc.invalidateQueries({ queryKey: ["admin"] }), qc.invalidateQueries({ queryKey: ["storefront"] })]);

export async function uploadShopMedia(file: File, folder: string) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Format accepté : JPG, PNG ou WebP.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Fichier trop lourd (10 Mo max).");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("shop-media").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}

export const removeShopMedia = async (path: string | null) => { if (path) await supabase.storage.from("shop-media").remove([path]); };
