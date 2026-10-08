CREATE TABLE public.frame_sizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 60),
  width numeric(7,2) NOT NULL CHECK (width > 0 AND width <= 1000),
  height numeric(7,2) NOT NULL CHECK (height > 0 AND height <= 1000),
  unit text NOT NULL DEFAULT 'cm' CHECK (unit IN ('cm','mm','in')),
  surcharge_cents integer NOT NULL DEFAULT 0 CHECK (surcharge_cents BETWEEN 0 AND 1000000),
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.frame_sizes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.frame_sizes TO authenticated;
GRANT ALL ON public.frame_sizes TO service_role;
ALTER TABLE public.frame_sizes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active sizes" ON public.frame_sizes FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert sizes" ON public.frame_sizes FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update sizes" ON public.frame_sizes FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete sizes" ON public.frame_sizes FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER frame_sizes_touch BEFORE UPDATE ON public.frame_sizes FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.sales_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL DEFAULT '' CHECK (char_length(eyebrow) <= 80),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  subtitle text NOT NULL DEFAULT '' CHECK (char_length(subtitle) <= 400),
  items jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(items) = 'array'),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 400),
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sales_sections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sales_sections TO authenticated;
GRANT ALL ON public.sales_sections TO service_role;
ALTER TABLE public.sales_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active sections" ON public.sales_sections FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert sections" ON public.sales_sections FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update sections" ON public.sales_sections FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete sections" ON public.sales_sections FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER sales_sections_touch BEFORE UPDATE ON public.sales_sections FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

ALTER TABLE public.orders ADD COLUMN frame_size_id uuid, ADD COLUMN size_label text;

INSERT INTO public.frame_sizes (label, width, height, unit, surcharge_cents, sort_order) VALUES
 ('20 × 20 cm', 20, 20, 'cm', 0, 1),
 ('30 × 30 cm', 30, 30, 'cm', 0, 2),
 ('40 × 30 cm', 40, 30, 'cm', 0, 3);

INSERT INTO public.sales_sections (eyebrow, title, subtitle, items, note, sort_order) VALUES
 ('Le principe', 'Comment ça fonctionne ?', 'Une photo imprimée, et derrière elle, toute une histoire.',
  '[{"title":"Choisissez","text":"Votre modèle, votre taille et la photo qui ouvrira votre souvenir."},{"title":"Personnalisez","text":"Après la commande, ajoutez message, photos, vidéo et musique depuis votre espace privé."},{"title":"Partagez","text":"Un smartphone approché du cadre ouvre aussitôt le souvenir."}]'::jsonb,
  '', 1),
 ('Au quotidien', 'Comment utiliser HEMORIA ?', 'Aucune application, aucun compte pour vos proches.',
  '[{"title":"Approchez","text":"Posez le haut du smartphone près du coin du cadre, là où se trouve la puce NFC."},{"title":"Touchez la notification","text":"Elle ouvre le souvenir directement dans le navigateur."},{"title":"Revivez","text":"Photos, message et musique se déroulent en quelques secondes."}]'::jsonb,
  'Sur iPhone, l’écran doit être déverrouillé. Sur Android, le NFC doit être activé dans les réglages.', 2),
 ('Dans la boîte', 'Ce que contient votre Memory Frame', 'Un objet soigné, prêt à être offert.',
  '[{"title":"Le cadre","text":"Dans la finition et la taille choisies."},{"title":"Votre photo imprimée","text":"Bord à bord, sur papier photo de qualité."},{"title":"La puce NFC intégrée","text":"Invisible, sans batterie ni recharge."},{"title":"Votre espace souvenir","text":"Un lien privé pour composer et faire évoluer votre souvenir."}]'::jsonb,
  '', 3),
 ('Votre souvenir', 'Personnalisation du souvenir', 'Chaque Memory Frame possède son propre espace, modifiable à tout moment.',
  '[{"title":"Photo","text":"La photo d’ouverture du souvenir."},{"title":"Message","text":"Quelques mots qui accompagnent l’image."},{"title":"Souvenirs","text":"D’autres photos, une vidéo, une musique."},{"title":"Aperçu","text":"Vérifiez le rendu avant de le partager."}]'::jsonb,
  'Le lien de personnalisation vous est envoyé par e-mail dès la confirmation du paiement.', 4);

INSERT INTO public.faq_items (question, answer, sort_order, active) VALUES
 ('Comment fonctionne le Memory Frame ?', 'Votre photo est imprimée et encadrée. Une puce NFC discrète, intégrée au cadre, ouvre votre souvenir numérique lorsqu’on en approche un smartphone.', 10, true),
 ('Ai-je besoin d’une application ?', 'Non. Le souvenir s’ouvre directement dans le navigateur du smartphone, sans application ni compte à créer.', 11, true),
 ('Est-ce compatible avec iPhone et Android ?', 'Oui. Les iPhone depuis le XR et la grande majorité des smartphones Android récents lisent le NFC.', 12, true),
 ('Que se passe-t-il après ma commande ?', 'Vous recevez un e-mail de confirmation avec un lien privé pour chaque cadre. Nous préparons ensuite votre Memory Frame et l’expédions.', 13, true),
 ('Comment personnaliser mon souvenir ?', 'Ouvrez le lien « Personnaliser mon souvenir » reçu par e-mail, puis laissez-vous guider : photo, message, souvenirs et aperçu.', 14, true),
 ('Puis-je modifier mon souvenir plus tard ?', 'Oui. Le contenu numérique peut évoluer à tout moment depuis votre lien privé, sans changer la photo imprimée ni le cadre.', 15, true),
 ('Que se passe-t-il si je change de téléphone ?', 'Rien ne change : le souvenir est lié au cadre et non au téléphone. N’importe quel smartphone compatible peut l’ouvrir.', 16, true),
 ('Comment fonctionne la puce NFC ?', 'C’est une petite puce sans batterie qui transmet un lien lorsqu’un smartphone l’approche à quelques centimètres. Elle ne contient aucune donnée personnelle.', 17, true),
 ('Combien de temps faut-il pour recevoir mon cadre ?', 'La livraison prend en général 3 à 5 jours ouvrés après la commande.', 18, true),
 ('Quels formats de photo puis-je utiliser ?', 'Les photos JPG ou PNG, jusqu’à 12 Mo. Une photo nette et bien éclairée donne le plus beau rendu.', 19, true),
 ('Puis-je offrir le cadre directement à quelqu’un ?', 'Oui. Il suffit d’indiquer l’adresse du destinataire lors de la commande. Vous gardez le lien de personnalisation.', 20, true),
 ('Que se passe-t-il si le destinataire n’a pas de NFC ?', 'Le souvenir reste accessible depuis n’importe quel navigateur grâce à son lien. La photo encadrée, elle, se suffit à elle-même.', 21, true);