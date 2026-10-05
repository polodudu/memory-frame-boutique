CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  LOCK TABLE public.user_roles IN EXCLUSIVE MODE;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN RETURN false; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin');
  RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
$$;
REVOKE EXECUTE ON FUNCTION public.claim_first_admin() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_exists() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO authenticated;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TABLE public.frame_models (
  id text PRIMARY KEY DEFAULT ('model-' || substr(gen_random_uuid()::text, 1, 8)),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 100 AND 1000000),
  currency text NOT NULL DEFAULT 'EUR' CHECK (currency = 'EUR'),
  visual text NOT NULL CHECK (visual IN ('oak','black','white','walnut')),
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  image_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.frame_models TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.frame_models TO authenticated;
GRANT ALL ON public.frame_models TO service_role;
ALTER TABLE public.frame_models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active models" ON public.frame_models FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert models" ON public.frame_models FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update models" ON public.frame_models FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete models" ON public.frame_models FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER frame_models_touch BEFORE UPDATE ON public.frame_models FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.frame_models (id, name, price_cents, visual, sort_order) VALUES
 ('oak','Chêne naturel',8900,'oak',1),
 ('black','Noir mat',8900,'black',2),
 ('white','Blanc',8900,'white',3),
 ('walnut','Noyer',8900,'walnut',4);

CREATE TABLE public.site_content (
  key text PRIMARY KEY,
  label text NOT NULL,
  value text NOT NULL CHECK (char_length(value) <= 2000),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT UPDATE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update content" ON public.site_content FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER site_content_touch BEFORE UPDATE ON public.site_content FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.site_content (key, label, value, sort_order) VALUES
 ('header_tagline','Slogan de l’en-tête','Une photo. Toute une histoire.',1),
 ('delivery_badge','Badge livraison (aperçu)','Livraison en 3-5 jours ouvrés',2),
 ('experience_button','Bouton de l’animation','Voir l’expérience',3),
 ('model_label','Titre du choix de modèle','Modèle du cadre',4),
 ('photo_label','Titre de l’import photo','Votre photo',5),
 ('selection_eyebrow','Petit titre de la sélection','Votre sélection',6),
 ('product_name','Nom du produit','Memory Frame',7),
 ('reassurance_delivery','Réassurance livraison','3-5 jours ouvrés',8),
 ('reassurance_privacy','Réassurance confidentialité','Photo privée',9),
 ('price_note','Mention sous le prix','Personnalisation incluse',10),
 ('add_to_cart','Bouton d’achat','Ajouter au panier',11),
 ('availability','Disponibilité','Commandes prochainement disponibles.',12),
 ('footer_tagline','Slogan du pied de page','Vos souvenirs, autrement.',13);

CREATE TABLE public.faq_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL CHECK (char_length(trim(question)) BETWEEN 1 AND 300),
  answer text NOT NULL CHECK (char_length(trim(answer)) BETWEEN 1 AND 2000),
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faq_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.faq_items TO authenticated;
GRANT ALL ON public.faq_items TO service_role;
ALTER TABLE public.faq_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active faq" ON public.faq_items FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert faq" ON public.faq_items FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update faq" ON public.faq_items FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete faq" ON public.faq_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER faq_touch BEFORE UPDATE ON public.faq_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
INSERT INTO public.faq_items (question, answer, sort_order) VALUES
 ('Comment fonctionne le cadre NFC ?','Approchez simplement un smartphone compatible de la zone discrète du cadre. Une notification apparaît et ouvre l’expérience souvenir dans le navigateur.',1),
 ('Faut-il télécharger une application ?','Non. L’expérience s’ouvre directement dans le navigateur du smartphone, sans application ni création de compte pour vos proches.',2),
 ('Quels téléphones sont compatibles ?','La grande majorité des smartphones récents iPhone et Android sont compatibles NFC. Un QR code discret peut aussi assurer l’accès si nécessaire.',3),
 ('Puis-je personnaliser le souvenir après l’achat ?','Oui. Le contenu pourra évoluer après la réception du cadre, sans changer la photo imprimée ni le cadre physique.',4),
 ('Que peut contenir mon souvenir ?','Des photos, une vidéo, une musique et un message personnel, réunis dans un même récit.',5);

CREATE TABLE public.media_assets (
  key text PRIMARY KEY,
  label text NOT NULL,
  description text NOT NULL DEFAULT '',
  storage_path text,
  alt text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.media_assets TO anon, authenticated;
GRANT UPDATE ON public.media_assets TO authenticated;
GRANT ALL ON public.media_assets TO service_role;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads media" ON public.media_assets FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update media" ON public.media_assets FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER media_touch BEFORE UPDATE ON public.media_assets FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
INSERT INTO public.media_assets (key, label, description, alt, sort_order) VALUES
 ('demo_photo','Photo de démonstration','Photo affichée dans le cadre de l’aperçu tant que le visiteur n’a pas importé la sienne.','Photo de démonstration dans le cadre',1),
 ('product_photo','Photo produit','Future vraie photographie du produit (marketing).','Photographie du cadre Memory Frame',2),
 ('marketing_visual','Visuel marketing','Visuel secondaire pour la communication.','Visuel Memory Frame',3);

CREATE TYPE public.order_status AS ENUM ('pending','paid','personalization','production','shipped','delivered','cancelled');
CREATE SEQUENCE public.order_number_seq START 1001;
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE DEFAULT ('MF-' || nextval('public.order_number_seq')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  customer_name text,
  customer_email text,
  frame_model_id text REFERENCES public.frame_models(id) ON DELETE SET NULL,
  model_name text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'EUR',
  photo_path text,
  status public.order_status NOT NULL DEFAULT 'pending',
  stripe_checkout_session_id text UNIQUE,
  stripe_payment_intent_id text
);
GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read orders" ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update orders" ON public.orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER orders_touch BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY "Admins read shop media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'shop-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins upload shop media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'shop-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update shop media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'shop-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete shop media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'shop-media' AND public.has_role(auth.uid(), 'admin'));