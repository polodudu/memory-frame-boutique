import sceneBlack from "@/assets/scene-black.jpg";
import sceneOak from "@/assets/scene-oak.jpg";
import sceneWalnut from "@/assets/scene-walnut.jpg";
import sceneWhite from "@/assets/scene-white.jpg";
import productImage from "@/assets/memory-digital-experience.jpg";

export type FrameFinish = "oak" | "black" | "white" | "walnut";

/** In-situ scene: room photo with an empty photo opening; corners in % (tl, tr, br, bl). */
export type FrameScene = {
  image: string;
  width: number;
  height: number;
  photoQuad: readonly [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
  objectPosition: string;
  frameOverlay?: { image: string; left: number; top: number; width: number; height: number };
  orientation?: "landscape" | "portrait" | "square";
};

const SMALL_QUAD = [[34.4, 28.25], [69.65, 28.25], [69.65, 65.7], [34.4, 65.7]] as const;

export type FrameModel = {
  price?: number;
  scene: FrameScene;
  id: FrameFinish;
  name: string;
  shortName: string;
  description: string;
  swatchClass: string;
  frameClass: string;
  matClass: string;
  photo: {
    inset: string;
    ratio: string;
    transform: string;
    objectPosition: string;
  };
  layers: {
    frameAsset?: string;
    maskAsset?: string;
    shadowAsset?: string;
    reflectionAsset?: string;
  };
};

export const STORE_CONFIG = {
  brand: "Memory Frame",
  product: {
    inclusions: "Cadre, photo imprimée et accès à votre espace souvenir.",
    dimensions: null as string | null,
    availability: "Commandes prochainement disponibles.",
    delivery: "Livraison en 3-5 jours ouvrés",
  },
  price: {
    amount: 89,
    currency: "EUR",
    display: "89 €",
    note: "Personnalisation incluse",
  },
  preview: {
    sessionTtlMinutes: 20,
    engineUrlEnv: "MEMORY_FRAME_APP_URL",
    endpointEnv: "MEMORY_FRAME_PREVIEW_ENDPOINT",
  },
} as const;

export const FRAME_MODELS: FrameModel[] = [
  {
    id: "oak",
    scene: { image: sceneOak, width: 1200, height: 1504, photoQuad: [[34.35, 28.45], [69.6, 28.45], [69.6, 65.6], [34.35, 65.6]], objectPosition: "50% 40%" },
    name: "Chêne naturel",
    shortName: "Chêne",
    description: "Clair, chaleureux et intemporel",
    swatchClass: "bg-frame-oak",
    frameClass: "frame-oak",
    matClass: "bg-mat-warm",
    photo: { inset: "15%", ratio: "4 / 5", transform: "perspective(900px) rotateY(-1deg)", objectPosition: "50% 45%" },
    layers: {},
  },
  {
    id: "black",
    scene: { image: sceneBlack, width: 928, height: 1152, photoQuad: SMALL_QUAD, objectPosition: "50% 40%" },
    name: "Noir mat",
    shortName: "Noir mat",
    description: "Graphique, sobre et contemporain",
    swatchClass: "bg-frame-black",
    frameClass: "frame-black",
    matClass: "bg-mat-cool",
    photo: { inset: "14.5%", ratio: "4 / 5", transform: "perspective(900px) rotateY(-1deg)", objectPosition: "50% 45%" },
    layers: {},
  },
  {
    id: "white",
    scene: { image: sceneWhite, width: 928, height: 1152, photoQuad: SMALL_QUAD, objectPosition: "50% 40%" },
    name: "Blanc",
    shortName: "Blanc",
    description: "Lumineux, doux et délicat",
    swatchClass: "bg-frame-white",
    frameClass: "frame-white",
    matClass: "bg-mat-white",
    photo: { inset: "15%", ratio: "4 / 5", transform: "perspective(900px) rotateY(-1deg)", objectPosition: "50% 45%" },
    layers: {},
  },
  {
    id: "walnut",
    scene: { image: sceneWalnut, width: 928, height: 1152, photoQuad: SMALL_QUAD, objectPosition: "50% 40%" },
    name: "Noyer",
    shortName: "Noyer",
    description: "Profond, élégant et singulier",
    swatchClass: "bg-frame-walnut",
    frameClass: "frame-walnut",
    matClass: "bg-mat-warm",
    photo: { inset: "15.5%", ratio: "4 / 5", transform: "perspective(900px) rotateY(-1deg)", objectPosition: "50% 45%" },
    layers: {},
  },
];

/** All finishes currently share the configured price; optional overrides support future pricing. */
export function getFramePrice(model: FrameModel) {
  return model.price ?? STORE_CONFIG.price.amount;
}

export function formatFramePrice(amount: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: STORE_CONFIG.price.currency, maximumFractionDigits: 0 }).format(amount);
}

/** Replace illustrative media with actual product photography and a 10–20 second film. */
export const PRODUCT_MEDIA: {
  image: { src: string; alt: string; caption: string };
  video: { src: string; type: string } | null;
  details: string[];
} = {
  image: {
    src: productImage,
    alt: "Visuel illustratif d’un cadre Memory Frame et d’un smartphone dans un intérieur chaleureux",
    caption: "Visuel d’illustration — photographie du produit à venir.",
  },
  video: null,
  details: ["Quatre finitions : chêne, noir mat, blanc et noyer.", "Votre photo imprimée, mise en valeur par un passe-partout.", "Un accès discret au souvenir, sans écran sur le cadre."],
};

export const FAQ_ITEMS = [
  { question: "Comment fonctionne le cadre NFC ?", answer: "Approchez simplement un smartphone compatible de la zone discrète du cadre. Une notification apparaît et ouvre l’expérience souvenir dans le navigateur." },
  { question: "Faut-il télécharger une application ?", answer: "Non. L’expérience s’ouvre directement dans le navigateur du smartphone, sans application ni création de compte pour vos proches." },
  { question: "Quels téléphones sont compatibles ?", answer: "La grande majorité des smartphones récents iPhone et Android sont compatibles NFC. Un QR code discret peut aussi assurer l’accès si nécessaire." },
  { question: "Puis-je personnaliser le souvenir après l’achat ?", answer: "Oui. Le contenu pourra évoluer après la réception du cadre, sans changer la photo imprimée ni le cadre physique." },
  { question: "Que peut contenir mon souvenir ?", answer: "Des photos, une vidéo, une musique et un message personnel, réunis dans un même récit." },
];

export const ADMIN_MODULES = {
  content: ["Prix", "Modèles", "Images", "Textes", "FAQ", "Stock", "Ordre des sections"],
  analytics: ["Visiteurs", "Pages vues", "Sources", "Appareils", "Conversion", "Commandes", "Chiffre d’affaires"],
  status: "empty" as const,
};