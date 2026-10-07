# Email de confirmation HEMORIA

## Statut actuel du domaine
`notify.hemoria.fr` est **en attente de vérification** (DNS IONOS pas encore détectés : TXT `_lovable-email`, NS `notify` → ns3/ns4.lovable.cloud). Le code peut être préparé dès maintenant ; **aucun email ne partira tant que le domaine n'est pas vérifié**. Les tests d'envoi réels (1 à 5) ne pourront être faits qu'après la vérification. D'ici là, chaque tentative est enregistrée comme « Échec — domaine non vérifié » et pourra être renvoyée depuis l'admin.

## Ce qui sera fait
1. **Système d'email** : service d'emails intégré à Lovable, expéditeur `HEMORIA <noreply@notify.hemoria.fr>`. Aucune clé à fournir.
2. **Modèle d'email** (sobre, chaleureux, lisible sur mobile et ordinateur) :
   - Objet : « Votre commande HEMORIA est confirmée — {numéro} »
   - Nom HEMORIA, confirmation de la commande et du paiement, numéro(s), total, adresse de livraison, délai de 3 à 5 jours ouvrés.
   - Une carte par cadre : modèle, prix, bouton « Personnaliser mon souvenir » avec le lien privé exact de cette ligne.
   - Une phrase invitant à personnaliser son souvenir dès maintenant.
3. **Déclenchement** : uniquement côté serveur, après un paiement Stripe confirmé et la création des commandes, une fois les souvenirs créés dans Memory Frame Connect (pour que les liens soient présents). Si un lien manque encore, l'envoi attend que le souvenir soit créé (nouvelle tentative automatique ou via l'admin).
4. **Une commande = un seul email** : la commande (session de paiement) est verrouillée en base avant l'envoi. Un refresh de la page, un événement Stripe rejoué ou une nouvelle tentative technique ne renvoient rien. Lovable reçoit aussi une clé anti-doublon unique par commande.
5. **Admin → Commandes** : nouvelle colonne « Email » : Non envoyé / Envoyé / Échec, avec date du dernier envoi et message d'erreur. Bouton « Renvoyer l'email » visible seulement en cas d'échec ou de non-envoi, réservé aux admins.

Rien d'autre ne change : design, configurateur, panier, checkout, Stripe et Connect restent tels quels (seul un appel d'envoi est ajouté après la création des commandes). Rien n'est publié.

## Tests prévus
- Tests automatiques : verrou anti-doublon (2 appels → 1 seul envoi), un cadre → un lien, deux cadres → deux liens associés aux bonnes lignes.
- Paiement test 1 cadre et 2 cadres, rejeu, refresh de la page de confirmation : vérification via les journaux d'envoi (une seule entrée par commande).
- Aperçu de l'email mobile/ordinateur, build et console propres.
- Les envois réels seront confirmés dès que le domaine sera vérifié.

## Détails techniques
- `email_domain--scaffold_transactional_email_templates`, puis `src/lib/email-templates/order-confirmation.tsx` enregistré dans le registre.
- Migration : table `order_confirmation_emails` (`stripe_checkout_session_id` PK, `status` non_envoye|envoi|envoye|echec, `sent_at`, `last_error`, `attempts`, `updated_at`) ; RLS : lecture admin via `has_role`, écritures uniquement serveur.
- `src/lib/order-email.server.ts` : `sendOrderConfirmation(sessionId)` — verrou par `insert ... on conflict do nothing` / mise à jour conditionnelle `status in (non_envoye, echec)` → `envoi`, vérifie que toutes les lignes ont un lien, appelle `sendTemplateEmail('order-confirmation', email, { idempotencyKey: 'order-confirmation-' + sessionId })`, enregistre envoyé/échec (suppression destinataire = échec explicite).
- Appelé à la fin de `fulfillSession` et après les retries de provisionnement (`getOrderStatus`, `retryProvisioning`) ; action admin `resendOrderConfirmation` protégée par rôle admin.
- Admin `commandes.tsx` : colonne Email + bouton, lecture de la nouvelle table.
