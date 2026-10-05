const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

/** Renders nothing with a live token; warns in test mode or when unconfigured. */
export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full border-b border-red-300 bg-red-100 px-4 py-2 text-center text-sm text-red-800">
        Le paiement en production n’est pas configuré. Terminez la mise en production des paiements dans votre projet Lovable pour accepter de vrais paiements.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full border-b border-orange-300 bg-orange-100 px-4 py-2 text-center text-sm text-orange-800">
        Les paiements effectués dans l’aperçu sont en mode test — aucun argent réel n’est débité.
      </div>
    );
  }
  return null;
}
