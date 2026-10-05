import { useEffect, useRef, useState, type ReactNode } from "react";

import type { FrameScene as FrameSceneConfig } from "@/config/store";
import { quadToMatrix3d, type Point } from "@/lib/perspective";
import { cn } from "@/lib/utils";

type Props = {
  scene: FrameSceneConfig;
  photoUrl: string;
  photoAlt: string;
  sceneAlt: string;
  priority?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Layered in-situ mockup: fixed room → full-bleed photo → photographed frame rails. */
export function FrameScene({ scene, photoUrl, photoAlt, sceneAlt, priority, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  let layerStyle: React.CSSProperties = { opacity: 0 };
  if (size) {
    const pts = scene.photoQuad.map(([x, y]) => [(x / 100) * size.w, (y / 100) * size.h] as Point) as [Point, Point, Point, Point];
    const boxW = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const boxH = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
    layerStyle = { width: boxW, height: boxH, transform: quadToMatrix3d(boxW, boxH, pts) };
  }

  return (
    <div ref={ref} className={cn("frame-scene", className)} data-orientation={scene.orientation} style={{ aspectRatio: `${scene.width} / ${scene.height}` }}>
      <img
        src={scene.image}
        alt={sceneAlt}
        width={scene.width}
        height={scene.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="frame-scene-room"
      />
      <div className="frame-scene-photo" style={layerStyle}>
        <img src={photoUrl} alt={photoAlt} className="h-full w-full object-cover" style={{ objectPosition: scene.objectPosition }} />
        {!scene.frameOverlay && <span className="frame-scene-shade" aria-hidden="true" />}
        <span className="frame-scene-glass" aria-hidden="true" />
      </div>
      {scene.frameOverlay && <img src={scene.frameOverlay.image} alt="" aria-hidden="true" className="frame-scene-rails" style={{ left: `${scene.frameOverlay.left}%`, top: `${scene.frameOverlay.top}%`, width: `${scene.frameOverlay.width}%`, height: `${scene.frameOverlay.height}%` }} />}
      {children}
    </div>
  );
}
