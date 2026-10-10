import { Link } from "@tanstack/react-router";
import logo from "@/assets/hemoria-logo.png.asset.json";
import monogram from "@/assets/hemoria-h.png.asset.json";
import { BRAND } from "@/config/brand";

export function BrandLogo() {
  return <Link to="/" className="hemoria-brand" aria-label={`${BRAND.name} — Accueil`}>
    <picture>
      <source media="(min-width: 640px)" srcSet={logo.url} />
      <img src={monogram.url} alt={BRAND.name} className="hemoria-logo" width="120" height="73" />
    </picture>
    <span className="hemoria-slogan">{BRAND.slogan}</span>
  </Link>;
}