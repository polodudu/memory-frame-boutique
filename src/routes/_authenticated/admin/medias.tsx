import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { adminMediaQuery, refreshCms, removeShopMedia, uploadShopMedia } from "@/features/admin/data";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/_authenticated/admin/medias")({ head: () => ({ meta: [
    { title: "Médias — HEMORIA" },
    { name: "description", content: "Gestion des photographies de la boutique HEMORIA." },
    { property: "og:title", content: "Médias — HEMORIA" },
    { property: "og:description", content: "Gestion des photographies de la boutique HEMORIA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: MediaPage });

const BUILT_IN: Record<string, string> = { demo_photo: demoPhoto };

function MediaPage() {
  const { data = [] } = useQuery(adminMediaQuery);
  return <div className="max-w-5xl">
    <h1 className="text-2xl font-semibold">Médias</h1>
    <p className="mt-1 text-sm text-muted-foreground">Les décors, cadres et l’animation « Voir l’expérience » sont des éléments structurels protégés et ne sont pas modifiables ici.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map(m => <MediaCard key={m.key} media={m} />)}</div>
  </div>;
}

function MediaCard({ media }: { media: { key: string; label: string; description: string; storage_path: string | null; previewUrl: string | null } }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const preview = media.previewUrl ?? BUILT_IN[media.key];

  const replace = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const path = await uploadShopMedia(file, media.key);
      const { error } = await supabase.from("media_assets").update({ storage_path: path }).eq("key", media.key);
      if (error) throw new Error(error.message);
      await removeShopMedia(media.storage_path);
      toast.success("Média remplacé — la boutique est à jour.");
      refreshCms(qc);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Échec de l’envoi"); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    const { error } = await supabase.from("media_assets").update({ storage_path: null }).eq("key", media.key);
    if (error) { toast.error(error.message); return; }
    await removeShopMedia(media.storage_path);
    toast.success("Média supprimé.");
    refreshCms(qc);
  };

  return <div className="overflow-hidden rounded-lg border border-border bg-background">
    <div className="aspect-[4/3] bg-muted">{preview ? <img src={preview} alt={media.label} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-muted-foreground">Aucun média</div>}</div>
    <div className="grid gap-2 p-4">
      <p className="text-sm font-medium">{media.label}</p>
      <p className="text-xs text-muted-foreground">{media.description}{!media.storage_path && BUILT_IN[media.key] && " (visuel d’origine)"}</p>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => { replace(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{media.storage_path ? "Remplacer" : "Importer"}</Button>
        {media.storage_path && <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost">Supprimer</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogTitle>Supprimer ce média ?</AlertDialogTitle><AlertDialogDescription>{BUILT_IN[media.key] ? "Le visuel d’origine sera réaffiché dans la boutique." : "Ce média ne sera plus affiché."}</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={remove}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
        </AlertDialog>}
      </div>
    </div>
  </div>;
}
