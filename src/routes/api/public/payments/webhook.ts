import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

type OrderLine = { m: string; n: string; a: number; p: string | null };

/**
 * Creates the definitive orders only after a confirmed payment.
 * Idempotent: a session already present in orders is skipped (Stripe retries).
 */
async function handleCheckoutCompleted(session: any) {
  if (session.payment_status === "unpaid") return; // delayed methods settle later
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: existing } = await supabaseAdmin
    .from("orders")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .limit(1);
  if (existing?.length) return;

  const meta = session.metadata ?? {};
  let lines: OrderLine[] = [];
  try { lines = JSON.parse(meta.lines_json ?? "[]"); } catch { lines = []; }
  if (!lines.length) {
    console.error("checkout.session.completed without lines_json", session.id);
    return;
  }

  const rows = lines.map(line => ({
    customer_name: meta.customer_name ?? null,
    customer_email: meta.customer_email ?? session.customer_email ?? null,
    customer_phone: meta.customer_phone ?? null,
    shipping_address: meta.shipping_address ?? null,
    frame_model_id: line.m,
    model_name: line.n,
    amount_cents: line.a,
    currency: (session.currency ?? "eur").toUpperCase(),
    photo_path: line.p,
    status: "paid" as const,
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
  }));

  const { error } = await supabaseAdmin.from("orders").insert(rows);
  if (error) console.error("Failed to insert orders for session", session.id, error.message);
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object);
      break;
    case "checkout.session.async_payment_succeeded":
      await handleCheckoutCompleted(event.data.object);
      break;
    case "checkout.session.async_payment_failed":
      console.log("Delayed payment failed for session", event.data.object?.id);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
