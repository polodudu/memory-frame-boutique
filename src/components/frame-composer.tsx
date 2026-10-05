import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ImagePlus, LockKeyhole } from "lucide-react";

import { FrameScene } from "@/components/frame-scene";
import { Button } from "@/components/ui/button";
import { FRAME_MODELS, type FrameFinish } from "@/config/store";
import { cn } from "@/lib/utils";

type FrameComposerProps = {
  defaultPhoto: string;
  selectedId: FrameFinish;
  onSelect: (id: FrameFinish) => void;
  onContinue: () => void;
};

export function FrameComposer({ defaultPhoto, selectedId, onSelect, onContinue }: FrameComposerProps) {
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [fileName, setFileName] = useState<string>();
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const selected = FRAME_MODELS.find((frame) => frame.id === selectedId) ?? FRAME_MODELS[0];

  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Choisissez une photo au format JPG ou PNG.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Cette photo dépasse 12 Mo. Choisissez une image plus légère.");
      return;
    }
    setPhotoUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setError(undefined);
  };

  if (!selected) return null;

  return (
    <div className="composer-layout">
      <div className="composer-controls">
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Votre finition</legend>
          <div className="grid grid-cols-2 gap-2">
            {FRAME_MODELS.map((model) => (
              <Button key={model.id} variant="outline" onClick={() => onSelect(model.id)} aria-pressed={selected.id === model.id}
                className={cn("model-choice h-auto justify-start whitespace-normal rounded-sm shadow-none hover:bg-secondary hover:text-foreground", selected.id === model.id && "model-choice-active")}>
                <span className={cn("h-6 w-6 shrink-0 rounded-full border border-border", model.swatchClass)} />
                <span>{model.shortName}</span>
                {selected.id === model.id && <Check className="ml-auto text-accent" />}
              </Button>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 border-t border-border pt-5">
          <label htmlFor="frame-photo" className="text-sm font-medium">Votre photo</label>
          <input id="frame-photo" ref={inputRef} type="file" accept="image/jpeg,image/png" className="sr-only"
            onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = ""; }} />
          <Button variant="outline" className="upload-zone mt-3 h-auto flex-wrap rounded-sm whitespace-normal shadow-none hover:text-foreground" onClick={() => inputRef.current?.click()}>
            <ImagePlus /><span>{fileName ? "Changer de photo" : "Importer une photo"}</span>
            <span className="w-full text-xs text-muted-foreground">JPG ou PNG · 12 Mo max.</span>
          </Button>
          {fileName && <p className="mt-2 truncate text-xs text-muted-foreground" title={fileName}>{fileName}</p>}
          {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" />Aperçu temporaire — votre photo n’est pas enregistrée.</p>
        </div>
      </div>
      <div className="composer-preview">
        <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground"><span>Aperçu en direct</span><span>{selected.name}</span></div>
        <FrameScene scene={selected.scene} photoUrl={photoUrl || defaultPhoto} photoAlt={photoUrl ? "Votre photo intégrée dans le cadre" : "Photo de démonstration dans le cadre"}
          sceneAlt={`Cadre ${selected.name} posé sur une console en pierre dans un salon lumineux`} />
        {!photoUrl && <p className="mt-2 text-center text-xs text-muted-foreground">Photo de démonstration</p>}
      </div>
      <div className="composer-continue">
        <Button variant="premium" size="xl" className="w-full" onClick={onContinue}>Créer mon cadre <ArrowRight /></Button>
      </div>
    </div>
  );
}
