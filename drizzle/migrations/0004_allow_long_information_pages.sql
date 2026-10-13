ALTER TABLE public.site_content DROP CONSTRAINT site_content_value_check;

ALTER TABLE public.site_content ADD CONSTRAINT site_content_value_check
  CHECK (char_length(value) <= CASE
    WHEN key IN ('terms_page', 'privacy_page', 'contact_page', 'delivery_returns_page') THEN 20000
    ELSE 2000
  END);