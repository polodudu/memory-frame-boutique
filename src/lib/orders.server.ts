import { provisionOrderMemory } from "@/lib/connect-provisioning.server";

type OrderLine = { m: string; n: string; s?: string | null; sl?: string | null; a: number; p: string | null };

/**
 * Creates the definitive orders for a paid checkout session.
 * Idempotent: a session already present in orders is skipped (Stripe retries,
 * and both the webhook and the return page may fulfill the same session).
 * Only call this with a server-verified paid session.
 */
export async function fulfillSession(session: {
  id: string;
  payment_status?: string;
  currency?: string | null;
  customer_email?: string | null;
  payment_intent?: string | { id: string } | null;
  metadata?: Record<string, string> | null;
}) {
  if (session.payment_status === "unpaid") return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: existing } = await supabaseAdmin
    .from("orders")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .limit(1);
  if (existing?.length) return;

  const meta = session.metadata ?? {};
  let lines: OrderLine[] = [];
  try {
    const count = Number(meta["line_count"] ?? 0);
    lines = count > 0
      ? Array.from({ length: count }, (_, i) => JSON.parse(meta[`line_${i}`] ?? "null") as OrderLine).filter(Boolean)
      : JSON.parse(meta["lines_json"] ?? "[]"); // sessions created before per-line metadata
  } catch { lines = []; }
  if (!lines.length) {
    console.error("checkout session without lines_json", session.id);
    return;
  }

  const rows = lines.map(line => ({
    customer_name: meta["customer_name"] ?? null,
    customer_email: meta["customer_email"] ?? session.customer_email ?? null,
    customer_phone: meta["customer_phone"] ?? null,
    shipping_address: meta["shipping_address"] ?? null,
    frame_model_id: line.m,
    model_name: line.n,
    frame_size_id: line.s ?? null,
    size_label: line.sl ?? null,
    amount_cents: line.a,
    currency: (session.currency ?? "eur").toUpperCase(),
    photo_path: line.p,
    status: "paid" as const,
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
  }));

  const { data: inserted, error } = await supabaseAdmin.from("orders").insert(rows).select("id");
  if (error) {
    console.error("Failed to insert orders for session", session.id, error.message);
    return;
  }

  // Payment is confirmed and orders exist: provision one memory per frame.
  // Failures are isolated per line and retried later — the order is never lost.
  for (const row of inserted ?? []) {
    try { await provisionOrderMemory(row.id); }
    catch (e) { console.error("Provisioning trigger failed for order row", row.id, e instanceof Error ? e.message : "error"); }
  }

  const { sendOrderConfirmation } = await import("@/lib/order-email.server");
  await sendOrderConfirmation(session.id);
}
