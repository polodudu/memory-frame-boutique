import type { ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BrandLogo } from "@/components/brand-logo";
import { CartLink } from "@/components/cart-link";
import { ShopMenu } from "@/components/shop-menu";
import { SalesSections } from "@/components/sales-sections";
import { INFORMATION_PAGES } from "@/config/navigation";
import { storefrontQuery, text } from "@/lib/storefront";

export function InformationShell({ title, children }: { title: string; children: ReactNode }) {
  return <main className="purchase-page information-page">
    <header className="purchase-header site-container">
      <div className="purchase-header-side"><ShopMenu /></div><BrandLogo />
      <div className="purchase-header-side purchase-header-end"><CartLink /></div>
    </header>
    <div className="site-container information-content"><h1 className="font-serif text-3xl sm:text-4xl">{title}</h1>{children}</div>
  </main>;
}

export function StoreInformation({ page }: { page: keyof typeof INFORMATION_PAGES }) {
  const { data } = useSuspenseQuery(storefrontQuery);
  const definition = INFORMATION_PAGES[page];
  const copy = data.content[definition.key]?.trim();
  return <InformationShell title={definition.title}>
    {page === "delivery" && <p className="mt-6 text-lg">{text(data.content, "delivery_badge")}</p>}
    <p className="mt-6 whitespace-pre-line text-sm leading-7 text-muted-foreground">{copy || definition.pending}</p>
  </InformationShell>;
}

export function HowItWorksPage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  return <InformationShell title="Comment ça marche ?"><SalesSections data={{ ...data, faq: [] }} /></InformationShell>;
}

export function FaqPage() {
  const { data } = useSuspenseQuery(storefrontQuery);
  return <InformationShell title="Questions fréquentes"><SalesSections data={{ ...data, sections: [] }} /></InformationShell>;
}