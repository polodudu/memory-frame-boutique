import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Image as ImageIcon, Menu, MessageCircle, Music2, Video, X } from "lucide-react";
import { useState } from "react";

import demoCouple from "@/assets/memory-photo.jpg";
import { FrameComposer } from "@/components/frame-composer";
import { HeroCinematic } from "@/components/hero-cinematic";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQ_ITEMS, FRAME_MODELS, PRODUCT_MEDIA, STORE_CONFIG, type FrameFinish } from "@/config/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Memory Frame Boutique — Créez votre cadre souvenir" },
      { name: "description", content: "Vos souvenirs prennent vie en un simple geste. Choisissez votre finition, importez votre photo et imaginez votre Memory Frame dans un intérieur chaleureux." },
      { property: "og:title", content: "Memory Frame Boutique — Bien plus qu’un cadre" },
      { property: "og:description", content: "Une photo à l’extérieur. Une histoire à l’intérieur. Personnalisez votre cadre avec un aperçu réaliste." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const memoryFeatures = [
  { icon: ImageIcon, label: "Photos" }, { icon: Video, label: "Vidéo" },
  { icon: Music2, label: "Musique" }, { icon: MessageCircle, label: "Message" },
];
const navigation = [["Personnaliser", "#creation"], ["Le cadre", "#produit"], ["FAQ", "#faq"]] as const;

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<FrameFinish>("oak");
  const selected = FRAME_MODELS.find((frame) => frame.id === selectedId) ?? FRAME_MODELS[0];
  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };
  const personalize = () => scrollTo("#creation");

  return (
    <main className="storefront overflow-x-clip">
      <header className="relative z-40 bg-cream">
        <div className="site-container flex h-16 items-center justify-between gap-4 border-b border-border/60 sm:h-20">
          <a href="#accueil" className="brand-mark shrink-0">Memory Frame</a>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Navigation principale">
            {navigation.map(([label, href]) => <a key={href} href={href} className="nav-link">{label}</a>)}
          </nav>
          <Button variant="premium" className="hidden md:inline-flex" onClick={personalize}>Créer mon cadre <ArrowRight /></Button>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}>{menuOpen ? <X /> : <Menu />}</Button>
        </div>
        {menuOpen && <nav className="absolute inset-x-0 top-full border-b border-border bg-background px-5 pb-5 shadow-soft md:hidden" aria-label="Navigation mobile">
          {navigation.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block border-b border-border py-3 text-sm">{label}</a>)}
          <Button variant="premium" className="mt-4 w-full" onClick={personalize}>Créer mon cadre <ArrowRight /></Button>
        </nav>}
      </header>

      <section id="accueil" className="bg-cream">
        <div className="site-container storefront-hero">
          <div className="hero-copy animate-reveal">
            <p className="eyebrow">Le cadre souvenir</p>
            <h1 className="mt-4 font-serif text-hero">Bien plus<br />qu’un cadre.</h1>
            <p className="mt-5 max-w-sm text-lg leading-7 text-muted-foreground">Vos souvenirs prennent vie en un simple geste.</p>
            <Button variant="premium" size="xl" className="mt-6" onClick={personalize}>Créer mon cadre <ArrowRight /></Button>
          </div>
          <HeroCinematic />
        </div>
      </section>

      <section id="creation" className="store-section bg-background">
        <div className="site-container">
          <div className="mb-7 sm:mb-10">
            <p className="eyebrow">Votre photo, votre cadre</p>
            <h2 className="section-title mt-3">Imaginez-le avec votre photo.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">Choisissez votre cadre, importez votre photo et découvrez immédiatement son rendu.</p>
          </div>
          <FrameComposer defaultPhoto={demoCouple} selectedId={selectedId} onSelect={setSelectedId} onContinue={() => scrollTo("#commander")} />
        </div>
      </section>

      <section id="souvenir" className="bg-primary py-10 text-primary-foreground sm:py-14">
        <div className="site-container souvenir-layout">
          <div><h2 className="font-serif text-3xl leading-tight sm:text-4xl">Une photo à l’extérieur.<br /><em>Une histoire à l’intérieur.</em></h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-primary-foreground/70">Réunissez vos instants, une vidéo, une musique et quelques mots dans un souvenir qui s’ouvre avec votre smartphone.</p>
          </div>
          <ul className="grid grid-cols-4 gap-3">
            {memoryFeatures.map((feature) => <li key={feature.label} className="flex flex-col items-center gap-3 text-xs sm:text-sm"><feature.icon className="h-5 w-5 text-accent-light" strokeWidth={1.5} />{feature.label}</li>)}
          </ul>
        </div>
      </section>

      <section id="produit" className="store-section bg-background">
        <div className="site-container product-layout">
          <figure>
            <img src={PRODUCT_MEDIA.image.src} alt={PRODUCT_MEDIA.image.alt} width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />
            <figcaption className="mt-2 text-xs text-muted-foreground">{PRODUCT_MEDIA.image.caption}</figcaption>
          </figure>
          <div>
            <p className="eyebrow">L’objet qui reste</p>
            <h2 className="section-title mt-3">Un cadre.<br />Toute votre histoire.</h2>
            <ul className="mt-6 space-y-4 border-t border-border pt-5">
              {PRODUCT_MEDIA.details.map((detail) => <li key={detail} className="flex items-start gap-3 text-sm leading-6"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" />{detail}</li>)}
            </ul>
            {PRODUCT_MEDIA.video && <video controls playsInline preload="metadata" poster={PRODUCT_MEDIA.image.src} className="mt-5 aspect-video w-full rounded-sm" aria-label="Memory Frame en situation réelle"><source src={PRODUCT_MEDIA.video.src} type={PRODUCT_MEDIA.video.type} /></video>}
          </div>
        </div>
      </section>

      <section id="commander" className="border-y border-border bg-cream py-10 sm:py-12">
        <div className="site-container order-layout">
          <div><p className="eyebrow">Votre Memory Frame</p><h2 className="mt-3 font-serif text-3xl sm:text-4xl">Votre souvenir, à offrir.</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{STORE_CONFIG.product.inclusions}</p></div>
          <div className="order-summary">
            <div className="flex items-start justify-between gap-5">
              <div><label htmlFor="order-finish" className="block text-xs text-muted-foreground">Finition</label>
                <select id="order-finish" value={selectedId} onChange={(event) => { const model = FRAME_MODELS.find((frame) => frame.id === event.target.value); if (model) setSelectedId(model.id); }} className="mt-1 max-w-full border-b border-border bg-transparent py-2 pr-6 text-sm text-foreground">
                  {FRAME_MODELS.map((frame) => <option key={frame.id} value={frame.id}>{frame.name}</option>)}
                </select>
                {STORE_CONFIG.product.dimensions && <p className="mt-2 text-xs text-muted-foreground">{STORE_CONFIG.product.dimensions}</p>}
              </div>
              <div className="shrink-0 text-right"><p className="font-serif text-4xl">{STORE_CONFIG.price.display}</p><p className="mt-1 text-xs text-muted-foreground">{STORE_CONFIG.price.note}</p></div>
            </div>
            <Button variant="premium" size="xl" className="mt-5 w-full" onClick={personalize}>Créer mon cadre <ArrowRight /></Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">{STORE_CONFIG.product.availability}</p>
          </div>
        </div>
      </section>

      <section id="faq" className="store-section bg-background">
        <div className="site-container faq-layout">
          <div><p className="eyebrow">L’essentiel</p><h2 className="section-title mt-3">Vos questions.</h2></div>
          <Accordion type="single" collapsible className="border-t border-border">{FAQ_ITEMS.map((item, index) => <AccordionItem key={item.question} value={`faq-${index}`}><AccordionTrigger className="py-4 text-left text-sm hover:no-underline sm:text-base">{item.question}</AccordionTrigger><AccordionContent className="pb-4 text-sm leading-6 text-muted-foreground">{item.answer}</AccordionContent></AccordionItem>)}</Accordion>
        </div>
      </section>

      <section className="bg-secondary py-12 text-center sm:py-16"><div className="site-container"><h2 className="mx-auto max-w-xl font-serif text-3xl leading-tight sm:text-4xl">Donnez une nouvelle vie<br />à vos souvenirs.</h2><Button variant="premium" size="xl" className="mt-5" onClick={personalize}>Créer mon cadre <ArrowRight /></Button></div></section>
      <footer className="bg-primary py-6 text-primary-foreground"><div className="site-container flex flex-wrap items-center justify-between gap-3"><p className="brand-mark">Memory Frame</p><p className="text-xs text-primary-foreground/60">© 2026 Memory Frame</p></div></footer>
    </main>
  );
}
