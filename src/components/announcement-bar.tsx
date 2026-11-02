import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AnnouncementBar({ message }: { message: string | undefined }) {
  const [paused, setPaused] = useState(false);
  const announcement = message?.trim();
  if (!announcement) return null;
  return <aside className="announcement-bar" aria-label="Annonce de la boutique" data-paused={paused}>
    <p className="sr-only">{announcement}</p>
    <div className="announcement-window" aria-hidden="true">
      <div className="announcement-track">
        {[0, 1].map(group => <div className="announcement-group" key={group}>
          {[0, 1, 2].map(item => <span className="announcement-item" key={item}>
            <span>{announcement}</span><span className="announcement-separator">✦</span>
          </span>)}
        </div>)}
      </div>
    </div>
    <Button type="button" variant="ghost" size="icon" className="announcement-toggle"
      onClick={() => setPaused(value => !value)} aria-label={paused ? "Reprendre le défilement" : "Mettre le défilement en pause"}
      title={paused ? "Reprendre le défilement" : "Mettre le défilement en pause"}>
      {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
    </Button>
  </aside>;
}