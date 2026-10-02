import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const previewInput = z.object({
  frameId: z.enum(["oak", "black", "white", "walnut"]),
  fileName: z.string().max(180).optional(),
  fileType: z.enum(["image/jpeg", "image/png"]).optional(),
});

export const createPreviewSession = createServerFn({ method: "POST" })
  .inputValidator((data) => previewInput.parse(data))
  .handler(async ({ data }) => {
    const appUrl = process.env["MEMORY_FRAME_APP_URL"];
    const endpoint = process.env["MEMORY_FRAME_PREVIEW_ENDPOINT"];
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    if (!endpoint) {
      return {
        mode: "local" as const,
        url: `${appUrl ?? "/"}#demo-souvenir`,
        expiresAt,
        persistent: false,
      };
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, ttlSeconds: 1200, persistent: false }),
      });
      if (!response.ok) throw new Error("Preview provider unavailable");
      const result = z.object({ url: z.string().url() }).parse(await response.json());
      return { mode: "remote" as const, url: result.url, expiresAt, persistent: false };
    } catch {
      return {
        mode: "local" as const,
        url: `${appUrl ?? "/"}#demo-souvenir`,
        expiresAt,
        persistent: false,
      };
    }
  });