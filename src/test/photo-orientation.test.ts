import { describe, expect, it } from "vitest";
import { getPhotoOrientation } from "@/lib/photo-orientation";
import { getPreviewScene } from "@/config/frame-preview";
import { FRAME_MODELS } from "@/config/store";

describe("Full-bleed frame preview", () => {
  it("detects landscape, portrait and square images", () => {
    expect(getPhotoOrientation(1600, 900)).toBe("landscape");
    expect(getPhotoOrientation(900, 1600)).toBe("portrait");
    expect(getPhotoOrientation(1000, 1000)).toBe("square");
  });
  it("keeps the same room for every finish and orientation", () => {
    const room = getPreviewScene("oak", "landscape").image;
    for (const model of FRAME_MODELS) {
      for (const orientation of ["landscape", "portrait", "square"] as const) {
        const scene = getPreviewScene(model.id, orientation);
        expect(scene.image).toBe(room);
        expect(scene.frameOverlay?.image).toContain(model.id);
        expect(scene.photoQuad[0][0]).toBeGreaterThan(scene.frameOverlay?.left ?? 0);
      }
    }
  });
});