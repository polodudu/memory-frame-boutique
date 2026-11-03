import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { getCartLine, loadPhoto, saveCartLine, storePhoto, useCart } from "@/lib/cart";
import { ArrowRight, Check, ImagePlus, LockKeyhole, Play, ShoppingBag, Trash2, Truck } from "lucide-react";
import { HeroCinematic } from "@/components/hero-cinematic";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatPriceCents, linePriceCents, text, type Storefront } from "@/lib/storefront";
import { referenceOffer } from "@/lib/reference-price";
import { cn } from "@/lib/utils";
import { getPreviewScene } from "@/config/frame-preview";
import { getPhotoOrientation, type PhotoOrientation } from "@/lib/photo-orientation";


export function FrameComposer({ defaultPhoto, data, editLineId }: { defaultPhoto: string; data: Storefront; editLineId?: string | undefined }) {
  const navigate = useNavigate();
  const cartLines = useCart();
  const [photoFile, setPhotoFile] = useState<Blob>();
  const [storedPhotoId, setStoredPhotoId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string>();
  const [saving, setSaving] = useState(false);
  const models = data.models;
  const t = (key: string) => text(data.content, key);
  const [selectedId, setSelectedId] = useState<string | undefined>(models[0]?.id);
  const sizes = data.sizes;
  const [sizeId, setSizeId] = useState<string | undefined>(sizes[0]?.id);
  const size = sizes.find(z => z.id === sizeId) ?? sizes[0];
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [orientation, setOrientation] = useState<PhotoOrientation>("landscape");
  const [fileName, setFileName] = useState<string>();
  const [error, setError] = useState<string>();
  const [playRequest, setPlayRequest] = useState(0);
  const [added, setAdded] = useState<{ modelName: string; priceCents: number; photoUrl?: string | undefined }>();
  const [cartOpen, setCartOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRequest = useRef(0);
  const selected = models.find(model => model.id === selectedId) ?? models[0];

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);
  useEffect(() => () => { uploadRequest.current += 1; }, []);
  useEffect(() => {
    if (!editLineId) return;
    const line = getCartLine(editLineId);
    if (!line) return;
    setEditing(line.lineId);
    if (models.some(m => m.id === line.modelId)) setSelectedId(line.modelId);
    if (line.sizeId && sizes.some(z => z.id === line.sizeId)) setSizeId(line.sizeId);
    setOrientation(line.orientation);
    if (line.photoId) loadPhoto(line.photoId).then(blob => {
      if (!blob) return;
      setPhotoUrl(URL.createObjectURL(blob)); setStoredPhotoId(line.photoId); setFileName(line.photoName ?? undefined);
    }).catch(() => undefined);
  }, [editLineId]);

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
      setPhotoUrl(url); setPhotoFile(file); setStoredPhotoId(null); setFileName(file.name); setError(undefined);
    };
    image.onerror = () => { URL.revokeObjectURL(url); if (request === uploadRequest.current) setError("Cette image ne peut pas être lue. Essayez une autre photo."); };
    image.src = url;
  };
  const removePhoto = () => { uploadRequest.current += 1; setPhotoUrl(undefined); setPhotoFile(undefined); setStoredPhotoId(null); setOrientation("landscape"); setFileName(undefined); setError(undefined); };
  const startNew = () => { removePhoto(); setEditing(undefined); setCartOpen(false); setSelectedId(models[0]?.id); setSizeId(sizes[0]?.id); navigate({ to: "/", search: {}, replace: true }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  if (!selected) return <div className="site-container purchase-layout"><p className="text-sm text-muted-foreground">Aucun modèle n’est disponible pour le moment.</p></div>;
  const price = linePriceCents(selected, size);
  const offer = referenceOffer(selected, size);
  const selectModel = (id: string) => { setSelectedId(id); };
  const addToCart = async () => {
    if (saving) return;
    setSaving(true);
    try {
      // Each line owns its photo copy, so a new configuration never overwrites another line.
      const photoId = storedPhotoId && editing ? storedPhotoId : photoFile ? await storePhoto(photoFile) : null;
      saveCartLine({ modelId: selected.id, modelName: selected.name, sizeId: size?.id ?? null, sizeLabel: size?.label ?? null, priceCentsSnapshot: price, currency: selected.currency, photoId, photoName: fileName ?? null, orientation }, editing);
      if (editing) { navigate({ to: "/panier" }); return; }
      setStoredPhotoId(photoId);
      setAdded({ modelName: size ? `${selected.name} · ${size.label}` : selected.name, priceCents: price, photoUrl });
      setCartOpen(true);
    } catch { setError("Impossible d’ajouter ce cadre au panier. Réessayez."); }
    finally { setSaving(false); }
  };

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
        {sizes.length > 0 && <div className="purchase-model-control purchase-size-control min-w-0">
          <p id="size-label" className="purchase-control-label">{t("size_label")}</p>
          <div className="purchase-models purchase-sizes" role="group" aria-labelledby="size-label">
            {sizes.map(z => <Button key={z.id} variant="outline" aria-label={`Choisir la taille ${z.label}`} aria-pressed={size?.id === z.id} onClick={() => setSizeId(z.id)} className={cn("purchase-model", size?.id === z.id && "purchase-model-selected")}>{size?.id === z.id && <Check aria-hidden="true" />}{z.label}</Button>)}
          </div>
        </div>}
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
        <p className="purchase-selected-finish" aria-live="polite">{selected.name}{size ? ` · ${size.label}` : ""}</p>
        <p className="purchase-photo-status">{photoUrl ? "Votre photo personnalisée" : "Photo à personnaliser"}</p>
      </div>
      <div className="purchase-order">
        <div className="purchase-reassurance"><span><Truck />{t("reassurance_delivery")}</span><span><LockKeyhole />{t("reassurance_privacy")}</span></div>
        <div className="purchase-buy-bar" aria-label="Résumé de votre sélection">
          <div className="min-w-0"><p className="text-xs text-muted-foreground">{t("price_note")}</p><div className="purchase-price-group" aria-live="polite">
            {offer && <div className="purchase-reference-row"><span className="sr-only">Prix de référence :</span><s className="purchase-reference-price">{formatPriceCents(offer.referenceCents, selected.currency)}</s>{offer.percent > 0 && <span className="purchase-discount" aria-label={`Réduction de ${offer.percent} %`}>−{offer.percent} %</span>}</div>}
            <p className="purchase-price" data-testid="total-price"><span className="sr-only">Prix de vente :</span>{formatPriceCents(price, selected.currency)}</p>
          </div></div>
          <Button variant="premium" size="lg" onClick={addToCart} disabled={saving}><ShoppingBag className="h-4 w-4" />{editing ? "Mettre à jour le panier" : t("add_to_cart")}<ArrowRight className="purchase-buy-arrow h-4 w-4" /></Button>
        </div>
        <p className="purchase-availability">{t("availability")} Aucun paiement aujourd’hui.</p>
      </div>
    </section>
    <Dialog open={cartOpen} onOpenChange={setCartOpen}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle className="font-serif text-3xl">Ajouté à votre panier.</DialogTitle>
        <DialogDescription>Chaque HEMORIA est unique : créez-en un autre avec une nouvelle photo, il sera ajouté séparément.</DialogDescription>
        {added && <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-y border-border py-4"><img src={added.photoUrl || defaultPhoto} alt="Photo de votre cadre" className="h-16 w-12 rounded-sm object-cover" /><div className="min-w-0"><p className="text-sm">{t("product_name")}</p><p className="text-xs text-muted-foreground">{added.modelName} · {formatPriceCents(added.priceCents)}</p><p className="mt-1 text-xs text-muted-foreground">{added.photoUrl ? "Votre photo personnalisée" : "Photo à personnaliser"}</p></div></div>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={startNew}>Créer un autre HEMORIA</Button>
          <Button variant="premium" asChild><Link to="/panier">Voir mon panier ({cartLines.length})</Link></Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>;
}
