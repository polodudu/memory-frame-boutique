import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { customerSchema } from "@/lib/checkout";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";

const envSchema = z.enum(["sandbox", "live"]);
const linesSchema = z.array(z.object({
  lineId: z.string().min(1).max(64),
  modelId: z.string().min(1).max(64),
  sizeId: z.string().uuid().nullable().optional(),
  photoPath: z.string().max(200).nullable(),
})).min(1).max(20);

type CheckoutResult = { clientSecret: string } | { error: string };

/**
 * Uploads one cart-line photo to the private order-photos bucket so paid
 * orders keep their photo server-side. Sent as base64 JSON (not multipart):
 * the global function middleware breaks the multipart boundary of FormData.
 */
export const uploadOrderPhoto = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({
    checkoutId: z.string().regex(/^[a-zA-Z0-9_-]{8,64}$/),
    lineId: z.string().regex(/^[a-zA-Z0-9_-]{8,64}$/),
    contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", ""]),
    base64: z.string().min(1).max(21 * 1024 * 1024),
  }).parse(data))
  .handler(async ({ data }) => {
    const bytes = Uint8Array.from(atob(data.base64), c => c.charCodeAt(0));
    if (bytes.byteLength === 0 || bytes.byteLength > 15 * 1024 * 1024) throw new Error("Photo invalide");
    const type = data.contentType || "image/jpeg";
    const file = new Blob([bytes], { type });
    const { checkoutId, lineId } = data;
    const ext = type === "image/png" ? "png" : "jpg";
    const path = `${checkoutId}/${lineId}.${ext}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage.from("order-photos").upload(path, file, { contentType: file.type, upsert: true });
    if (error) throw new Error("L’envoi de la photo a échoué");
    return { path };
  });

/**
 * Validates customer + re-quotes every line from the product source (browser
 * prices are never trusted), then creates an embedded Stripe checkout session.
 * No order row is created here — orders are written by the webhook only after
 * the payment is confirmed.
 */
export const createOrderCheckout = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({
    customer: customerSchema,
    lines: linesSchema,
    checkoutId: z.string().regex(/^[a-zA-Z0-9_-]{8,64}$/),
    returnUrl: z.string().url().max(500),
    environment: envSchema,
  }).parse(data))
  .handler(async ({ data }): Promise<CheckoutResult> => {
    try {
      const { getCheckoutPrice } = await import("@/lib/storefront.server");
      const priced = await Promise.all(data.lines.map(async line => {
        try { return { ...line, ...(await getCheckoutPrice(line.modelId, line.sizeId ?? null)) }; }
        catch { return null; }
      }));
      if (priced.some(l => !l)) return { error: "Un modèle de votre panier n’est plus disponible. Retournez au panier pour le modifier." };
      const items = priced as NonNullable<(typeof priced)[number]>[];

      const stripe = createStripeClient(data.environment);
      const c = data.customer;
      const shippingAddress = [c.address1, c.address2, `${c.postalCode} ${c.city}`, c.country].filter(Boolean).join(", ");
      // Stripe metadata values are capped at 500 chars: one compact key per line.
      const lineMeta = Object.fromEntries(items.map((l, i) => [`line_${i}`, JSON.stringify({ m: l.modelId, n: l.modelName.slice(0, 80), s: l.sizeId, sl: l.sizeLabel?.slice(0, 60) ?? null, a: l.amountCents, p: l.photoPath })]));
      if (Object.values(lineMeta).some(v => v.length > 490)) return { error: "Une ligne de votre panier n’a pas pu être préparée." };

      const session = await stripe.checkout.sessions.create({
        line_items: items.map(l => ({
          price_data: {
            currency: l.currency.toLowerCase(),
            product_data: { name: `Memory Frame — ${l.modelName}${l.sizeLabel ? ` · ${l.sizeLabel}` : ""}`, tax_code: "txcd_99999999" },
            unit_amount: l.amountCents,
          },
          quantity: 1,
        })),
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer_email: c.email,
        automatic_tax: { enabled: true },
        payment_intent_data: { description: "Memory Frame personnalisé" },
        metadata: {
          checkout_id: data.checkoutId,
          customer_name: `${c.firstName} ${c.lastName}`.slice(0, 200),
          customer_email: c.email.slice(0, 200),
          customer_phone: c.phone.slice(0, 40),
          shipping_address: shippingAddress.slice(0, 490),
          line_count: String(items.length),
          ...lineMeta,
        },
      });
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

export type OrderStatusResult =
  | { status: "paid"; totalCents: number; currency: string; email: string; frames: { orderNumber: string; modelName: string; sizeLabel: string | null; amountCents: number; personalizationUrl: string | null }[] }
  | { status: "open" | "processing" }
  | { error: string };

/** Return-page status: reads the Stripe session, then the orders the webhook wrote. */
export const getOrderStatus = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ sessionId: z.string().regex(/^cs_[a-zA-Z0-9_]+$/), environment: envSchema }).parse(data))
  .handler(async ({ data }): Promise<OrderStatusResult> => {
    try {
      const stripe = createStripeClient(data.environment);
      const session = await stripe.checkout.sessions.retrieve(data.sessionId);
      if (session.payment_status === "unpaid" && session.status === "open") return { status: "open" };
      if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return { status: "processing" };

      // Payment confirmed server-side via Stripe: fulfill now (idempotent).
      // The webhook does the same on deployed URLs; this also covers local
      // preview where the registered webhook cannot reach the dev server.
      const { fulfillSession } = await import("@/lib/orders.server");
      await fulfillSession(session);

      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      let { data: orders } = await supabaseAdmin
        .from("orders")
        .select("id, order_number, model_name, size_label, amount_cents, currency, memory_id, memory_personalization_url")
        .eq("stripe_checkout_session_id", session.id);
      if (!orders?.length) return { status: "processing" };

      // Best-effort retry for frames whose memory is not provisioned yet
      // (temporary Connect outage or secret configured after the payment).
      const pending = orders.filter(o => !o.memory_id);
      if (pending.length) {
        const { provisionOrderMemory } = await import("@/lib/connect-provisioning.server");
        await Promise.all(pending.map(o => provisionOrderMemory(o.id).catch(() => ({ ok: false }))));
        const refreshed = await supabaseAdmin
          .from("orders")
          .select("id, order_number, model_name, size_label, amount_cents, currency, memory_id, memory_personalization_url")
          .eq("stripe_checkout_session_id", session.id);
        orders = refreshed.data ?? orders;
      }

      // Sends only once per order (no-op when already sent or links missing).
      const { sendOrderConfirmation } = await import("@/lib/order-email.server");
      await sendOrderConfirmation(session.id);

      return {
        status: "paid",
        totalCents: orders.reduce((s, o) => s + o.amount_cents, 0),
        currency: orders[0]?.currency ?? "EUR",
        email: session.customer_email ?? session.metadata?.["customer_email"] ?? "",
        frames: orders.map(o => ({
          orderNumber: o.order_number,
          modelName: o.model_name,
          sizeLabel: o.size_label,
          amountCents: o.amount_cents,
          personalizationUrl: o.memory_personalization_url,
        })),
      };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
