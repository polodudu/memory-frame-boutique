import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { customerSchema } from "@/lib/checkout";

const linesSchema = z.array(z.object({ lineId: z.string().min(1).max(64), modelId: z.string().min(1).max(64), sizeId: z.string().uuid().nullable().optional() })).min(1).max(20);

async function priceLines(lines: z.infer<typeof linesSchema>) {
  const { getCheckoutPrice } = await import("@/lib/storefront.server");
  const priced = await Promise.all(lines.map(async line => {
    try { return { lineId: line.lineId, available: true as const, ...(await getCheckoutPrice(line.modelId, line.sizeId ?? null)) }; }
    catch { return { lineId: line.lineId, available: false as const, modelId: line.modelId }; }
  }));
  const totalCents = priced.reduce((sum, l) => sum + (l.available ? l.amountCents : 0), 0);
  return { lines: priced, totalCents, currency: "EUR", allAvailable: priced.every(l => l.available) };
}

/** Re-prices cart lines from the product source; browser prices are ignored. */
export const quoteCart = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ lines: linesSchema }).parse(data))
  .handler(async ({ data }) => priceLines(data.lines));

/**
 * Validates customer details + re-quotes every line server-side and returns the
 * payload the Stripe step will consume. Nothing is persisted and no order is created.
 */
export const prepareCheckout = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ customer: customerSchema, lines: linesSchema }).parse(data))
  .handler(async ({ data }) => {
    const quote = await priceLines(data.lines);
    if (!quote.allAvailable) return { ok: false as const, reason: "unavailable" as const, quote };
    return {
      ok: true as const,
      checkout: {
        customer: data.customer,
        items: quote.lines.flatMap(l => l.available ? [{ lineId: l.lineId, modelId: l.modelId, modelName: l.modelName, sizeId: l.sizeId, sizeLabel: l.sizeLabel, amountCents: l.amountCents, currency: l.currency }] : []),
        totalCents: quote.totalCents,
        currency: quote.currency,
        preparedAt: new Date().toISOString(),
      },
    };
  });
