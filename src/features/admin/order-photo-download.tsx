import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getOrderPhotoDownload } from "./order-photo";

export function OrderPhotoDownload({ order }: { order: { photo_path: string | null; order_number: string } }) {
  const [loading, setLoading] = useState(false);
  if (!order.photo_path) return null;
  const download = async () => {
    setLoading(true);
    try {
      const url = await getOrderPhotoDownload(order);
      window.location.assign(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Téléchargement impossible.");
    } finally { setLoading(false); }
  };
  return <Button type="button" variant="link" size="sm" className="mt-1 h-auto whitespace-normal px-0 text-left" disabled={loading} onClick={download} aria-label={`Télécharger la photo originale — ${order.order_number}`}>
    {loading ? <Loader2 className="animate-spin" /> : <Download />}
    {loading ? "Préparation…" : "Photo originale"}
  </Button>;
}