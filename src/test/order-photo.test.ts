import { beforeEach, describe, expect, it, vi } from "vitest";

const { signed, from } = vi.hoisted(() => ({ signed: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { storage: { from } } }));
import { getOrderPhotoDownload } from "@/features/admin/order-photo";

describe("Original order photo download", () => {
  beforeEach(() => { vi.clearAllMocks(); from.mockReturnValue({ createSignedUrl: signed }); });
  it("requests the original stored file as an expiring attachment without conversion", async () => {
    signed.mockResolvedValue({ data: { signedUrl: "https://example.test/original" }, error: null });
    await expect(getOrderPhotoDownload({ photo_path: "checkout/line.png", order_number: "MF-1010" })).resolves.toBe("https://example.test/original");
    expect(from).toHaveBeenCalledWith("order-photos");
    expect(signed).toHaveBeenCalledWith("checkout/line.png", 60, { download: "MF-1010-photo-originale.png" });
  });
  it("does not request a file for an order without a photo", async () => {
    await expect(getOrderPhotoDownload({ photo_path: null, order_number: "MF-1002" })).rejects.toThrow();
    expect(from).not.toHaveBeenCalled();
  });
  it("does not return a download when storage refuses access", async () => {
    signed.mockResolvedValue({ data: null, error: { message: "Denied" } });
    await expect(getOrderPhotoDownload({ photo_path: "checkout/line.jpg", order_number: "MF-1010" })).rejects.toThrow();
  });
});