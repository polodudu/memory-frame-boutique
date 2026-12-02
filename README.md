# Memory Frame Boutique

Construis un nouveau projet Lovable séparé nommé "Memory Frame — Boutique" pour le site de vente de Memory Frame. NE MODIFIE PAS le projet existant Memory Frame Connect (ID 71df30c4-e804-4058-aee0-89cd5a7644cd). Ne publie rien.

OBJECTIF
Créer une landing page e-commerce premium, émotionnelle et très visuelle pour un cadre photo connecté NFC. Il n’y a qu’un produit cœur avec plusieurs modèles de cadres. Le site doit donner l’impression d’une marque de décoration/cadeau haut de gamme, pas d’un produit technologique.

DA / IDENTITÉ VISUELLE — À RESPECTER STRICTEMENT
- Palette principale : ivoire/crème #FAF7F2, sable #EADFCC, taupe #B89F7A, brun bois #8B6F4E, anthracite #1F1F1F.
- Touches doré/bronzé très discrètes uniquement en accent.
- 70% surfaces claires, 20% sombre, 10% bois/doré.
- Titres en serif élégante, textes en sans-serif moderne.
- Photographies chaleureuses, naturelles, lumière douce, ambiance intérieure premium.
- Beaucoup d’espace, bordures fines, rayons doux, ombres légères.
- Pas de bleu électrique, pas d’esthétique SaaS froide, pas d’interface gadget NFC.
- Responsive mobile-first impeccable.
- Animations sobres et premium, jamais excessives.

STRUCTURE DE LA PAGE
1. HEADER
Logo texte "Memory Frame", navigation discrète : Le concept, Nos cadres, Comment ça marche, FAQ, CTA "Commander". Header transparent/sur fond clair selon la section.

2. HERO
Grand titre émotionnel : "Bien plus qu’un cadre." Sous-titre expliquant qu’il suffit d’approcher son smartphone pour découvrir une expérience composée de souvenirs. Visuel principal : cadre bois premium en situation réelle avec une photo romantique de démonstration. Petit rappel visuel du NFC près du cadre. CTA principal "Personnaliser mon cadre". CTA secondaire "Voir comment ça marche". Ne pas surcharger.

3. SECTION CENTRALE — CRÉATION DU CADRE
Titre : "Créez votre cadre en quelques clics". Sous-titre : "Importez votre photo et visualisez immédiatement le rendu avant de découvrir l’expérience."
Construire une vraie interface interactive : Étape 1 choix du modèle de cadre (Chêne naturel, Noir mat, Blanc, Noyer). Étape 2 import d’une photo JPG/PNG. Étape 3 aperçu photoréaliste du cadre avec la photo intégrée.

POINT CRITIQUE : LE COMPOSITING DE LA PHOTO
L’aperçu doit être conçu comme un vrai système de mockup produit, pas comme une simple image avec object-fit.
- Chaque modèle doit être data-driven.
- Prévoir pour chaque modèle des paramètres d’intégration : ratio de zone photo, position, perspective/transform, bordures, ombres et profondeur.
- La photo utilisateur doit être recadrée automatiquement dans la zone prévue, sans demander à l’utilisateur de déplacer/zoomer manuellement.
- Conserver visuellement au-dessus de la photo les bordures, passe-partout, ombres et éléments du cadre.
- La photo doit sembler physiquement insérée dans le cadre.
- Utiliser des calques séparés pour la zone photo, le cadre et les ombres/reflets.
- Prévoir une architecture permettant plus tard d’utiliser, pour chaque modèle, un véritable asset de cadre avec masque/alpha et couche d’ombre dédiée afin d’obtenir un rendu parfaitement réaliste.
- Ne jamais ajouter de gros contrôles de déplacement/zoom à l’utilisateur.
- Le rendu par défaut doit être excellent.
- Ajouter un état vide élégant avant upload.
- Après upload, afficher une petite mention : "Aperçu temporaire — votre photo n’est pas enregistrée."
- CTA : "Voir l’expérience de démonstration →"

