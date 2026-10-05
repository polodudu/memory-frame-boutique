import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Re-prices cart lines from the product source; browser prices are ignored. Used by the future checkout. */
export const quoteCart = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ lines: z.array(z.object({ lineId: z.string().min(1).max(64), modelId: z.string().min(1).max(64) })).min(1).max(20) }).parse(data))
  .handler(async ({ data }) => {
    const { getCheckoutPrice } = await import("@/lib/storefront.server");
    const lines = await Promise.all(data.lines.map(async line => {
      try { return { lineId: line.lineId, available: true as const, ...(await getCheckoutPrice(line.modelId)) }; }
      catch { return { lineId: line.lineId, available: false as const, modelId: line.modelId }; }
    }));
    const totalCents = lines.reduce((sum, l) => sum + (l.available ? l.amountCents : 0), 0);
    return { lines, totalCents, currency: "EUR", allAvailable: lines.every(l => l.available) };
  });
