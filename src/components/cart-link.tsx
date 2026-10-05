import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useCart, useHydrated } from "@/lib/cart";

export function CartLink() {
  const lines = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? lines.length : 0;
  return <Link to="/panier" className="cart-link" aria-label={`Panier, ${count} cadre${count > 1 ? "s" : ""}`}><ShoppingBag className="h-4 w-4" />{count > 0 && <span className="cart-link-count">{count}</span>}</Link>;
}
