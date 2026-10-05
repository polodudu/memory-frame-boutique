import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Pencil, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { removeCartLine, useCart, useHydrated, usePhotoUrl, type CartLine } from "@/lib/cart";
import { quoteCart } from "@/lib/cart.functions";
import { formatPriceCents, storefrontQuery, text, type StoreModel } from "@/lib/storefront";
import { CartLink } from "@/components/cart-link";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/panier")({
  head: () => ({ meta: [
    { title: "Votre panier — Memory Frame" },
    { name: "description", content: "Retrouvez vos Memory Frame personnalisés : un cadre, une photo, un modèle par création." },
    { property: "og:title", content: "Votre panier — Memory Frame" },
    { property: "og:description", content: "Vos cadres Memory Frame personnalisés, prêts pour la commande." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  errorComponent: () => <main className="purchase-page site-container py-16 text-sm">Le panier est momentanément indisponible. Merci de réessayer dans un instant.</main>,
  notFoundComponent: () => <main className="purchase-page site-container py-16 text-sm">Page introuvable.</main>,
  component: CartPage,
});

function CartPage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  const lines = useCart();
  const hydrated = useHydrated();
  const quote = useServerFn(quoteCart);
  const [checking, setChecking] = useState(false);
  const [nextStep, setNextStep] = useState<{ ok: boolean; totalCents: number }>();
  const demo = data.media["demo_photo"]?.url ?? demoPhoto;
  // Display prices always come from the current product source, never the stored snapshot.
  const modelFor = (line: CartLine) => data.models.find(m => m.id === line.modelId);
  const subtotal = lines.reduce((sum, line) => sum + (modelFor(line)?.priceCents ?? 0), 0);
  const unavailable = lines.some(line => !modelFor(line));

  const checkout = async () => {
    setChecking(true);
    try {
      const result = await quote({ data: { lines: lines.map(l => ({ lineId: l.lineId, modelId: l.modelId })) } });
      setNextStep({ ok: result.allAvailable, totalCents: result.totalCents });
    } catch { setNextStep({ ok: false, totalCents: subtotal }); }
    finally { setChecking(false); }
  };

  return <main className="purchase-page">
    <header className="purchase-header site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <Link to="/" className="brand-mark min-w-0">Memory Frame<span className="purchase-brand-dot">.</span></Link>
      <CartLink />
    </header>
    <div className="site-container cart-page">
      <div className="cart-head">
        <div><p className="eyebrow">Votre panier</p><h1 className="cart-title">{hydrated && lines.length ? `${lines.length} Memory Frame${lines.length > 1 ? "s" : ""}` : "Votre panier"}</h1></div>
        <Link to="/" className="cart-back"><ArrowLeft className="h-3.5 w-3.5" />Retour à la création</Link>
      </div>
      {!hydrated ? <div className="cart-empty" aria-busy="true" /> : !lines.length ? <div className="cart-empty">
        <ShoppingBag className="h-6 w-6 text-accent" aria-hidden="true" />
        <p className="font-serif text-2xl">Votre panier est vide.</p>
        <p className="text-sm text-muted-foreground">Choisissez un modèle, ajoutez votre photo : votre premier Memory Frame vous attend.</p>
        <Button variant="premium" asChild><Link to="/">Créer mon Memory Frame<ArrowRight className="h-4 w-4" /></Link></Button>
      </div> : <div className="cart-layout">
        <ul className="cart-lines" aria-label="Cadres dans votre panier">
          {lines.map((line, index) => <CartRow key={line.lineId} line={line} index={index + 1} model={modelFor(line)} demo={demo} productName={text(data.content, "product_name")} />)}
          <li><Button variant="outline" className="cart-add-another" asChild><Link to="/" search={{}}><Plus className="h-4 w-4" />Créer un autre Memory Frame</Link></Button></li>
        </ul>
        <aside className="cart-summary" aria-label="Récapitulatif">
          <div className="cart-summary-row"><span>Sous-total</span><span className="tabular-nums">{formatPriceCents(subtotal)}</span></div>
          <div className="cart-summary-row text-muted-foreground"><span>Livraison</span><span>{text(data.content, "reassurance_delivery")}</span></div>
          <div className="cart-summary-total"><span>Total</span><span className="tabular-nums" data-testid="cart-total">{formatPriceCents(subtotal)}</span></div>
          {unavailable && <p role="alert" className="text-xs text-destructive">Un modèle n’est plus disponible : modifiez ou supprimez la ligne concernée.</p>}
          <Button variant="premium" size="lg" className="w-full" disabled={checking || unavailable} onClick={checkout}>Passer commande<ArrowRight className="h-4 w-4" /></Button>
          <div className="purchase-reassurance"><span><Truck />{text(data.content, "reassurance_delivery")}</span><span><LockKeyhole />{text(data.content, "reassurance_privacy")}</span></div>
        </aside>
      </div>}
    </div>
    <Dialog open={!!nextStep} onOpenChange={open => { if (!open) setNextStep(undefined); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle className="font-serif text-3xl">{nextStep?.ok ? "Votre panier est prêt." : "Panier à vérifier"}</DialogTitle>
        <DialogDescription>{nextStep?.ok ? `Prix vérifiés : ${formatPriceCents(nextStep.totalCents)}. La commande et le paiement en ligne ouvriront très prochainement ; votre panier reste enregistré sur cet appareil.` : "Un ou plusieurs modèles ne sont plus disponibles. Modifiez votre panier avant de continuer."}</DialogDescription>
        <Button variant="premium" onClick={() => setNextStep(undefined)}>Compris</Button>
      </DialogContent>
    </Dialog>
  </main>;
}

function CartRow({ line, index, model, demo, productName }: { line: CartLine; index: number; model?: StoreModel | undefined; demo: string; productName: string }) {
  const photo = usePhotoUrl(line.photoId);
  const navigate = useNavigate();
  return <li className="cart-line" data-testid="cart-line">
    <img src={photo ?? demo} alt={`Photo du cadre ${index}`} className="cart-thumb" />
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">Cadre {index}</p>
      <p className="cart-line-name">{productName} · {model?.name ?? line.modelName}</p>
      <p className="text-xs text-muted-foreground">{line.photoId ? "Votre photo personnalisée" : "Photo à personnaliser"}</p>
      <div className="cart-line-actions">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/", search: { edit: line.lineId } })}><Pencil className="h-3.5 w-3.5" />Modifier</Button>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="ghost" size="sm"><Trash2 className="h-3.5 w-3.5" />Supprimer</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogTitle>Supprimer ce cadre ?</AlertDialogTitle><AlertDialogDescription>Ce Memory Frame et sa photo seront retirés de votre panier.</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => removeCartLine(line.lineId)}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
    <p className="cart-line-price tabular-nums">{model ? formatPriceCents(model.priceCents, model.currency) : "Indisponible"}</p>
  </li>;
}
