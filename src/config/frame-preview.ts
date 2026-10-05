import room from "@/assets/scene-room-clean.jpg";
import oakPortrait from "@/assets/frame-oak-portrait.png";
import oakLandscape from "@/assets/frame-oak-landscape.png";
import blackPortrait from "@/assets/frame-black-portrait.png";
import blackLandscape from "@/assets/frame-black-landscape.png";
import whitePortrait from "@/assets/frame-white-portrait.png";
import whiteLandscape from "@/assets/frame-white-landscape.png";
import walnutPortrait from "@/assets/frame-walnut-portrait.png";
import walnutLandscape from "@/assets/frame-walnut-landscape.png";
import type { FrameFinish, FrameScene } from "@/config/store";
import type { PhotoOrientation } from "@/lib/photo-orientation";

const rails = {
  oak: { portrait: oakPortrait, landscape: oakLandscape },
  black: { portrait: blackPortrait, landscape: blackLandscape },
  white: { portrait: whitePortrait, landscape: whiteLandscape },
  walnut: { portrait: walnutPortrait, landscape: walnutLandscape },
};

/** Fixed room and standing position; only the photographed frame and photo change. */
export function getPreviewScene(finish: FrameFinish, orientation: PhotoOrientation): FrameScene {
  const portrait = orientation === "portrait";
  const originalPlacement = portrait
    ? { left: 27, top: 21.5, width: 50, height: 49.87 }
    : { left: 17, top: 37.97, width: 68, height: 43.4 };
  const scale = 0.8096;
  const placement = {
    left: originalPlacement.left + originalPlacement.width * (1 - scale) / 2,
    top: originalPlacement.top + originalPlacement.height * (1 - scale) / 2,
    width: originalPlacement.width * scale,
    height: originalPlacement.height * scale,
  };
  const opening = portrait
    ? { left: 5.6, top: 4.3, right: 94.8, bottom: 95.8 }
    : { left: 4.2, top: 5.2, right: 95.7, bottom: 94.4 };
  const x = (value: number) => placement.left + placement.width * value / 100;
  const y = (value: number) => placement.top + placement.height * value / 100;
  return {
    image: room, width: 1200, height: 1504, objectPosition: "50% 50%",
    photoQuad: [[x(opening.left), y(opening.top)], [x(opening.right), y(opening.top)], [x(opening.right), y(opening.bottom)], [x(opening.left), y(opening.bottom)]],
    frameOverlay: { image: rails[finish][portrait ? "portrait" : "landscape"], ...placement },
    orientation,
  };
}