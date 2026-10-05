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
    return provisionOrderMemory(data.orderId);
  });
