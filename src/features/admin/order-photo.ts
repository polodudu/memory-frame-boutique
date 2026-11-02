import { supabase } from "@/integrations/supabase/client";

type OrderPhoto = { photo_path: string | null; order_number: string };

/** A signed attachment downloads the stored bytes without any image conversion. */
export async function getOrderPhotoDownload(order: OrderPhoto) {
  if (!order.photo_path) throw new Error("Aucune photo pour cette commande.");
  const extension = order.photo_path.split(".").pop()?.toLowerCase();
  const suffix = extension && /^[a-z0-9]{1,8}$/.test(extension) ? `.${extension}` : "";
  const filename = `${order.order_number.replace(/[^a-zA-Z0-9_-]/g, "_")}-photo-originale${suffix}`;
  const { data, error } = await supabase.storage.from("order-photos").createSignedUrl(order.photo_path, 60, { download: filename });
  if (error || !data?.signedUrl) throw new Error("Le téléchargement de la photo a échoué. Réessayez.");
  return data.signedUrl;
}