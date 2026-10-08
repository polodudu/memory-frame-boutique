import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOrderStatus, type OrderStatusResult } from "@/lib/payments.functions";
import { getStripeEnvironment } from "@/lib/stripe";
import { formatPriceCents } from "@/lib/storefront";

export const Route = createFileRoute("/commande/retour")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    ...(typeof search["session_id"] === "string" ? { session_id: search["session_id"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Confirmation de commande — Memory Frame" },
    { name: "description", content: "Confirmation de votre commande Memory Frame." },
    { property: "og:title", content: "Confirmation de commande — Memory Frame" },
    { property: "og:description", content: "Confirmation de votre commande Memory Frame." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ReturnPage,
});

const CART_KEY = "mf-cart-v1";

function ReturnPage() {
  const { session_id: sessionId } = Route.useSearch();
  const fetchStatus = useServerFn(getOrderStatus);
  const [result, setResult] = useState<OrderStatusResult>();
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const res = await fetchStatus({ data: { sessionId, environment: getStripeEnvironment() } });
        if (!alive) return;
        setResult(res);
        if ("status" in res && res.status === "paid") {
          // Payment confirmed: the cart becomes orders, clear it once.
          try { localStorage.removeItem(CART_KEY); } catch { /* ignore */ }
          return;
        }
        if ("status" in res && res.status === "processing" && attempts < 10) {
          timer = setTimeout(() => setAttempts(a => a + 1), 2000);
        }
      } catch {
        if (alive) setResult({ error: "Impossible de vérifier le paiement pour le moment." });
      }
    };
    void poll();
    return () => { alive = false; clearTimeout(timer); };
  }, [sessionId, attempts, fetchStatus]);

  const paid = result && "status" in result && result.status === "paid";
  const open = result && "status" in result && result.status === "open";

  return <main className="purchase-page">
    <header className="purchase-header site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
      <Link to="/" className="brand-mark min-w-0">Memory Frame<span className="purchase-brand-dot">.</span></Link>
    </header>
    <div className="site-container cart-page" style={{ maxWidth: "40rem" }}>
      {!sessionId && <>
        <h1 className="cart-title">Session introuvable</h1>
        <p className="text-sm text-muted-foreground">Aucune session de paiement n’est associée à cette page.</p>
        <Button variant="premium" asChild className="mt-6"><Link to="/panier">Retour au panier</Link></Button>
      </>}
      {sessionId && !result && <div className="flex items-center gap-3 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Vérification de votre paiement…</div>}
      {result && "error" in result && <>
        <h1 className="cart-title">Vérification impossible</h1>
        <p className="text-sm text-muted-foreground">{result.error}</p>
        <Button variant="premium" className="mt-6" onClick={() => { setResult(undefined); setAttempts(a => a + 1); }}><RotateCcw className="h-4 w-4" />Réessayer</Button>
      </>}
      {result && "status" in result && result.status === "processing" && <div className="flex items-center gap-3 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Votre paiement est confirmé, nous préparons votre commande…</div>}
      {open && <>
        <h1 className="cart-title">Paiement non abouti</h1>
        <p className="text-sm text-muted-foreground">Le paiement a été interrompu ou annulé. Votre panier est conservé : vous pouvez reprendre le paiement quand vous le souhaitez.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="premium" asChild><Link to="/commande">Retourner au paiement</Link></Button>
          <Button variant="outline" asChild><Link to="/panier"><ArrowLeft className="h-4 w-4" />Retour au panier</Link></Button>
        </div>
      </>}
      {paid && <>
        <p className="purchase-control-label flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />Paiement confirmé</p>
        <h1 className="cart-title">Merci pour votre commande.</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {result.frames.length > 1 ? "Vos commandes" : "Votre commande"}{" "}
          <strong className="text-foreground">{result.frames.map(f => f.orderNumber).join(", ")}</strong>{" "}
          {result.frames.length > 1 ? "sont enregistrées" : "est enregistrée"} pour un total de{" "}
          <strong className="text-foreground">{formatPriceCents(result.totalCents, result.currency)}</strong>.
          {result.email ? ` Un e-mail de confirmation sera envoyé à ${result.email}.` : ""}
        </p>
        <div className="mt-6 space-y-4">
          {result.frames.map(f => (
            <div key={f.orderNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{f.modelName}{f.sizeLabel ? ` · ${f.sizeLabel}` : ""}</p>
                <p className="text-xs text-muted-foreground">{f.orderNumber} · {formatPriceCents(f.amountCents, result.currency)}</p>
              </div>
              {f.personalizationUrl
                ? <Button variant="premium" size="sm" asChild><a href={f.personalizationUrl} target="_blank" rel="noopener noreferrer">Personnaliser mon souvenir</a></Button>
                : <span className="text-xs text-muted-foreground">Lien de personnalisation en préparation…</span>}
            </div>
          ))}
        </div>
        <Button variant="outline" asChild className="mt-6"><Link to="/">Retour à la boutique</Link></Button>
      </>}
    </div>
  </main>;
}
