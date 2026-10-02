import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, ImagePlus, LoaderCircle, LockKeyhole, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FRAME_MODELS, type FrameModel } from "@/config/store";
import { createPreviewSession } from "@/lib/preview.functions";
import { cn } from "@/lib/utils";

type FrameComposerProps = { defaultPhoto: string };

function FrameMockup({ model, photoUrl }: { model: FrameModel; photoUrl?: string }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[390px] drop-shadow-frame" aria-label={`Aperçu du cadre ${model.name}`}>
      <div className={cn("absolute inset-0 frame-shell", model.frameClass)} aria-hidden="true" />
      <div className={cn("absolute frame-mat", model.matClass)} style={{ inset: model.photo.inset }}>
        <div className="absolute inset-[9%] overflow-hidden bg-photo-empty shadow-photo-inner">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Votre photo intégrée dans le cadre"
              className="h-full w-full object-cover"
              style={{ objectPosition: model.photo.objectPosition, transform: model.photo.transform }}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
              <ImagePlus className="h-7 w-7" strokeWidth={1.3} />
              <span className="font-serif text-lg text-foreground">Votre souvenir prendra place ici</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 photo-glass" aria-hidden="true" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 frame-bevel" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-[4%] right-[4%] top-[5%] w-[3%] frame-side" aria-hidden="true" />
    </div>
  );
}

export function FrameComposer({ defaultPhoto }: FrameComposerProps) {
  const [selectedId, setSelectedId] = useState<FrameModel["id"]>("oak");
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [fileMeta, setFileMeta] = useState<{ name: string; type: "image/jpeg" | "image/png" }>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const createSession = useServerFn(createPreviewSession);
  const fallbackFrame: FrameModel = {
    id: "oak",
    name: "Chêne naturel",
    shortName: "Chêne",
    description: "Clair, chaleureux et intemporel",
    swatchClass: "bg-frame-oak",
    frameClass: "frame-oak",
    matClass: "bg-mat-warm",
    photo: { inset: "15%", ratio: "4 / 5", transform: "perspective(900px) rotateY(-1deg)", objectPosition: "50% 45%" },
    layers: {},
  };
  const selected: FrameModel = FRAME_MODELS.find((frame) => frame.id === selectedId) ?? fallbackFrame;

  useEffect(() => () => {
    if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (!(["image/jpeg", "image/png"] as string[]).includes(file.type)) {
      setError("Choisissez une photo au format JPG ou PNG.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Cette photo dépasse 12 Mo. Choisissez une image plus légère.");
      return;
    }
    if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
    setFileMeta({ name: file.name, type: file.type as "image/jpeg" | "image/png" });
    setError(undefined);
  };

  const openDemo = async () => {
    setLoading(true);
    try {
      const session = await createSession({ data: { frameId: selected.id, fileName: fileMeta?.name, fileType: fileMeta?.type } });
      if (session.mode === "local") {
        document.querySelector("#demo-souvenir")?.scrollIntoView({ behavior: "smooth" });
        window.history.replaceState(null, "", "#demo-souvenir");
      } else {
        window.open(session.url, "_blank", "noopener,noreferrer");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(420px,1.12fr)] lg:gap-20">
      <div className="order-2 lg:order-1">
        <div className="mb-9">
          <span className="step-label">01</span>
          <h3 className="mt-3 font-serif text-2xl">Choisissez votre cadre</h3>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {FRAME_MODELS.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => setSelectedId(model.id)}
                aria-pressed={selected.id === model.id}
                className={cn("model-choice", selected.id === model.id && "model-choice-active")}
              >
                <span className={cn("h-7 w-7 shrink-0 rounded-full border border-border shadow-sm", model.swatchClass)} />
                <span className="min-w-0 text-left">
                  <span className="block font-medium text-foreground">{model.shortName}</span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{model.description}</span>
                </span>
                {selected.id === model.id && <Check className="ml-auto h-4 w-4 shrink-0 text-accent" />}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-8">
          <span className="step-label">02</span>
          <h3 className="mt-3 font-serif text-2xl">Ajoutez votre photo</h3>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <button type="button" className="upload-zone mt-5" onClick={() => inputRef.current?.click()}>
            <ImagePlus className="h-5 w-5" />
            <span>{fileMeta ? "Changer de photo" : "Importer une photo"}</span>
            <span className="text-xs text-muted-foreground">JPG ou PNG · 12 Mo max.</span>
          </button>
          {error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}
          {photoUrl && (
            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <LockKeyhole className="h-3.5 w-3.5" /> Aperçu temporaire — votre photo n’est pas enregistrée.
            </p>
          )}
        </div>

        <div className="mt-8 border-t border-border pt-8">
          <span className="step-label">03</span>
          <h3 className="mt-3 font-serif text-2xl">Découvrez le rendu</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Le recadrage est automatique. Votre photo s’intègre naturellement au passe-partout.</p>
          <Button variant="premium" size="lg" className="mt-6 w-full sm:w-auto" onClick={openDemo} disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
            Voir l’expérience de démonstration <ArrowRight />
          </Button>
        </div>
      </div>

      <div className="order-1 lg:sticky lg:top-28 lg:order-2">
        <div className="preview-stage">
          <div className="mb-5 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-muted-foreground">
            <span>Aperçu en direct</span><span>{selected.name}</span>
          </div>
          <FrameMockup model={selected} photoUrl={photoUrl || defaultPhoto} />
          {!photoUrl && <p className="mt-5 text-center text-xs text-muted-foreground">Photo de démonstration · importez la vôtre pour personnaliser</p>}
        </div>
      </div>
    </div>
  );
}