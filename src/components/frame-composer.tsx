import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Gift, ImagePlus, LockKeyhole, Package, Play, ShoppingBag, Truck } from "lucide-react";
import { HeroCinematic } from "@/components/hero-cinematic";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_ITEMS, FRAME_MODELS, STORE_CONFIG, formatFramePrice, getFramePrice, type FrameFinish } from "@/config/store";
import { cn } from "@/lib/utils";

type CartItem = { finish: FrameFinish; photoUrl: string | undefined; price: number };

export function FrameComposer({ defaultPhoto }: { defaultPhoto: string }) {
  const [selectedId, setSelectedId] = useState<FrameFinish>("oak");
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [fileName, setFileName] = useState<string>();
  const [error, setError] = useState<string>();
  const [playRequest, setPlayRequest] = useState(0);
  const [cart, setCart] = useState<CartItem>();
  const [cartOpen, setCartOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const selected = FRAME_MODELS.find(frame => frame.id === selectedId) ?? FRAME_MODELS[0];

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) { setError("Choisissez une photo au format JPG ou PNG."); return; }
    if (file.size > 12 * 1024 * 1024) { setError("Cette photo dépasse 12 Mo. Choisissez une image plus légère."); return; }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { setPhotoUrl(url); setFileName(file.name); setError(undefined); setCart(undefined); };
    image.onerror = () => { URL.revokeObjectURL(url); setError("Cette image ne peut pas être lue. Essayez une autre photo."); };
    image.src = url;
  };
  if (!selected) return null;
  const price = getFramePrice(selected);
  const selectModel = (id: FrameFinish) => { setSelectedId(id); setCart(undefined); };
  const addToCart = () => { setCart({ finish: selected.id, photoUrl, price }); setCartOpen(true); };

  const modelChoices = (location: "panel" | "preview") => (
    <div className={cn("purchase-models", location === "panel" && "purchase-models-panel")} role="group" aria-label={`Modèles disponibles — ${location === "panel" ? "personnalisation" : "aperçu"}`}>
      {FRAME_MODELS.map(model => <Button key={`${location}-${model.id}`} variant="outline" aria-label={`Choisir ${model.name}`} aria-pressed={selected.id === model.id} onClick={() => selectModel(model.id)} className={cn("purchase-model", selected.id === model.id && "purchase-model-selected")}>
        <span className="purchase-model-image"><img src={model.scene.image} alt="" />{selected.id === model.id && <span className="purchase-model-check"><Check className="h-3 w-3" /></span>}</span>
        <span className="purchase-model-copy"><span className="purchase-model-name">{model.name}</span><span className="purchase-model-price">{formatFramePrice(getFramePrice(model))}</span></span>
      </Button>)}
    </div>
  );

  return <div className="site-container purchase-layout">
    <section className="purchase-visual min-w-0" aria-label="Aperçu de votre cadre">
      <div className="purchase-preview">
        <HeroCinematic scene={selected.scene} photoUrl={photoUrl || defaultPhoto} playRequest={playRequest} />
        <span className="purchase-preview-label">{photoUrl ? "Votre photo en situation" : "Aperçu en situation"}</span>
        <Button variant="outline" className="purchase-experience bg-background text-foreground" onClick={() => setPlayRequest(value => value + 1)}><Play className="h-3.5 w-3.5" />Voir l’expérience</Button>
      </div>
      <div className="purchase-models-heading"><span>Les quatre finitions</span><span>Personnalisation incluse</span></div>
      {modelChoices("preview")}
      <p className="mt-2 text-xs text-muted-foreground">Mise en scène illustrative{!photoUrl && " · photo de démonstration"}.</p>
    </section>

    <section className="purchase-panel min-w-0" aria-labelledby="purchase-title">
      <p className="eyebrow">Votre cadre personnalisé</p>
      <h1 id="purchase-title" className="purchase-title">Créez un souvenir unique</h1>
      <p className="purchase-intro">Importez votre photo, choisissez votre modèle et imaginez votre souvenir chez vous.</p>
      <div className="purchase-finish">
        <label htmlFor="purchase-finish" className="purchase-step"><span>1</span>Votre modèle</label>
        <Select value={selected.id} onValueChange={value => { const model = FRAME_MODELS.find(item => item.id === value); if (model) selectModel(model.id); }}>
          <SelectTrigger id="purchase-finish" className="mt-2 w-full" aria-label="Votre modèle"><SelectValue /></SelectTrigger>
          <SelectContent>{FRAME_MODELS.map(model => <SelectItem key={model.id} value={model.id}>{model.name} · {formatFramePrice(getFramePrice(model))}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="purchase-upload">
        <p className="purchase-step"><span>2</span>Importez votre photo</p>
        <input id="frame-photo" ref={inputRef} type="file" accept="image/jpeg,image/png" className="sr-only" onChange={event => { handleFile(event.target.files?.[0]); event.target.value = ""; }} />
        <div className="purchase-upload-row">
          <div className="purchase-photo-thumb">{photoUrl ? <img src={photoUrl} alt="Votre photo importée" /> : <ImagePlus className="h-5 w-5 text-accent" />}</div>
          <div className="min-w-0"><p className="text-sm font-medium">Votre photo</p><p className="mt-1 truncate text-xs text-muted-foreground" title={fileName}>{fileName || "JPG ou PNG · 12 Mo max."}</p></div>
          <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>{photoUrl ? "Modifier la photo" : "Importer"}</Button>
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
        <p className="mt-2 flex gap-1.5 text-xs leading-5 text-muted-foreground"><LockKeyhole className="mt-0.5 h-3 w-3 shrink-0" />Aperçu temporaire — votre photo n’est pas enregistrée.</p>
      </div>
      <div className="purchase-total grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0"><p className="text-sm font-medium">Prix total</p><p className="mt-1 text-xs text-muted-foreground">{selected.name} · {STORE_CONFIG.price.note.toLowerCase()}</p></div>
        <p className="font-serif text-4xl" data-testid="total-price" aria-live="polite">{formatFramePrice(price)}</p>
      </div>
      <Button variant="premium" size="xl" className="purchase-cart-button mt-4 w-full" onClick={addToCart}><ShoppingBag className="h-4 w-4" />Ajouter au panier<ArrowRight className="ml-auto h-4 w-4" /></Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">{STORE_CONFIG.product.availability} Aucun paiement aujourd’hui.</p>
      <div className="purchase-reassurance">
        <span><Truck />Livraison à préciser</span><span><Package />Retours à préciser</span><span><LockKeyhole />Photo privée</span><span><Gift />Cadeau mémorable</span>
      </div>
      <Accordion type="single" collapsible className="border-t border-border/60">
        <AccordionItem value="included"><AccordionTrigger className="py-3 text-xs hover:no-underline">Ce qui rend votre cadre unique</AccordionTrigger><AccordionContent className="text-xs leading-5 text-muted-foreground">{STORE_CONFIG.product.inclusions} Photos, vidéo, musique et message réunis dans votre souvenir.</AccordionContent></AccordionItem>
        <AccordionItem value="questions"><AccordionTrigger className="py-3 text-xs hover:no-underline">Vos questions, simplement</AccordionTrigger><AccordionContent><dl className="space-y-3">{FAQ_ITEMS.map(item => <div key={item.question}><dt className="text-xs font-medium">{item.question}</dt><dd className="mt-1 text-xs leading-5 text-muted-foreground">{item.answer}</dd></div>)}</dl></AccordionContent></AccordionItem>
      </Accordion>
    </section>
    <div className="purchase-mobile-cart" aria-label="Résumé de votre sélection">
      <div className="min-w-0"><p className="truncate text-xs text-muted-foreground">{selected.name}</p><p className="font-serif text-2xl" aria-live="polite">{formatFramePrice(price)}</p></div>
      <Button variant="premium" onClick={addToCart}><ShoppingBag />Ajouter au panier</Button>
    </div>
    <Dialog open={cartOpen} onOpenChange={setCartOpen}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle className="font-serif text-3xl">Votre sélection est prête.</DialogTitle>
        <DialogDescription>Ce panier est temporaire. Les commandes et le paiement ne sont pas encore ouverts.</DialogDescription>
        {cart && <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-y border-border py-4"><img src={cart.photoUrl || defaultPhoto} alt="Photo de votre sélection" className="h-16 w-12 rounded-sm object-cover" /><div className="min-w-0"><p className="text-sm">Memory Frame</p><p className="text-xs text-muted-foreground">{FRAME_MODELS.find(model => model.id === cart.finish)?.name}</p><p className="mt-1 text-xs text-muted-foreground">{cart.photoUrl ? "Votre photo personnalisée" : "Photo à personnaliser"}</p></div><p className="font-serif text-2xl">{formatFramePrice(cart.price)}</p></div>}
        <Button variant="premium" onClick={() => setCartOpen(false)}>Continuer la personnalisation</Button>
      </DialogContent>
    </Dialog>
  </div>;
}
