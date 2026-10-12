/** Public destinations only; admin authentication is not a customer account. */
export const SHOP_NAVIGATION = [
  { to: "/", label: "Accueil" },
  { to: "/comment-ca-marche", label: "Comment ça marche ?" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Nous contacter" },
  { to: "/livraison-et-retours", label: "Livraison et retours" },
  { to: "/conditions-generales-de-vente", label: "Conditions générales de vente" },
  { to: "/politique-de-confidentialite", label: "Politique de confidentialité" },
] as const;

export const INFORMATION_PAGES = {
  contact: { title: "Nous contacter", key: "contact_page", pending: "Les coordonnées de contact HEMORIA ne sont pas encore disponibles sur cette page." },
  delivery: { title: "Livraison et retours", key: "delivery_returns_page", pending: "Les conditions de retour ne sont pas encore publiées." },
  terms: { title: "Conditions générales de vente", key: "terms_page", pending: "Les conditions générales de vente HEMORIA ne sont pas encore publiées." },
  privacy: { title: "Politique de confidentialité", key: "privacy_page", pending: "La politique de confidentialité HEMORIA ne sera disponible qu’après publication du document officiel." },
} as const;