4. PRÉVISUALISATION / MODE DÉMO
Le bouton doit préparer l’architecture pour se connecter à Memory Frame Connect via un endpoint configurable. NE PAS créer une seconde animation indépendante.
Prévoir un service preview clairement isolé qui pourra : envoyer la photo temporaire ; créer une session de prévisualisation éphémère ; recevoir une URL de démo ; ouvrir cette URL.
La prévisualisation ne doit jamais devenir un souvenir permanent. Prévoir une durée de vie courte et une stratégie de nettoyage côté serveur.
L’intégration réelle avec app.memoryframe.fr sera configurée ultérieurement. Pour l’instant, si l’endpoint n’est pas configuré, utiliser un mode démo local propre avec une URL mock et ne pas bloquer la page.

5. COMMENT ÇA MARCHE
4 étapes avec visuels : 1. Approchez votre smartphone du cadre. 2. Une notification apparaît et l’expérience s’ouvre. 3. Découvrez photos, vidéo, musique et message. 4. Revivez et partagez votre souvenir.
Expliquer simplement que le NFC ne stocke pas les photos : il ouvre le souvenir.

6. CONTENU DU SOUVENIR
Section sombre premium avec visuel smartphone : Photos, Vidéo, Musique, Message. Expliquer que le cadre physique devient une porte vers une expérience numérique.

7. OCCASIONS
Couple, anniversaire, mariage, famille, naissance, voyage, hommage, etc. Visuels circulaires/cartes très élégants.

8. LE PRODUIT
Présentation des cadres et caractéristiques. Mettre en avant : cadre premium, NFC discret, plusieurs modèles, simplicité. Prévoir données éditables plus tard via CMS.

9. PRIX / COMMANDE
Bloc produit clair, prix configurable, modèle sélectionnable, CTA d’achat. Ne pas figer le prix en dur dans le code : créer une structure de données/configuration. Prévoir l’intégration Stripe ultérieurement sans implémenter de paiement fictif.

10. FAQ
Questions : fonctionnement NFC, application nécessaire, compatibilité, personnalisation après achat, durée de disponibilité, ajout vidéo/musique, etc. FAQ éditable plus tard.

11. CTA FINAL
Message émotionnel + "Créer mon cadre".

CMS / ADMIN
Prévoir l’architecture pour un espace admin protégé permettant plus tard de gérer sans code : prix ; modèles de cadres ; noms/descriptions ; images des cadres ; textes des sections ; FAQ ; disponibilité/stock ; ordre des sections si possible.
Ne pas construire un CMS inutilement complexe : privilégier une structure simple, extensible et propre.

STATISTIQUES
Prévoir une architecture admin pour afficher plus tard : visiteurs ; pages vues ; sources de trafic ; appareils ; taux de conversion ; commandes ; chiffre d’affaires ; évolution temporelle. Ne pas inventer de données. Les composants peuvent être prêts avec états vides.

ARCHITECTURE
- TypeScript + React + Tailwind/shadcn selon stack Lovable.
- Composants propres et réutilisables.
- Les modèles de cadres doivent être des données, pas dupliqués dans le JSX.
- Séparer clairement : UI boutique, preview composer, service d’intégration Memory Frame, données produit, admin.
- Prévoir variables d’environnement pour l’URL du moteur : MEMORY_FRAME_APP_URL et endpoint de preview.
- Ne jamais exposer de secrets côté client.
- Prévoir une couche de service pour les appels API futurs.
- SEO de base : title, meta description, Open Graph, structure H1/H2, alt text.
- Accessibilité correcte, focus clavier, boutons explicites.
- Performance : lazy-load des images non critiques.

IMPORTANT
Le résultat doit ressembler à une vraie marque premium dès la première version. Priorité absolue à la qualité visuelle de la section de prévisualisation et au réalisme du cadre. Ne modifie pas l’animation existante de Memory Frame Connect. Ne publie pas le projet.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://memory-frame-boutique.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a2f0e0be-ee6b-428c-9c89-b90123290d55).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
