import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, LockKeyhole, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCart, useHydrated, usePhotoUrl, type CartLine } from "@/lib/cart";
import { prepareCheckout, quoteCart } from "@/lib/cart.functions";
import { COUNTRIES, validateCustomer, useStoredCustomer, type CustomerField } from "@/lib/checkout";
import { formatPriceCents, storefrontQuery, text } from "@/lib/storefront";
import demoPhoto from "@/assets/memory-photo.jpg";

export const Route = createFileRoute("/commande")({
  head: () => ({ meta: [
    { title: "Finaliser ma commande — Memory Frame" },
    { name: "description", content: "Renseignez vos coordonnées de livraison pour finaliser votre commande Memory Frame." },
    { property: "og:title", content: "Finaliser ma commande — Memory Frame" },
    { property: "og:description", content: "Coordonnées de livraison et récapitulatif de vos Memory Frame." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  errorComponent: () => <main className="purchase-page site-container py-16 text-sm">La commande est momentanément indisponible. Merci de réessayer dans un instant.</main>,
  notFoundComponent: () => <main className="purchase-page site-container py-16 text-sm">Page introuvable.</main>,
  component: CheckoutPage,
});

const FIELDS: { key: CustomerField; label: string; autoComplete: string; type?: string; inputMode?: "numeric" | "tel" | "email"; wide?: boolean; optional?: boolean }[] = [
  { key: "firstName", label: "Prénom", autoComplete: "given-name" },
  { key: "lastName", label: "Nom", autoComplete: "family-name" },
  { key: "email", label: "E-mail", autoComplete: "email", type: "email", inputMode: "email" },
  { key: "phone", label: "Téléphone", autoComplete: "tel", type: "tel", inputMode: "tel" },
  { key: "address1", label: "Adresse de livraison", autoComplete: "address-line1", wide: true },
  { key: "address2", label: "Complément d’adresse", autoComplete: "address-line2", wide: true, optional: true },
  { key: "postalCode", label: "Code postal", autoComplete: "postal-code", inputMode: "numeric" },
  { key: "city", label: "Ville", autoComplete: "address-level2" },
];

function CheckoutPage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  const lines = useCart();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [customer, setCustomer] = useStoredCustomer();
  const [touched, setTouched] = useState<Partial<Record<CustomerField, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; totalCents?: number; message?: string }>();
  const quote = useServerFn(quoteCart);
  const prepare = useServerFn(prepareCheckout);
  const lineKeys = lines.map(l => ({ lineId: l.lineId, modelId: l.modelId }));

  useEffect(() => { if (hydrated && !lines.length) navigate({ to: "/panier", replace: true }); }, [hydrated, lines.length, navigate]);

  // Server-side price check: the only totals displayed on this page.
  const quoteQuery = useQuery({
    queryKey: ["checkout-quote", lineKeys],
    queryFn: () => quote({ data: { lines: lineKeys } }),
    enabled: hydrated && lines.length > 0,
    staleTime: 0,
  });
  const priced = useMemo(() => new Map((quoteQuery.data?.lines ?? []).map(l => [l.lineId, l])), [quoteQuery.data]);
  const errors = validateCustomer(customer);
  const formValid = Object.keys(errors).length === 0;
  const pricesOk = !!quoteQuery.data?.allAvailable && !quoteQuery.isFetching;
  const canContinue = formValid && pricesOk && !submitting;
  const delivery = text(data.content, "delivery_badge");

  const update = (key: CustomerField, value: string) => setCustomer(c => ({ ...c, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map(f => [f.key, true])));
    if (!canContinue) return;
    setSubmitting(true);
    try {
      const res = await prepare({ data: { customer, lines: lineKeys } });
      if (!res.ok) { await quoteQuery.refetch(); setResult({ ok: false, message: "Un modèle de votre panier n’est plus disponible. Retournez au panier pour le modifier." }); return; }
      setResult({ ok: true, totalCents: res.checkout.totalCents });
    } catch { setResult({ ok: false, message: "Vos informations n’ont pas pu être vérifiées. Contrôlez les champs et réessayez." }); }
    finally { setSubmitting(false); }
  };

  if (!hydrated || !lines.length) return <main className="purchase-page"><div className="site-container cart-empty" aria-busy="true" /></main>;

  return <main className="purchase-page">
    <header className="purchase-header site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <Link to="/" className="brand-mark min-w-0">Memory Frame<span className="purchase-brand-dot">.</span></Link>
      <Link to="/panier" className="cart-back"><ArrowLeft className="h-3.5 w-3.5" />Retour au panier</Link>
    </header>
    <div className="site-container cart-page">
      <div className="cart-head">
        <div><ol className="checkout-steps" aria-label="Progression"><li>Panier</li><li aria-current="step">Informations</li><li>Paiement</li></ol><h1 className="cart-title">Finaliser ma commande</h1></div>
      </div>
      <div className="cart-layout">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <p className="purchase-control-label">Vos coordonnées de livraison</p>
          <div className="checkout-grid">
            {FIELDS.map(f => {
              const err = touched[f.key] ? errors[f.key] : undefined;
              return <div key={f.key} className={f.wide ? "checkout-field checkout-wide" : "checkout-field"}>
                <Label htmlFor={`co-${f.key}`}>{f.label}{f.optional ? <span className="text-muted-foreground"> (optionnel)</span> : null}</Label>
                <Input id={`co-${f.key}`} name={f.key} type={f.type ?? "text"} inputMode={f.inputMode} autoComplete={f.autoComplete} value={customer[f.key]} aria-invalid={!!err} aria-describedby={err ? `co-${f.key}-err` : undefined}
                  onChange={e => update(f.key, e.target.value)} onBlur={() => setTouched(t => ({ ...t, [f.key]: true }))} />
                {err && <p id={`co-${f.key}-err`} className="checkout-error">{err}</p>}
              </div>;
            })}
            <div className="checkout-field checkout-wide">
              <Label htmlFor="co-country">Pays</Label>
              <select id="co-country" autoComplete="country" className="checkout-select" value={customer.country} onChange={e => update("country", e.target.value)}>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}</select>
            </div>
          </div>
          <Button type="submit" variant="premium" size="lg" className="checkout-submit" disabled={!canContinue}>Continuer vers le paiement<ArrowRight className="h-4 w-4" /></Button>
          {!formValid && <p className="text-xs text-muted-foreground">Complétez les champs obligatoires pour continuer.</p>}
          <p className="checkout-secure"><LockKeyhole className="h-3.5 w-3.5" />Le paiement se fera à l’étape suivante, sur une page de paiement sécurisée dédiée. Aucun paiement n’est demandé ici.</p>
        </form>
        <aside className="cart-summary" aria-label="Récapitulatif">
          <p className="purchase-control-label">Récapitulatif</p>
          <ul className="checkout-lines">{lines.map((line, i) => <SummaryLine key={line.lineId} line={line} index={i + 1} demo={data.media["demo_photo"]?.url ?? demoPhoto} priced={priced.get(line.lineId)} loading={quoteQuery.isLoading} />)}</ul>
          <div className="cart-summary-row text-muted-foreground"><span>Livraison</span><span className="text-right">{delivery}</span></div>
          <div className="cart-summary-total"><span>Total</span><span className="tabular-nums" data-testid="checkout-total">{quoteQuery.data ? formatPriceCents(quoteQuery.data.totalCents) : "…"}</span></div>
          {quoteQuery.isError && <p role="alert" className="checkout-error">Les prix n’ont pas pu être vérifiés. <button type="button" className="underline" onClick={() => quoteQuery.refetch()}>Réessayer</button></p>}
          {quoteQuery.data && !quoteQuery.data.allAvailable && <p role="alert" className="checkout-alert"><AlertTriangle className="h-4 w-4 shrink-0" />Un modèle de votre panier n’est plus disponible. <Link to="/panier" className="underline">Modifier mon panier</Link></p>}
          <div className="purchase-reassurance"><span><Truck />{text(data.content, "reassurance_delivery")}</span><span><LockKeyhole />{text(data.content, "reassurance_privacy")}</span></div>
        </aside>
      </div>
    </div>
    <Dialog open={!!result} onOpenChange={open => { if (!open) setResult(undefined); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogTitle className="font-serif text-3xl">{result?.ok ? "Informations validées." : "Commande à vérifier"}</DialogTitle>
        <DialogDescription>{result?.ok ? `Total vérifié : ${formatPriceCents(result.totalCents ?? 0)}. L’étape de paiement sera la prochaine : elle ouvrira très bientôt. Vos informations et votre panier restent enregistrés.` : result?.message}</DialogDescription>
        {result?.ok ? <Button variant="premium" onClick={() => setResult(undefined)}>Compris</Button> : <Button variant="premium" asChild><Link to="/panier">Retour au panier</Link></Button>}
      </DialogContent>
    </Dialog>
  </main>;
}

function SummaryLine({ line, index, demo, priced, loading }: { line: CartLine; index: number; demo: string; priced?: { available: boolean; amountCents?: number; modelName?: string } | undefined; loading: boolean }) {
  const photo = usePhotoUrl(line.photoId);
  const unavailable = priced && !priced.available;
  return <li className="checkout-line" data-testid="checkout-line">
    <img src={photo ?? demo} alt={`Photo du cadre ${index}`} className="checkout-thumb" />
    <div className="min-w-0"><p className="text-xs text-muted-foreground">Cadre {index}</p><p className="truncate text-sm">{priced?.modelName ?? line.modelName}</p>{unavailable && <p className="checkout-error">Modèle indisponible</p>}</div>
    <p className="tabular-nums text-sm">{loading || !priced ? "…" : priced.available && priced.amountCents !== undefined ? formatPriceCents(priced.amountCents) : "—"}</p>
  </li>;
}
