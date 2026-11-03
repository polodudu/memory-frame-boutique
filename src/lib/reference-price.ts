/** Reference prices are presentation-only; they never change the selling price. */
export function referenceOffer(model: { priceCents: number; referencePriceCents?: number | null }, size?: { surchargeCents: number }) {
  const reference = model.referencePriceCents;
  if (reference == null || !Number.isInteger(reference) || reference <= model.priceCents) return null;
  const surcharge = size?.surchargeCents ?? 0;
  const referenceCents = reference + surcharge;
  const sellingCents = model.priceCents + surcharge;
  const percent = Math.floor(((referenceCents - sellingCents) * 100) / referenceCents);
  return { referenceCents, percent };
}

/** Empty removes the offer; invalid amounts are rejected rather than silently rounded. */
export function parseReferencePrice(value: string, sellingCents: number): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!normalized) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) throw new Error("Saisissez un prix de référence avec au plus deux décimales.");
  const cents = Math.round(Number(normalized) * 100);
  if (cents <= sellingCents || cents > 1000000) throw new Error("Le prix de référence doit dépasser le prix de vente et ne pas dépasser 10 000 €.");
  return cents;
}