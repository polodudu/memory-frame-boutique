<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep storefront content, product pricing, frame models, and compositing parameters data-driven so a future CMS can replace static configuration cleanly.
- Route all Memory Frame preview integration through a server function; browser code never receives private endpoint configuration.
- Keep the storefront hero cinematic self-contained and independent from Memory Frame Connect so its presentation can evolve safely.
- Keep finish, temporary photo and cart selection in the purchase configurator; derive all displayed prices from one model-aware pricing helper so preview and purchase always agree.
- Group model and temporary photo controls beneath the dynamic preview and render the price only in a single responsive purchase bar to avoid duplicated pricing and controls.
- Reuse the unchanged HeroCinematic animation sequence for the main purchase preview; external replay triggers may start it but must not duplicate or alter its choreography.
- Keep product photography and optional video in one media configuration with explicit illustration labels until real product media is supplied.
- Compose orientation-aware previews from one fixed room, photographed transparent frame rails, and a full-bleed photo; keep geometry in configuration and leave HeroCinematic choreography untouched so orientation never resets the animation.

## CMS
- Optional model reference prices are presentation-only: `referenceOffer` adds the same size surcharge to both prices and floors the discount percentage; checkout still uses only `price_cents`. Why: crossed-out offers must never alter charged amounts or overstate savings.
- The storefront announcement reads `announcement_text` from existing CMS content and hides when blank; its animation remains independent from the cinematic. Why: admins can change offers without changing checkout rules or validated purchase controls.
- Shop models, prices, texts, FAQ, media slots and orders live in the database; the public page reads them only via the public `getStorefront` server function. Why: one source of truth editable from /admin.
- Prices are stored as integer cents with database CHECK limits; checkout must resolve the amount server-side via `getCheckoutPrice(modelId, sizeId)` (model price + CMS size surcharge, mirrored in the browser only by `linePriceCents`), never trust a browser price. Why: Stripe-ready and tamper-proof.
- Admin writes go through RLS gated by `has_role(auth.uid(),'admin')` in `user_roles`; the first signed-in account may claim admin only while none exists. Why: no public admin capability.
- Animation scenes and frame rails stay bundled assets; models only pick one of the four existing visuals. Why: CMS can't break the validated cinematic preview.
- Shop media sits in a private bucket and is served through short-lived signed URLs. Why: workspace blocks public buckets.
- Admin order photo downloads use short-lived signed attachment URLs with admin-only storage SELECT restricted to files referenced by orders; never transform image bytes. Why: preserve print quality while keeping customer photos private.
- Cart lines are independent configurations (no quantity) stored in browser storage: metadata in localStorage, photo blobs in IndexedDB. Displayed prices come from the live storefront data and checkout re-quotes via `quoteCart`. Why: each line becomes its own order item later; browser prices are never trusted.
- Checkout (/commande) keeps customer details in sessionStorage, validates them with one shared zod schema in browser and server, and `prepareCheckout` returns the server-validated payload (customer + re-quoted lines) for the future Stripe step; no order row is created before payment. Why: no unpaid orders, no trusted browser prices.
- Order confirmation emails go through `sendOrderConfirmation(sessionId)` only, locked per checkout session in `order_confirmation_emails`, and send once every line has its personalization link. Why: one email per order despite webhook replays and refreshes.

- Sales-page sections (`sales_sections`, items as a JSON array of title/text), FAQ and frame sizes (`frame_sizes`) are CMS rows read through `getStorefront`; components hold no copy. Why: editable from /admin/page-de-vente without code.
- Stripe session metadata stores one `line_i` key per frame (plus `line_count`); fulfillment still accepts legacy `lines_json`. Why: 500-char metadata limit.
- Keep presentation identity in `src/config/brand.ts` and reuse `BrandLogo` for storefront headers; brand updates must never rename storage keys, integration endpoints, secrets or order IDs. Why: visual branding stays independent from purchasing and NFC links.
- Keep public menu destinations in `src/config/navigation.ts`, use the shared accessible ShopMenu, and reuse storefront CMS data on information routes; missing contact or legal documents must be stated as unavailable, never fabricated. Why: navigation remains real without inventing business policies or exposing admin login as a customer account.
