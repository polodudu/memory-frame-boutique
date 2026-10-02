import { Nfc, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import demoCouple from "@/assets/demo-couple.jpg";
import heroImage from "@/assets/memory-frame-hero.jpg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CINEMATIC_DURATION_MS = 6600;

export function HeroCinematic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
  }, []);

  const play = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    resetTimer.current = window.setTimeout(() => setIsPlaying(false), CINEMATIC_DURATION_MS);
  };

  return (
    <div
      className={cn("hero-cinematic animate-reveal-delayed", isPlaying && "hero-cinematic-playing")}
      aria-label="Cadre Memory Frame et téléphone interactif"
    >
      <img
        src={heroImage}
        alt="Cadre Memory Frame en chêne dans un intérieur chaleureux"
        width={1280}
        height={1600}
        fetchPriority="high"
        className="hero-cinematic-background"
      />
      <div className="hero-cinematic-light" aria-hidden="true" />

      <div className="hero-nfc-moment" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <Button
        type="button"
        variant="ghost"
        className="hero-phone-trigger"
        onClick={play}
        disabled={isPlaying}
        aria-label={isPlaying ? "Le souvenir s’ouvre" : "Toucher le téléphone pour découvrir le souvenir"}
      >
        <span className="hero-phone-shadow" aria-hidden="true" />
        <span className="hero-phone" aria-hidden="true">
          <span className="hero-phone-side hero-phone-side-top" />
          <span className="hero-phone-side hero-phone-side-bottom" />
          <span className="hero-phone-speaker" />
          <span className="hero-phone-screen">
            <img src={demoCouple} alt="" className="hero-phone-memory" />
            <span className="hero-phone-idle">
              <span className="hero-phone-play"><Play /></span>
              <span className="hero-phone-kicker">Un geste suffit</span>
              <span className="hero-phone-title">Touchez pour revivre</span>
            </span>
            <span className="hero-phone-video">
              <span className="hero-video-label">Notre histoire</span>
              <span className="hero-video-controls">
                <span className="hero-video-pause"><i /><i /></span>
                <span className="hero-video-track"><span /></span>
                <span className="hero-video-time">0:04</span>
              </span>
            </span>
          </span>
          <span className="hero-phone-home" />
        </span>
        <span className="hero-phone-hint">
          {isPlaying ? <RotateCcw /> : <Nfc />}
          <span>{isPlaying ? "Le souvenir s’ouvre…" : "Toucher pour découvrir"}</span>
        </span>
      </Button>
    </div>
  );
}