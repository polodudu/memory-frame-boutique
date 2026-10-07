CREATE TABLE public.order_confirmation_emails (
  stripe_checkout_session_id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed')),
  sent_at timestamptz,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.order_confirmation_emails TO service_role;
ALTER TABLE public.order_confirmation_emails ENABLE ROW LEVEL SECURITY;