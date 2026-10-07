# Email de confirmation de commande HEMORIA

## Ce qui sera fait
1. **Email** envoyé depuis `HEMORIA <noreply@notify.hemoria.fr>` à l'adresse de la commande, via le service d'emails intégré à Lovable (aucune clé à fournir).
2. **Objet** : « Votre commande HEMORIA est confirmée — {numéro} »
3. **Contenu** (sobre, chaleureux, lisible sur mobile et ordinateur) :
   - confirmation de la commande ;
   - numéro de commande et montant total ;
   - chaque Memory Frame avec son modèle, son prix et un bouton « Personnaliser mon souvenir » vers son propre lien privé ;
   - adresse de livraison ;
   - « Livraison en 3 à 5 jours ouvrés » ;
   - une phrase indiquant que chaque Memory Frame possède son propre espace de personnalisation.
4. **Déclenchement** : uniquement côté serveur, après la confirmation du paiement Stripe et la création des commandes, quand les liens de personnalisation sont disponibles. Si un lien manque encore, l'envoi a lieu dès que le souvenir est créé (à la vérification suivante ou lors d'une relance de création du souvenir).
5. **Un seul email par commande** : la commande est verrouillée en base avant l'envoi. Un refresh, un webhook Stripe répété ou une nouvelle tentative ne renvoient rien.

Rien d'autre ne change : design, configurateur, panier, checkout, Stripe, Connect et admin restent tels quels. Rien n'est publié.

Le domaine notify.hemoria.fr est encore en attente de vérification : tant qu'il n'est pas vérifié, l'envoi est refusé et la commande reste marquée « à envoyer », donc l'email partira lors de la vérification suivante une fois le domaine actif.

## Tests
- Paiement test 1 cadre puis 2 cadres : un seul envoi par commande, bons liens par cadre.
- Refresh de la page de confirmation et rejeu du traitement : aucun second envoi.
- Aperçu de l'email, build et console propres.

## Détails techniques
- Mise en place des modèles d'email, puis `src/lib/email-templates/order-confirmation.tsx` ajouté au registre.
- Migration : table `order_confirmation_emails` (`stripe_checkout_session_id` PK, `status` pending|sending|sent|failed, `sent_at`, `last_error`, `updated_at`), RLS activé, aucune policy publique (serveur uniquement).
- `src/lib/order-email.server.ts` : `sendOrderConfirmation(sessionId)` — insertion `on conflict do nothing` puis passage conditionnel `pending|failed → sending` (verrou atomique) ; vérifie que toutes les lignes ont un lien ; `sendTemplateEmail('order-confirmation', email, { idempotencyKey: 'order-confirmation-' + sessionId })` ; enregistre sent/failed.
- Appelé à la fin de `fulfillSession`, dans `getOrderStatus` après le retry de provisionnement, et après `retryProvisioning`.
