import { useEffect, useState } from "react";
import { z } from "zod";

/** Extensible delivery countries; add entries (and postal rules) as shipping opens. */
export const COUNTRIES = [
  { code: "FR", label: "France", postal: /^\d{5}$/, postalError: "Le code postal doit comporter 5 chiffres." },
] as const;
export type CountryCode = (typeof COUNTRIES)[number]["code"];

const required = (label: string, max = 120) => z.string().trim().min(1, `${label} est obligatoire.`).max(max, `${label} est trop long.`);

/** Shared by the browser form and the server function. */
export const customerSchema = z.object({
  firstName: required("Le prénom", 80),
  lastName: required("Le nom", 80),
  email: z.string().trim().min(1, "L’e-mail est obligatoire.").max(255).email("Adresse e-mail invalide."),
  phone: z.string().trim().min(1, "Le téléphone est obligatoire pour la livraison.").max(30).regex(/^\+?[0-9 .()-]{8,20}$/, "Numéro de téléphone invalide."),
  address1: required("L’adresse", 200),
  address2: z.string().trim().max(200, "Le complément est trop long."),
  postalCode: z.string().trim().min(1, "Le code postal est obligatoire.").max(12),
  city: required("La ville", 100),
  country: z.enum(COUNTRIES.map(c => c.code) as [CountryCode, ...CountryCode[]]),
}).superRefine((value, ctx) => {
  const country = COUNTRIES.find(c => c.code === value.country);
  if (country && value.postalCode && !country.postal.test(value.postalCode)) ctx.addIssue({ code: "custom", path: ["postalCode"], message: country.postalError });
});
export type Customer = z.infer<typeof customerSchema>;
export type CustomerField = keyof Customer;

export const EMPTY_CUSTOMER: Customer = { firstName: "", lastName: "", email: "", phone: "", address1: "", address2: "", postalCode: "", city: "", country: "FR" };

export function validateCustomer(customer: Customer): Partial<Record<CustomerField, string>> {
  const result = customerSchema.safeParse(customer);
  if (result.success) return {};
  const errors: Partial<Record<CustomerField, string>> = {};
  for (const issue of result.error.issues) { const key = issue.path[0] as CustomerField; errors[key] ??= issue.message; }
  return errors;
}

const KEY = "mf-checkout-customer-v1";
/** Kept for the browser session so reloads and cart round-trips don't lose typed data. */
export function useStoredCustomer() {
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) setCustomer({ ...EMPTY_CUSTOMER, ...JSON.parse(raw) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) sessionStorage.setItem(KEY, JSON.stringify(customer)); }, [customer, loaded]);
  return [customer, setCustomer, loaded] as const;
}
