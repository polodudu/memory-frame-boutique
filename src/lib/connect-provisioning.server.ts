import { createHmac } from "crypto";

const CONNECT_PROVISION_URL = "https://memory-frame-connect.lovable.app/api/public/integrations/memories/provision";
const TIMEOUT_MS = 10_000;

type ProvisionableOrder = {
  id: string;
  order_number: string;
  customer_name: string | null;
  frame_model_id: string;
  model_name: string;
  photo_path: string | null;
  memory_id: string | null;
};

type ConnectResponse = {
  memoryId?: string;
  publicSlug?: string;
  publicUrl?: string;
  personalizationUrl?: string;
  status?: string;
  created?: boolean;
};

/**
 * Provisions one memory in Memory Frame Connect for one paid order line.
 * Server-only: the shared secret never leaves the backend.
 * Idempotent: an order that already has a memory_id is skipped, and Connect
 * deduplicates on externalOrderItemId. Failures never lose the order — the
 * row keeps memory_status 'a_provisionner' / 'echec' for a later safe retry.
 */
export async function provisionOrderMemory(orderId: string): Promise<{ ok: boolean }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("id, order_number, customer_name, frame_model_id, model_name, photo_path, memory_id, status")
    .eq("id", orderId)
    .single();
  if (!order) return { ok: false };
  const o = order as ProvisionableOrder & { status: string };

  // Never provision before a server-verified payment; never provision twice.
  if (o.status !== "paid") return { ok: false };
  if (o.memory_id) return { ok: true };

  const secret = process.env["MEMORY_FRAME_SHOP_SECRET"];
  if (!secret) {
    // Shared secret not configured yet: keep the order, retry later.
    console.warn("MEMORY_FRAME_SHOP_SECRET missing — provisioning deferred for order", o.order_number);
    return { ok: false };
  }

  const body = JSON.stringify({
    externalOrderId: o.order_number,
    externalOrderItemId: o.id,
    modelId: o.frame_model_id,
    modelName: o.model_name,
    title: `Memory Frame ${o.model_name}${o.customer_name ? ` — ${o.customer_name}` : ""}`,
    initialPhotoReference: o.photo_path,
  });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");

  let result: ConnectResponse;
  try {
    const res = await fetch(CONNECT_PROVISION_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-memory-timestamp": timestamp,
        "x-memory-signature": `sha256=${signature}`,
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    result = (await res.json()) as ConnectResponse;
  } catch (e) {
    console.error("Memory Frame Connect provisioning failed for order", o.order_number, e instanceof Error ? e.message : "error");
    await supabaseAdmin.from("orders").update({ memory_status: "echec" }).eq("id", o.id).is("memory_id", null);
    return { ok: false };
  }

  if (!result.memoryId || !result.publicUrl || !result.personalizationUrl) {
    console.error("Memory Frame Connect provisioning: incomplete response for order", o.order_number);
    await supabaseAdmin.from("orders").update({ memory_status: "echec" }).eq("id", o.id).is("memory_id", null);
    return { ok: false };
  }

  await supabaseAdmin.from("orders").update({
    memory_id: result.memoryId,
    memory_public_url: result.publicUrl,
    memory_personalization_url: result.personalizationUrl,
    memory_status: "provisionne",
  }).eq("id", o.id).is("memory_id", null);
  return { ok: true };
}
