import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ImagePlus, LockKeyhole, Play, ShoppingBag, Trash2, Truck } from "lucide-react";
import { HeroCinematic } from "@/components/hero-cinematic";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatPriceCents, text, type Storefront } from "@/lib/storefront";
import { cn } from "@/lib/utils";
import { getPreviewScene } from "@/config/frame-preview";
import { getPhotoOrientation, type PhotoOrientation } from "@/lib/photo-orientation";

type CartItem = { modelId: string; modelName: string; priceCents: number; photoUrl: string | undefined };

export function FrameComposer({ defaultPhoto, data }: { defaultPhoto: string; data: Storefront }) {
  const models = data.models;
  const t = (key: string) => text(data.content, key);
  const [selectedId, setSelectedId] = useState<string | undefined>(models[0]?.id);
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [orientation, setOrientation] = useState<PhotoOrientation>("landscape");
  const [fileName, setFileName] = useState<string>();
  const [error, setError] = useState<string>();
  const [playRequest, setPlayRequest] = useState(0);
  const [cart, setCart] = useState<CartItem>();
  const [cartOpen, setCartOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRequest = useRef(0);
  const selected = models.find(model => model.id === selectedId) ?? models[0];

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);
  useEffect(() => () => { uploadRequest.current += 1; }, []);

  const handleFile = (file?: File) => {
    if (!file) return;
    const request = ++uploadRequest.current;
    if (!["image/jpeg", "image/png"].includes(file.type)) { setError("Choisissez une photo au format JPG ou PNG."); return; }
    if (file.size > 12 * 1024 * 1024) { setError("Cette photo dépasse 12 Mo. Choisissez une image plus légère."); return; }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (request !== uploadRequest.current) { URL.revokeObjectURL(url); return; }
      setOrientation(getPhotoOrientation(image.naturalWidth, image.naturalHeight));
      setPhotoUrl(url); setFileName(file.name); setError(undefined); setCart(undefined);
    };
    image.onerror = () => { URL.revokeObjectURL(url); if (request === uploadRequest.current) setError("Cette image ne peut pas être lue. Essayez une autre photo."); };
    image.src = url;
  };
  const removePhoto = () => { uploadRequest.current += 1; setPhotoUrl(undefined); setOrientation("landscape"); setFileName(undefined); setError(undefined); setCart(undefined); };
  if (!selected) return <div className="site-container purchase-layout"><p className="text-sm text-muted-foreground">Aucun modèle n’est disponible pour le moment.</p></div>;
  const price = selected.priceCents;
  const selectModel = (id: string) => { setSelectedId(id); setCart(undefined); };
  const addToCart = () => { setCart({ modelId: selected.id, modelName: selected.name, priceCents: price, photoUrl }); setCartOpen(true); };

  return <div className="site-container purchase-layout">
    <section className="purchase-visual min-w-0" aria-label="Aperçu de votre cadre">
      <div className="purchase-preview">
        <HeroCinematic scene={getPreviewScene(selected.visual, orientation)} photoUrl={photoUrl || defaultPhoto} playRequest={playRequest} />
        <span className="purchase-preview-label"><Truck aria-hidden="true" />{t("delivery_badge")}</span>
        <Button variant="outline" className="purchase-experience bg-background text-foreground" onClick={() => setPlayRequest(value => value + 1)}><Play className="h-3.5 w-3.5" />{t("experience_button")}</Button>
      </div>
      <div className="purchase-controls">
        <div className="purchase-model-control min-w-0">
          <p id="model-label" className="purchase-control-label">{t("model_label")}</p>
          <div className="purchase-models" role="group" aria-labelledby="model-label">
            {models.map(model => <Button key={model.id} variant="outline" aria-label={`Choisir ${model.name}`} aria-pressed={selected.id === model.id} onClick={() => selectModel(model.id)} className={cn("purchase-model", selected.id === model.id && "purchase-model-selected")}>{selected.id === model.id && <Check aria-hidden="true" />}{model.name}</Button>)}
          </div>
        </div>
        <div className="purchase-photo-control min-w-0">
          <p className="purchase-control-label">{t("photo_label")}</p>
          <input id="frame-photo" ref={inputRef} type="file" accept="image/jpeg,image/png" className="sr-only" onChange={event => { handleFile(event.target.files?.[0]); event.target.value = ""; }} />
          <div className="purchase-upload-row">
            <div className="purchase-photo-thumb">{photoUrl ? <img src={photoUrl} alt="Votre photo importée" title={fileName} /> : <ImagePlus className="h-4 w-4 text-accent" />}</div>
            <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} aria-label={photoUrl ? "Modifier la photo" : "Importer une photo"}>{photoUrl ? "Modifier" : "Importer"}</Button>
            {photoUrl && <Button variant="ghost" size="icon" className="purchase-remove-photo" onClick={removePhoto} aria-label="Supprimer la photo" title="Supprimer la photo"><Trash2 className="h-3.5 w-3.5" /></Button>}
          </div>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <div className="purchase-preview-notes"><span>Mise en scène illustrative{!photoUrl && " · photo de démonstration"}.</span><span><LockKeyhole aria-hidden="true" />Photo temporaire, non enregistrée.</span></div>
    </section>
    <section className="purchase-panel min-w-0" aria-label="Votre sélection">
      <div className="purchase-selection">
        <p className="eyebrow">{t("selection_eyebrow")}</p>
        <h1 className="purchase-product-name">{t("product_name")}</h1>
        <p className="purchase-selected-finish" aria-live="polite">{selected.name}</p>
        <p className="purchase-photo-status">{photoUrl ? "Votre photo personnalisée" : "Photo à personnaliser"}</p>
      </div>
      <div className="purchase-order">
        <div className="purchase-reassurance"><span><Truck />{t("reassurance_delivery")}</span><span><LockKeyhole />{t("reassurance_privacy")}</span></div>
        <div className="purchase-buy-bar" aria-label="Résumé de votre sélection">
          <div className="min-w-0"><p className="text-xs text-muted-foreground">{t("price_note")}</p><p className="purchase-price" data-testid="total-price" aria-live="polite">{formatPriceCents(price, selected.currency)}</p></div>
          <Button variant="premium" size="lg" onClick={addToCart}><ShoppingBag className="h-4 w-4" />{t("add_to_cart")}<ArrowRight className="purchase-buy-arrow h-4 w-4" /></Button>
        </div>
        <p className="purchase-availability">{t("availability")} Aucun paiement aujourd’hui.</p>
      </div>
    </section>
    <Dialog open={cartOpen} onOpenChange={setCartOpen}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle className="font-serif text-3xl">Votre sélection est prête.</DialogTitle>
        <DialogDescription>Ce panier est temporaire. Les commandes et le paiement ne sont pas encore ouverts.</DialogDescription>
        {cart && <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-y border-border py-4"><img src={cart.photoUrl || defaultPhoto} alt="Photo de votre sélection" className="h-16 w-12 rounded-sm object-cover" /><div className="min-w-0"><p className="text-sm">{t("product_name")}</p><p className="text-xs text-muted-foreground">{cart.modelName} · {formatPriceCents(cart.priceCents)}</p><p className="mt-1 text-xs text-muted-foreground">{cart.photoUrl ? "Votre photo personnalisée" : "Photo à personnaliser"}</p></div></div>}
        <Button variant="premium" onClick={() => setCartOpen(false)}>Continuer la personnalisation</Button>
      </DialogContent>
    </Dialog>
  </div>;
}
