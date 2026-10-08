import { formatPriceCents } from "@/lib/storefront";

/**
 * Sends the single order confirmation email for a paid checkout session.
 * Idempotent: an atomic pending|failed → sending transition in
 * order_confirmation_emails guarantees one email per order, whatever the
 * number of webhook replays, page refreshes or retries. Never throws.
 */
export async function sendOrderConfirmation(sessionId: string): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("order_number, customer_name, customer_email, shipping_address, model_name, size_label, amount_cents, currency, memory_personalization_url, status, created_at")
      .eq("stripe_checkout_session_id", sessionId)
      .order("created_at");
    if (!orders?.length || orders.some(o => o.status === "pending")) return;
    // Wait until every frame has its private link (sent on a later check).
    if (orders.some(o => !o.memory_personalization_url)) return;
    const email = orders[0]!.customer_email;
    if (!email) return;

    await supabaseAdmin.from("order_confirmation_emails").upsert({ stripe_checkout_session_id: sessionId }, { onConflict: "stripe_checkout_session_id", ignoreDuplicates: true });
    const { data: locked } = await supabaseAdmin
      .from("order_confirmation_emails")
      .update({ status: "sending", updated_at: new Date().toISOString() })
      .eq("stripe_checkout_session_id", sessionId)
      .in("status", ["pending", "failed"])
      .select("stripe_checkout_session_id");
    if (!locked?.length) return; // already sent or being sent

    const currency = orders[0]!.currency;
    try {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      const res = await sendTemplateEmail("order-confirmation", email, {
        idempotencyKey: `order-confirmation-${sessionId}`,
        templateData: {
          orderNumber: orders.map(o => o.order_number).join(", "),
          customerName: orders[0]!.customer_name?.split(" ")[0] ?? undefined,
          total: formatPriceCents(orders.reduce((s, o) => s + o.amount_cents, 0), currency),
          shippingAddress: orders[0]!.shipping_address ?? undefined,
          frames: orders.map(o => ({ modelName: o.model_name, size: o.size_label ?? undefined, price: formatPriceCents(o.amount_cents, currency), personalizationUrl: o.memory_personalization_url })),
        },
      });
      await supabaseAdmin.from("order_confirmation_emails").update(res.sent
        ? { status: "sent", sent_at: new Date().toISOString(), last_error: null, updated_at: new Date().toISOString() }
        : { status: "sent", last_error: "recipient_suppressed", updated_at: new Date().toISOString() },
      ).eq("stripe_checkout_session_id", sessionId);
    } catch (e) {
      const msg = e instanceof Error ? e.message.slice(0, 300) : "send failed";
      console.error("Order confirmation email failed", sessionId, msg);
      await supabaseAdmin.from("order_confirmation_emails").update({ status: "failed", last_error: msg, updated_at: new Date().toISOString() }).eq("stripe_checkout_session_id", sessionId);
    }
  } catch (e) {
    console.error("sendOrderConfirmation error", e instanceof Error ? e.message : e);
  }
}
