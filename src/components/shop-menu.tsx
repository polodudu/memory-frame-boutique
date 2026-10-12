import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SHOP_NAVIGATION } from "@/config/navigation";
import monogram from "@/assets/hemoria-h.png.asset.json";

export function ShopMenu() {
  const [open, setOpen] = useState(false);
  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild>
      <Button variant="ghost" size="icon" className="shop-menu-trigger" aria-label="Ouvrir le menu" title="Menu"><Menu aria-hidden="true" /></Button>
    </SheetTrigger>
    <SheetContent side="left" className="shop-menu-panel" aria-describedby={undefined}>
      <div className="shop-menu-brand"><img src={monogram.url} width="40" height="37" alt="" /><SheetTitle className="font-serif text-2xl font-normal">HEMORIA</SheetTitle></div>
      <nav aria-label="Navigation principale" className="shop-menu-nav">
        {SHOP_NAVIGATION.map(item => <Link key={item.to} to={item.to} activeOptions={{ exact: true }} activeProps={{ "aria-current": "page" }} className="shop-menu-link" onClick={() => setOpen(false)}>
          <span>{item.label}</span><ArrowUpRight aria-hidden="true" />
        </Link>)}
      </nav>
    </SheetContent>
  </Sheet>;
}