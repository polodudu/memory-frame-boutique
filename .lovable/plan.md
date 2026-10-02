# Aperçu en décor réel + cinématique du téléphone corrigée

Ces changements ne touchent que la boutique. Les autres sections, Memory Frame Connect et sa propre animation restent inchangés, et rien n'est publié.

## 1. Aperçu en direct dans un vrai salon
- J'ajoute une photo de salon lumineux : meuble en pierre claire, vase, olivier, lumière chaude et arrière-plan flou, comme sur votre référence.
- Pour chacun des quatre modèles (Chêne, Noir mat, Blanc, Noyer), une version de cette scène montre le cadre posé sur le meuble. Le décor, le cadrage et la lumière sont identiques d'une version à l'autre, avec une zone photo vide (passe-partout seul).
- Votre photo s'insère dans cette zone avec la perspective exacte du cadre posé. Elle est recadrée automatiquement, sans déformation.
- Par-dessus la photo, j'ajoute un léger reflet de verre et une ombre intérieure du passe-partout, pour qu'elle paraisse vraiment derrière la vitre.
- Changer de modèle remplace uniquement le cadre. Importer une photo remplace uniquement l'image à l'intérieur.
- Le choix du modèle, l'import et la mention « Aperçu temporaire » restent comme aujourd'hui.

## 2. Cinématique du téléphone
- **Au départ :** le cadre domine la scène. Le téléphone est éteint (écran noir), placé en bas à droite, en partie hors de l'image, et ne cache jamais le cadre. Une petite indication « Toucher pour découvrir » l'accompagne.
- **Approche (environ 1,6 s) :** le téléphone glisse vers le cadre. Il s'incline et pivote comme dans une vraie main, grossit légèrement avec la profondeur, et son ombre se déplace avec lui. Le mouvement accélère puis ralentit doucement.
- **Détection :** quelques ondes dorées très discrètes apparaissent au contact du cadre, sans aucune interface technique ni fausse notification.
- **Souvenir :** l'écran s'allume en fondu, le téléphone se redresse face au visiteur et la vidéo du souvenir démarre (lecture avec barre de progression qui avance).
- **Retour :** après quelques secondes, le téléphone revient doucement à sa place, écran éteint, prêt à recommencer.
- Je génère une main tenant le téléphone pour éviter l'effet de téléphone qui flotte pendant l'approche. Elle reste discrète et cohérente avec la lumière chaude.
- Pour les personnes qui ont réduit les animations dans leurs réglages, la séquence passe en simple fondu.

## Vérification
- Je teste sur mobile (toucher) et sur ordinateur : position de départ, chaque étape de la séquence, retour à l'état initial et nouvel essai.
- Je teste aussi l'aperçu : import d'une photo, changement de modèle, photo bien droite dans la perspective.

## Détails techniques
- `FRAME_MODELS` reçoit pour chaque modèle `scene: { image, width, height, photoQuad: [tl, tr, br, bl] }`, avec des coins en pourcentage. Une fonction utilitaire calcule la `matrix3d` (homographie) qui place un calque photo rectangulaire dessus. Le recadrage se fait en `object-cover` à l'intérieur de ce calque, donc sans déformation.
- Calques : décor → photo (transformée) → reflet/ombre intérieure (même transformation). Cela reste compatible avec de futurs masques alpha propres à chaque cadre.
- Les scènes sont créées avec l'outil de génération d'images, puis déclinées par modèle avec l'outil d'édition pour garder une géométrie identique. Les coins de la zone photo sont mesurés sur les images finales.
- Hero : `hero-cinematic.tsx` est réécrit sous forme de machine d'état (`idle → approach → detect → play → return`), pilotée par des classes CSS. Les images clés utilisent `transform` 3D (translate, rotateX/Y/Z, scale) et `opacity` uniquement, ce qui reste fluide et peu gourmand sur mobile. Le téléphone et la main forment un PNG transparent, et l'écran est un calque positionné dessus.
- La cinématique reste autonome et n'a aucune dépendance au service de démonstration.
