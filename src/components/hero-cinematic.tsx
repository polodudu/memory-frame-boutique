import { Nfc, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import demoCouple from "@/assets/memory-photo.jpg";
import { FrameScene } from "@/components/frame-scene";
import { FRAME_MODELS, type FrameScene as FrameSceneConfig } from "@/config/store";
import { cn } from "@/lib/utils";

/** Self-contained storefront cinematic: idle → approach → detect → play → return. */
const CINEMATIC_DURATION_MS = 9000;
const heroScene = FRAME_MODELS[0]?.scene;

export function HeroCinematic({ scene = heroScene, photoUrl = demoCouple, playRequest = 0 }: { scene?: FrameSceneConfig; photoUrl?: string; playRequest?: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
  }, []);

  const play = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    resetTimer.current = window.setTimeout(() => setIsPlaying(false), CINEMATIC_DURATION_MS);
  };

  useEffect(() => {
    if (playRequest > 0) play();
  }, [playRequest]);

  if (!scene) return null;

  return (
    <div className={cn("hero-cinematic animate-reveal-delayed", isPlaying && "hero-cinematic-playing")}>
      <FrameScene
        scene={scene}
        photoUrl={photoUrl}
        photoAlt="Photo intégrée dans votre Memory Frame"
        sceneAlt="Cadre Memory Frame en chêne posé sur une console dans un salon lumineux"
        priority
        className="hero-cinematic-scene"
      >
        <div className="hero-nfc-moment" aria-hidden="true"><span /><span /><span /></div>

        <button
          type="button"
          className="hero-phone-trigger"
          onClick={play}
          disabled={isPlaying}
          aria-label={isPlaying ? "Le souvenir s’ouvre" : "Toucher le téléphone pour découvrir le souvenir"}
        >
          <span className="hero-phone-rig" aria-hidden="true">
            <span className="hero-phone-shadow" />
            <span className="hero-phone">
              <span className="hero-phone-screen">
                <span className="hero-phone-video">
                  <img src={demoCouple} alt="" className="hero-phone-memory" />
                  <span className="hero-video-ui">
                    <span className="hero-video-label">Notre histoire</span>
                    <span className="hero-video-controls">
                      <Pause />
                      <span className="hero-video-track"><span /></span>
                      <span className="hero-video-time">0:28</span>
                    </span>
                  </span>
                </span>
                <span className="hero-phone-glare" />
              </span>
              <span className="hero-phone-island" />
            </span>
          </span>
        </button>

        <span className={cn("hero-phone-hint", isPlaying && "hero-phone-hint-hidden")} aria-hidden="true">
          <Nfc /> Toucher le téléphone
        </span>
      </FrameScene>
    </div>
  );
}
