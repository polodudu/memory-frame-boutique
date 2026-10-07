import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Admin-only manual retry for a frame whose memory could not be provisioned
 * at payment time (temporary outage, secret configured afterwards…).
 * Safe to call repeatedly: provisioning is idempotent per order line.
 */
export const retryProvisioning = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { provisionOrderMemory } = await import("@/lib/connect-provisioning.server");
    const result = await provisionOrderMemory(data.orderId);
    if (result.ok) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: row } = await supabaseAdmin.from("orders").select("stripe_checkout_session_id").eq("id", data.orderId).single();
      if (row?.stripe_checkout_session_id) {
        const { sendOrderConfirmation } = await import("@/lib/order-email.server");
        await sendOrderConfirmation(row.stripe_checkout_session_id);
      }
    }
    return result;
  });
