import { Link } from "@tanstack/react-router";
import monogram from "@/assets/hemoria-h.png.asset.json";
import { BRAND } from "@/config/brand";

/** Monogram only: the full logo and slogan live in the page body, the header stays quiet. */
export function BrandLogo() {
  return <Link to="/" className="hemoria-brand" aria-label={`${BRAND.name} — Accueil`}>
    <img src={monogram.url} alt={BRAND.name} className="hemoria-logo" width="48" height="45" />
  </Link>;
}
