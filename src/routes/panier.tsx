import { BrandLogo } from "@/components/brand-logo";
import { ShopMenu } from "@/components/shop-menu";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, LockKeyhole, Pencil, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { removeCartLine, useCart, useHydrated, usePhotoUrl, type CartLine } from "@/lib/cart";
import { formatPriceCents, linePriceCents, sizeFor, sizeOk, storefrontQuery, text, type StoreModel, type StoreSize } from "@/lib/storefront";
import { CartLink } from "@/components/cart-link";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/panier")({
  head: () => ({ meta: [
    { title: "Votre panier — HEMORIA" },
    { name: "description", content: "Retrouvez vos HEMORIA personnalisés : un cadre, une photo, un modèle par création." },
    { property: "og:title", content: "Votre panier — HEMORIA" },
    { property: "og:description", content: "Vos cadres HEMORIA personnalisés, prêts pour la commande." },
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
  const navigate = useNavigate();
  const demo = data.media["demo_photo"]?.url ?? demoPhoto;
  // Display prices always come from the current product source, never the stored snapshot.
  const modelFor = (line: CartLine) => data.models.find(m => m.id === line.modelId);
  const sizeOf = (line: CartLine) => sizeFor(data.sizes, line.sizeId);
  const okLine = (line: CartLine) => !!modelFor(line) && sizeOk(data.sizes, line.sizeId);
  const subtotal = lines.reduce((sum, line) => { const m = modelFor(line); return sum + (m && okLine(line) ? linePriceCents(m, sizeOf(line)) : 0); }, 0);
  const unavailable = lines.some(line => !okLine(line));

  return <main className="purchase-page">
    <header className="purchase-header site-container">
      <div className="purchase-header-side"><ShopMenu /></div>
      <BrandLogo />
      <div className="purchase-header-side purchase-header-end"><CartLink /></div>
    </header>
    <div className="site-container cart-page">
      <div className="cart-head">
        <div><p className="eyebrow">Votre panier</p><h1 className="cart-title">{hydrated && lines.length ? `${lines.length} cadre${lines.length > 1 ? "s" : ""} HEMORIA` : "Votre panier"}</h1></div>
        <Link to="/" className="cart-back"><ArrowLeft className="h-3.5 w-3.5" />Retour à la création</Link>
      </div>
      {!hydrated ? <div className="cart-empty" aria-busy="true" /> : !lines.length ? <div className="cart-empty">
        <ShoppingBag className="h-6 w-6 text-accent" aria-hidden="true" />
        <p className="font-serif text-2xl">Votre panier est vide.</p>
        <p className="text-sm text-muted-foreground">Choisissez un modèle, ajoutez votre photo : votre premier HEMORIA vous attend.</p>
        <Button variant="premium" asChild><Link to="/">Créer mon HEMORIA<ArrowRight className="h-4 w-4" /></Link></Button>
      </div> : <div className="cart-layout">
        <ul className="cart-lines" aria-label="Cadres dans votre panier">
          {lines.map((line, index) => <CartRow key={line.lineId} line={line} index={index + 1} model={okLine(line) ? modelFor(line) : undefined} size={sizeOf(line)} demo={demo} productName={text(data.content, "product_name")} />)}
          <li><Button variant="outline" className="cart-add-another" asChild><Link to="/" search={{}}><Plus className="h-4 w-4" />Créer un autre HEMORIA</Link></Button></li>
        </ul>
        <aside className="cart-summary" aria-label="Récapitulatif">
          <div className="cart-summary-row"><span>Sous-total</span><span className="tabular-nums">{formatPriceCents(subtotal)}</span></div>
          <div className="cart-summary-row text-muted-foreground"><span>Livraison</span><span>{text(data.content, "reassurance_delivery")}</span></div>
          <div className="cart-summary-total"><span>Total</span><span className="tabular-nums" data-testid="cart-total">{formatPriceCents(subtotal)}</span></div>
          {unavailable && <p role="alert" className="text-xs text-destructive">Un modèle ou une taille n’est plus disponible : modifiez ou supprimez la ligne concernée.</p>}
          <Button variant="premium" size="lg" className="w-full" disabled={unavailable} onClick={() => navigate({ to: "/commande" })}>Passer commande<ArrowRight className="h-4 w-4" /></Button>
          <div className="purchase-reassurance"><span><Truck />{text(data.content, "reassurance_delivery")}</span><span><LockKeyhole />{text(data.content, "reassurance_privacy")}</span></div>
        </aside>
      </div>}
    </div>
  </main>;
}

function CartRow({ line, index, model, size, demo, productName }: { line: CartLine; index: number; model?: StoreModel | undefined; size?: StoreSize | undefined; demo: string; productName: string }) {
  const photo = usePhotoUrl(line.photoId);
  const navigate = useNavigate();
  return <li className="cart-line" data-testid="cart-line">
    <img src={photo ?? demo} alt={`Photo du cadre ${index}`} className="cart-thumb" />
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">Cadre {index}</p>
      <p className="cart-line-name">{productName} · {model?.name ?? line.modelName}</p>
      {(size?.label ?? line.sizeLabel) && <p className="text-xs text-muted-foreground">Taille {size?.label ?? line.sizeLabel}</p>}
      <p className="text-xs text-muted-foreground">{line.photoId ? "Votre photo personnalisée" : "Photo à personnaliser"}</p>
      <div className="cart-line-actions">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/", search: { edit: line.lineId } })}><Pencil className="h-3.5 w-3.5" />Modifier</Button>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="ghost" size="sm"><Trash2 className="h-3.5 w-3.5" />Supprimer</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogTitle>Supprimer ce cadre ?</AlertDialogTitle><AlertDialogDescription>Ce HEMORIA et sa photo seront retirés de votre panier.</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => removeCartLine(line.lineId)}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
    <p className="cart-line-price tabular-nums">{model ? formatPriceCents(linePriceCents(model, size), model.currency) : "Indisponible"}</p>
  </li>;
}
