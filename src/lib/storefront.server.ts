import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export function createPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Signs only paths referenced by public CMS rows (private bucket). */
export async function signMediaPaths(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.storage.from("shop-media").createSignedUrls(paths, 60 * 60 * 24 * 7);
  return Object.fromEntries((data ?? []).filter(d => d.signedUrl && d.path).map(d => [d.path as string, d.signedUrl as string]));
}

/**
 * Future Stripe checkout: always resolve the charged amount from the database,
 * never from a browser-supplied price.
 */
export async function getCheckoutPrice(modelId: string) {
  const { data, error } = await createPublicClient().from("frame_models").select("id, name, price_cents, currency").eq("id", modelId).eq("active", true).maybeSingle();
  if (error || !data) throw new Error("Modèle indisponible");
  return { modelId: data.id, modelName: data.name, amountCents: data.price_cents, currency: data.currency };
}
