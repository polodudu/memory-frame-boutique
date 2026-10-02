# Memory Frame — Boutique

## Objectif
Créer dans ce projet distinct une boutique e-commerce premium, émotionnelle et très visuelle, sans toucher à Memory Frame Connect et sans publication.

## Réalisation
- Définir l’identité visuelle ivoire, sable, bois, anthracite et bronze discret, avec titres serif et textes sans-serif.
- Construire la page complète : en-tête, scène principale, configurateur, démonstration, fonctionnement, contenu du souvenir, occasions, produit, commande, FAQ et appel final.
- Générer les photographies d’ambiance nécessaires, chaleureuses et cohérentes avec une marque de décoration haut de gamme.
- Créer un configurateur mobile-first avec quatre modèles pilotés par données, import JPG/PNG, recadrage automatique et composition en calques (photo, passe-partout, cadre, ombres et reflets).
- Isoler le service de prévisualisation : endpoint configurable côté serveur, session temporaire courte et repli local propre si aucune intégration n’est configurée.
- Structurer les produits, prix, contenus et FAQ dans des données éditables, sans paiement fictif ni prix dispersé dans l’interface.
- Préparer un espace admin protégé à compléter plus tard, avec gestion de contenu et statistiques en états vides, sans inventer de données.
- Ajouter les métadonnées SEO, les textes alternatifs, les états clavier et les chargements différés adaptés.

## Détails techniques
- React, TypeScript, Tailwind et composants existants du projet.
- Les secrets et URLs privées restent côté serveur ; le navigateur appelle une fonction serveur dédiée.
- Le mode local crée seulement une URL de démonstration éphémère et ne conserve jamais la photo.
- La structure du compositeur accepte ultérieurement des assets PNG transparents et des masques propres à chaque cadre.
- Vérification finale sur ordinateur et mobile, incluant import d’image, changement de modèle, FAQ et ouverture de démonstration.

## Hors périmètre
- Aucun changement dans le projet Memory Frame Connect.
- Aucune publication.
- Aucun paiement Stripe réel et aucun CMS complexe à ce stade.
