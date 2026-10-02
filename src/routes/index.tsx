import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Heart,
  Image as ImageIcon,
  Menu,
  MessageCircle,
  Music2,
  Nfc,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { useState } from "react";

import heroImage from "@/assets/memory-frame-hero.jpg";
import experienceImage from "@/assets/memory-digital-experience.jpg";
import occasionsImage from "@/assets/memory-occasions.jpg";
import demoCouple from "@/assets/demo-couple.jpg";
import { FrameComposer } from "@/components/frame-composer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQ_ITEMS, FRAME_MODELS, STORE_CONFIG } from "@/config/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Memory Frame — Le cadre qui fait revivre vos souvenirs" },
      { name: "description", content: "Créez un cadre photo premium qui révèle photos, vidéo, musique et message d’un simple geste avec votre smartphone." },
      { property: "og:title", content: "Memory Frame — Bien plus qu’un cadre" },
      { property: "og:description", content: "Un cadre photo premium, une expérience souvenir à revivre d’un simple geste." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const steps = [
  { icon: Nfc, title: "Approchez", text: "Approchez votre smartphone de la zone discrète du cadre." },
  { icon: Smartphone, title: "Ouvrez", text: "Une notification apparaît. Touchez-la, sans application." },
  { icon: Sparkles, title: "Découvrez", text: "Photos, vidéo, musique et message composent votre histoire." },
  { icon: Heart, title: "Revivez", text: "Revenez-y quand vous voulez et partagez ce souvenir." },
];

const memoryFeatures = [
  { icon: ImageIcon, label: "Photos", text: "Vos instants préférés, réunis." },
  { icon: Video, label: "Vidéo", text: "Les gestes et les voix reprennent vie." },
  { icon: Music2, label: "Musique", text: "La bande-son de votre histoire." },
  { icon: MessageCircle, label: "Message", text: "Quelques mots qui restent." },
];

const occasions = [
  { name: "Pour votre moitié", position: "0% 0%" },
  { name: "Pour un mariage", position: "100% 0%" },
  { name: "Pour la famille", position: "0% 100%" },
  { name: "Pour un voyage", position: "100% 100%" },
];

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [orderModel, setOrderModel] = useState<(typeof FRAME_MODELS)[number]["id"]>("oak");
  const scrollTo = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="overflow-x-clip">
      <header className="absolute inset-x-0 top-0 z-40">
        <div className="site-container grid h-20 grid-cols-[minmax(0,1fr)_auto] items-center border-b border-foreground/10 lg:grid-cols-[auto_1fr_auto]">
          <button type="button" className="brand-mark text-left" onClick={() => scrollTo("#accueil")} aria-label="Retour au début">Memory Frame</button>
          <nav className="hidden justify-center gap-8 lg:flex" aria-label="Navigation principale">
            <a href="#concept" className="nav-link">Le concept</a>
            <a href="#cadres" className="nav-link">Nos cadres</a>
            <a href="#fonctionnement" className="nav-link">Comment ça marche</a>
            <a href="#faq" className="nav-link">FAQ</a>
          </nav>
          <Button variant="premium" className="hidden lg:inline-flex" onClick={() => scrollTo("#commander")}>Commander</Button>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}>
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        {menuOpen && (
          <nav className="mx-4 border border-border bg-background p-5 shadow-soft lg:hidden" aria-label="Navigation mobile">
            {[["Le concept", "#concept"], ["Nos cadres", "#cadres"], ["Comment ça marche", "#fonctionnement"], ["FAQ", "#faq"]].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block border-b border-border py-3 text-sm">{label}</a>
            ))}
            <Button variant="premium" className="mt-4 w-full" onClick={() => { setMenuOpen(false); scrollTo("#commander"); }}>Commander</Button>
          </nav>
        )}
      </header>

      <section id="accueil" className="relative min-h-[92svh] bg-cream pt-20">
        <div className="site-container grid min-h-[calc(92svh-5rem)] items-center gap-8 py-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16 lg:py-14">
          <div className="relative z-10 max-w-xl py-6 animate-reveal">
            <p className="eyebrow">Un souvenir que l’on peut toucher</p>
            <h1 className="mt-5 font-serif text-hero leading-[0.95]">Bien plus<br />qu’un cadre.</h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">Approchez simplement votre smartphone et laissez s’ouvrir une expérience faite de photos, de musique, de vidéo et de mots précieux.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button variant="premium" size="xl" onClick={() => scrollTo("#creation")}>Personnaliser mon cadre <ArrowRight /></Button>
              <Button variant="outline" size="xl" onClick={() => scrollTo("#fonctionnement")}><Play /> Voir comment ça marche</Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Sans application · Compatible avec les smartphones récents</p>
          </div>
          <div className="relative min-h-[470px] overflow-hidden rounded-sm sm:min-h-[600px] lg:h-[calc(92svh-8rem)] lg:max-h-[780px] animate-reveal-delayed">
            <img src={heroImage} alt="Cadre Memory Frame en chêne dans un intérieur chaleureux" width={1280} height={1600} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute bottom-5 right-5 flex items-center gap-3 border border-primary-foreground/20 bg-primary/88 px-4 py-3 text-primary-foreground shadow-soft backdrop-blur-md sm:bottom-8 sm:right-8">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-primary-foreground/30"><Nfc className="h-4 w-4" /></span>
              <span><span className="block text-xs uppercase tracking-[0.14em] opacity-70">Un geste suffit</span><span className="font-serif text-lg">Approchez votre téléphone</span></span>
            </div>
          </div>
        </div>
      </section>

      <section id="concept" className="section-space border-y border-border bg-background">
        <div className="site-container grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">
          <p className="eyebrow">L’objet et l’émotion</p>
          <div>
            <h2 className="section-title max-w-4xl">Un bel objet aujourd’hui.<br /><em>Une histoire pour toujours.</em></h2>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">Memory Frame unit la présence d’une photographie imprimée à la richesse d’un souvenir vivant. La technologie s’efface. Il ne reste qu’un geste naturel et l’émotion de redécouvrir votre histoire.</p>
          </div>
        </div>
      </section>

      <section id="creation" className="section-space bg-cream">
        <div className="site-container">
          <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-20">
            <p className="eyebrow">Votre cadre, votre histoire</p>
            <h2 className="section-title mt-4">Créez votre cadre<br />en quelques clics</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground">Importez votre photo et visualisez immédiatement le rendu avant de découvrir l’expérience.</p>
          </div>
          <FrameComposer defaultPhoto={demoCouple} />
        </div>
      </section>

      <section id="fonctionnement" className="section-space bg-background">
        <div className="site-container">
          <div className="grid gap-8 md:grid-cols-2 md:items-end">
            <div><p className="eyebrow">Simple par nature</p><h2 className="section-title mt-4">Un geste.<br />Et tout revient.</h2></div>
            <p className="max-w-xl text-base leading-7 text-muted-foreground md:justify-self-end">La puce NFC ne stocke aucune photo. Elle ouvre simplement votre espace souvenir sécurisé, comme une clé invisible.</p>
          </div>
          <ol className="mt-14 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="group bg-background p-7 sm:p-9">
                <div className="flex items-center justify-between"><step.icon className="h-7 w-7 text-accent" strokeWidth={1.4} /><span className="font-serif text-3xl text-border">0{index + 1}</span></div>
                <h3 className="mt-10 font-serif text-2xl">{step.title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="demo-souvenir" className="section-space bg-primary text-primary-foreground">
        <div className="site-container grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div className="relative overflow-hidden rounded-sm">
            <img src={experienceImage} alt="Cadre Memory Frame et expérience souvenir sur smartphone" width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-0 ring-1 ring-inset ring-primary-foreground/10" />
          </div>
          <div>
            <p className="eyebrow eyebrow-light">Dans chaque cadre</p>
            <h2 className="section-title mt-4 text-primary-foreground">Votre souvenir<br /><em>prend vie.</em></h2>
            <p className="mt-6 max-w-xl leading-7 text-primary-foreground/65">Le cadre physique devient une porte vers une expérience intime, pensée comme un récit que l’on parcourt à son rythme.</p>
            <div className="mt-10 grid grid-cols-2 gap-px border border-primary-foreground/15 bg-primary-foreground/15">
              {memoryFeatures.map((feature) => <div key={feature.label} className="bg-primary p-5 sm:p-6"><feature.icon className="h-5 w-5 text-accent-light" /><h3 className="mt-5 font-serif text-xl">{feature.label}</h3><p className="mt-2 text-xs leading-5 text-primary-foreground/55">{feature.text}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="section-space bg-cream">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center"><p className="eyebrow">Pour les liens qui comptent</p><h2 className="section-title mt-4">Chaque histoire mérite<br />sa place.</h2></div>
          <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {occasions.map((occasion) => (
              <article key={occasion.name} className="group">
                <div className="occasion-image" style={{ backgroundImage: `url(${occasionsImage})`, backgroundPosition: occasion.position }} role="img" aria-label={occasion.name} />
                <h3 className="mt-5 text-center font-serif text-xl sm:text-2xl">{occasion.name}</h3>
              </article>
            ))}
          </div>
          <p className="mt-10 text-center text-sm text-muted-foreground">Anniversaire · Naissance · Hommage · Et tous les instants qui vous ressemblent</p>
        </div>
      </section>

      <section id="cadres" className="section-space bg-background">
        <div className="site-container">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-end"><div><p className="eyebrow">La collection</p><h2 className="section-title mt-4">Dessiné pour votre intérieur.</h2></div><p className="max-w-xl leading-7 text-muted-foreground lg:justify-self-end">Quatre finitions aux lignes intemporelles, pensées pour laisser toute la place à votre photographie.</p></div>
          <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {FRAME_MODELS.map((frame) => (
              <article key={frame.id} className="product-card">
                <div className="flex aspect-[4/5] items-center justify-center bg-secondary p-6 sm:p-10"><div className={`mini-frame ${frame.frameClass}`}><div className={`mini-mat ${frame.matClass}`}><img src={demoCouple} alt={`Cadre ${frame.name}`} loading="lazy" width={1280} height={1600} /></div></div></div>
                <div className="p-5"><h3 className="font-serif text-xl">{frame.name}</h3><p className="mt-1 text-xs text-muted-foreground">{frame.description}</p></div>
              </article>
            ))}
          </div>
          <div className="mt-12 grid gap-6 border-y border-border py-8 text-sm sm:grid-cols-3">
            {["Cadre premium et finitions soignées", "NFC discret, sans bouton ni écran", "Mise en route simple et immédiate"].map((item) => <p key={item} className="flex items-center gap-3"><Check className="h-4 w-4 text-accent" />{item}</p>)}
          </div>
        </div>
      </section>

      <section id="commander" className="section-space bg-cream">
        <div className="site-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div><p className="eyebrow">Votre Memory Frame</p><h2 className="section-title mt-4">Offrez plus<br />qu’une photo.</h2><p className="mt-5 max-w-md leading-7 text-muted-foreground">Le cadre, votre photo imprimée et l’accès à votre expérience souvenir réunis dans un même cadeau.</p></div>
          <div className="border border-border bg-background p-6 shadow-soft sm:p-10">
            <div className="flex items-start justify-between gap-6 border-b border-border pb-7"><div><h3 className="font-serif text-2xl">Memory Frame</h3><p className="mt-2 text-sm text-muted-foreground">Cadre connecté et expérience souvenir</p></div><div className="text-right"><p className="font-serif text-3xl">{STORE_CONFIG.price.display}</p><p className="text-xs text-muted-foreground">{STORE_CONFIG.price.note}</p></div></div>
            <fieldset className="mt-7"><legend className="text-sm font-medium">Choisissez votre finition</legend><div className="mt-4 grid grid-cols-2 gap-3">{FRAME_MODELS.map((model) => <button key={model.id} type="button" className={`model-choice ${orderModel === model.id ? "model-choice-active" : ""}`} onClick={() => setOrderModel(model.id)} aria-pressed={orderModel === model.id}><span className={`h-6 w-6 rounded-full border border-border ${model.swatchClass}`} /><span>{model.shortName}</span>{orderModel === model.id && <Check className="ml-auto h-4 w-4 text-accent" />}</button>)}</div></fieldset>
            <Button variant="premium" size="xl" className="mt-8 w-full" onClick={() => scrollTo("#creation")}>Personnaliser mon cadre <ArrowRight /></Button>
            <p className="mt-4 text-center text-xs text-muted-foreground">Paiement sécurisé disponible prochainement</p>
          </div>
        </div>
      </section>

      <section id="faq" className="section-space bg-background">
        <div className="site-container grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">
          <div><p className="eyebrow">Questions fréquentes</p><h2 className="section-title mt-4">Tout ce qu’il faut savoir.</h2></div>
          <Accordion type="single" collapsible className="border-t border-border">{FAQ_ITEMS.map((item, index) => <AccordionItem key={item.question} value={`faq-${index}`}><AccordionTrigger className="py-6 text-base hover:no-underline sm:text-lg">{item.question}</AccordionTrigger><AccordionContent className="max-w-2xl pb-6 leading-7 text-muted-foreground">{item.answer}</AccordionContent></AccordionItem>)}</Accordion>
        </div>
      </section>

      <section className="relative overflow-hidden bg-secondary py-24 text-center sm:py-32"><div className="site-container relative"><p className="eyebrow">Une histoire à offrir</p><h2 className="mx-auto mt-5 max-w-4xl font-serif text-4xl leading-tight sm:text-6xl">Les plus beaux souvenirs<br />méritent plus qu’une place.</h2><Button variant="premium" size="xl" className="mt-9" onClick={() => scrollTo("#creation")}>Créer mon cadre <ArrowRight /></Button></div></section>

      <footer className="bg-primary py-10 text-primary-foreground"><div className="site-container flex flex-col gap-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left"><p className="brand-mark">Memory Frame</p><p className="text-xs text-primary-foreground/50">Des souvenirs à voir, à toucher, à revivre.</p><p className="text-xs text-primary-foreground/50">© 2026 Memory Frame</p></div></footer>
    </main>
  );
}
