-- Migration: Loyalty Club, Customer Points, Rewards Catalog, Redemptions & Email Queue

-- 1. LOYALTY CUSTOMERS
CREATE TABLE IF NOT EXISTS public.loyalty_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  email_normalized TEXT UNIQUE NOT NULL,
  phone_normalized TEXT UNIQUE NOT NULL,
  points_balance INTEGER NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  lifetime_points INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_points >= 0),
  last_milestone_notified INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. LOYALTY REWARDS CATALOG
CREATE TABLE IF NOT EXISTS public.loyalty_rewards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  points_cost INTEGER NOT NULL CHECK (points_cost > 0),
  image_url TEXT NOT NULL DEFAULT 'assets/img/cocktails-neon.webp',
  image_position TEXT NOT NULL DEFAULT '50% 50%',
  image_zoom NUMERIC NOT NULL DEFAULT 1,
  stock INTEGER CHECK (stock IS NULL OR stock >= 0),
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. LOYALTY POINTS LEDGER & REDEMPTION VOUCHERS
CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.loyalty_customers(id) ON DELETE CASCADE,
  delta_points INTEGER NOT NULL,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('earn', 'redeem', 'adjust', 'refund')),
  reward_id TEXT REFERENCES public.loyalty_rewards(id) ON DELETE SET NULL,
  reward_title TEXT,
  voucher_code TEXT UNIQUE,
  voucher_status TEXT CHECK (voucher_status IN ('pending', 'delivered', 'cancelled')),
  amount_ars NUMERIC(12,2),
  source TEXT NOT NULL DEFAULT 'admin',
  notes TEXT NOT NULL DEFAULT '',
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_customer_created
  ON public.loyalty_transactions (customer_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_pending_vouchers
  ON public.loyalty_transactions (voucher_status, created_at DESC)
  WHERE voucher_status IS NOT NULL;

-- 4. AUTOMATED EMAIL QUEUE (for Resend / Edge Function / Nico integration)
CREATE TABLE IF NOT EXISTS public.loyalty_email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.loyalty_customers(id) ON DELETE CASCADE,
  customer_code TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  template_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_preview TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed', 'skipped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ
);

-- 5. STRICT ROW LEVEL SECURITY
ALTER TABLE public.loyalty_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_email_queue ENABLE ROW LEVEL SECURITY;

-- Rewards catalog is public read, admin write
DROP POLICY IF EXISTS "Lectura publica de premios club" ON public.loyalty_rewards;
CREATE POLICY "Lectura publica de premios club"
  ON public.loyalty_rewards FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin gestiona premios club" ON public.loyalty_rewards;
CREATE POLICY "Admin gestiona premios club"
  ON public.loyalty_rewards FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Customer PII, transactions & email queue: admin only directly (public goes through scoped SECURITY DEFINER RPCs)
DROP POLICY IF EXISTS "Admin gestiona clientes club" ON public.loyalty_customers;
CREATE POLICY "Admin gestiona clientes club"
  ON public.loyalty_customers FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gestiona movimientos club" ON public.loyalty_transactions;
CREATE POLICY "Admin gestiona movimientos club"
  ON public.loyalty_transactions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gestiona cola de mails club" ON public.loyalty_email_queue;
CREATE POLICY "Admin gestiona cola de mails club"
  ON public.loyalty_email_queue FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 6. REALTIME PUBLICATIONS
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['loyalty_customers', 'loyalty_rewards', 'loyalty_transactions', 'loyalty_email_queue'] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;

-- 7. SEED DEFAULT LOYALTY SETTINGS & INITIAL REWARDS
INSERT INTO public.site_settings (key, value, updated_at)
VALUES (
  'loyalty_settings',
  '{
    "enabled": true,
    "pointsPer1000Ars": 100,
    "pointsPerVisit": 1000,
    "nearRewardThresholdPct": 70,
    "autoEmailEnabled": true,
    "emailSenderName": "Mery La Previa"
  }'::jsonb,
  now()
)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.loyalty_rewards (id, title, description, points_cost, image_url, stock, active, sort_order) VALUES
  (
    'descuento-50-club',
    '50% de descuento',
    'Canjeá 50% OFF en tu consumo de la noche en La Previa.',
    10000,
    'assets/img/neon-wall-mery.webp',
    NULL,
    true,
    1
  ),
  (
    'trago-gratis-club',
    'Trago gratis',
    '1 cocktail de autor o trago clásico de la barra 11:11 sin cargo.',
    20000,
    'assets/img/cocktails-neon.webp',
    NULL,
    true,
    2
  ),
  (
    'hamburguesa-gratis-club',
    'Hamburguesa gratis',
    '1 hamburguesa de la carta a elección sin cargo para disfrutar en tu mesa.',
    30000,
    'assets/img/steak-flash.webp',
    NULL,
    true,
    3
  ),
  (
    'combo-gratis-club',
    'Combo gratis',
    'Combo completo de hamburguesa + papas + trago de cortesía del Club.',
    50000,
    'assets/img/wine-mery.webp',
    NULL,
    true,
    4
  )
ON CONFLICT (id) DO NOTHING;

-- 8. CODE GENERATORS (PRIVATE TO SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.generate_loyalty_customer_code(p_name TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chars CONSTANT TEXT := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_first TEXT;
  v_candidate TEXT;
  v_suffix TEXT;
  v_attempt INTEGER := 0;
  i INTEGER;
BEGIN
  v_first := upper(regexp_replace(
    translate(
      split_part(trim(COALESCE(p_name, '')), ' ', 1),
      'áéíóúÁÉÍÓÚñÑüÜ',
      'aeiouAEIOUnNuU'
    ),
    '[^A-Za-z]',
    '',
    'g'
  ));
  IF length(v_first) < 2 THEN
    v_first := 'MERY';
  END IF;
  v_first := substr(v_first, 1, 5);

  LOOP
    v_attempt := v_attempt + 1;
    v_suffix := '';
    FOR i IN 1..4 LOOP
      v_suffix := v_suffix || substr(chars, floor(random() * length(chars))::int + 1, 1);
    END LOOP;
    v_candidate := v_first || '-' || v_suffix;
    IF NOT EXISTS (SELECT 1 FROM public.loyalty_customers WHERE customer_code = v_candidate) THEN
      RETURN v_candidate;
    END IF;
    EXIT WHEN v_attempt >= 40;
  END LOOP;

  RETURN v_first || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
END;
$$;

REVOKE ALL ON FUNCTION public.generate_loyalty_customer_code(TEXT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.generate_loyalty_voucher_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chars CONSTANT TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code TEXT;
  i INTEGER;
BEGIN
  LOOP
    v_code := 'CJ-';
    FOR i IN 1..4 LOOP
      v_code := v_code || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM public.loyalty_transactions WHERE voucher_code = v_code) THEN
      RETURN v_code;
    END IF;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_loyalty_voucher_code() FROM PUBLIC, anon, authenticated;

-- 9. PUBLIC SCOPED RPCS (anon + authenticated)
CREATE OR REPLACE FUNCTION public.register_loyalty_customer(
  p_name TEXT,
  p_email TEXT,
  p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT := trim(COALESCE(p_name, ''));
  v_email TEXT := trim(COALESCE(p_email, ''));
  v_phone TEXT := trim(COALESCE(p_phone, ''));
  v_email_norm TEXT := lower(v_email);
  v_phone_norm TEXT := regexp_replace(v_phone, '\D', '', 'g');
  v_existing public.loyalty_customers%ROWTYPE;
  v_created public.loyalty_customers%ROWTYPE;
  v_code TEXT;
  v_auto_email BOOLEAN := true;
BEGIN
  IF length(v_name) < 2 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Ingresá tu nombre completo.');
  END IF;
  IF v_email_norm !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Ingresá un email válido.');
  END IF;
  IF length(v_phone_norm) < 8 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Ingresá un teléfono válido con código de área.');
  END IF;

  SELECT * INTO v_existing
  FROM public.loyalty_customers
  WHERE email_normalized = v_email_norm
     OR phone_normalized = v_phone_norm
  ORDER BY created_at ASC
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'ok', true,
      'already_registered', true,
      'customer_code', v_existing.customer_code,
      'name', v_existing.name,
      'points_balance', v_existing.points_balance,
      'lifetime_points', v_existing.lifetime_points,
      'created_at', v_existing.created_at
    );
  END IF;

  v_code := public.generate_loyalty_customer_code(v_name);

  INSERT INTO public.loyalty_customers (
    customer_code, name, email, phone, email_normalized, phone_normalized
  ) VALUES (
    v_code, v_name, v_email, v_phone, v_email_norm, v_phone_norm
  )
  RETURNING * INTO v_created;

  SELECT COALESCE((value->>'autoEmailEnabled')::boolean, true)
  INTO v_auto_email
  FROM public.site_settings
  WHERE key = 'loyalty_settings';

  IF COALESCE(v_auto_email, true) THEN
    INSERT INTO public.loyalty_email_queue (
      customer_id, customer_code, recipient_email, template_key, subject, body_preview, payload
    ) VALUES (
      v_created.id,
      v_created.customer_code,
      v_created.email,
      'welcome',
      '¡Bienvenido al Club Mery La Previa! Tu N° de cliente es ' || v_created.customer_code,
      'Hola ' || v_created.name || ', ya sos parte del Club Mery La Previa. Mostrá tu código ' || v_created.customer_code || ' al pedir la cuenta para sumar puntos y canjear premios.',
      jsonb_build_object('customer_code', v_created.customer_code, 'name', v_created.name)
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'already_registered', false,
    'customer_code', v_created.customer_code,
    'name', v_created.name,
    'points_balance', v_created.points_balance,
    'lifetime_points', v_created.lifetime_points,
    'created_at', v_created.created_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.register_loyalty_customer(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_loyalty_customer(TEXT, TEXT, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.lookup_loyalty_customer(p_query TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_raw TEXT := trim(COALESCE(p_query, ''));
  v_digits TEXT := regexp_replace(v_raw, '\D', '', 'g');
  v_customer public.loyalty_customers%ROWTYPE;
  v_redemptions JSONB;
  v_transactions JSONB;
BEGIN
  IF v_raw = '' THEN
    RETURN jsonb_build_object('found', false, 'error', 'Ingresá tu N° de cliente, email o teléfono.');
  END IF;

  SELECT * INTO v_customer
  FROM public.loyalty_customers
  WHERE upper(customer_code) = upper(v_raw)
     OR email_normalized = lower(v_raw)
     OR (length(v_digits) >= 8 AND phone_normalized = v_digits)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(r) ORDER BY r.created_at DESC), '[]'::jsonb)
  INTO v_redemptions
  FROM (
    SELECT voucher_code, reward_id, reward_title, delta_points, voucher_status, delivered_at, created_at
    FROM public.loyalty_transactions
    WHERE customer_id = v_customer.id
      AND tx_type = 'redeem'
    ORDER BY created_at DESC
    LIMIT 10
  ) r;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.created_at DESC), '[]'::jsonb)
  INTO v_transactions
  FROM (
    SELECT delta_points, tx_type, reward_title, voucher_code, voucher_status, notes, created_at
    FROM public.loyalty_transactions
    WHERE customer_id = v_customer.id
    ORDER BY created_at DESC
    LIMIT 10
  ) t;

  RETURN jsonb_build_object(
    'found', true,
    'customer', jsonb_build_object(
      'customer_code', v_customer.customer_code,
      'name', v_customer.name,
      'points_balance', v_customer.points_balance,
      'lifetime_points', v_customer.lifetime_points,
      'created_at', v_customer.created_at
    ),
    'redemptions', v_redemptions,
    'transactions', v_transactions
  );
END;
$$;

REVOKE ALL ON FUNCTION public.lookup_loyalty_customer(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_loyalty_customer(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.request_loyalty_redemption(
  p_customer_code TEXT,
  p_reward_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer public.loyalty_customers%ROWTYPE;
  v_reward public.loyalty_rewards%ROWTYPE;
  v_voucher TEXT;
  v_new_balance INTEGER;
  v_auto_email BOOLEAN := true;
BEGIN
  IF trim(COALESCE(p_customer_code, '')) = '' OR trim(COALESCE(p_reward_id, '')) = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Faltan datos para procesar el canje.');
  END IF;

  SELECT * INTO v_customer
  FROM public.loyalty_customers
  WHERE upper(customer_code) = upper(trim(p_customer_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'No encontramos ese N° de cliente.');
  END IF;

  SELECT * INTO v_reward
  FROM public.loyalty_rewards
  WHERE id = trim(p_reward_id)
  FOR UPDATE;

  IF NOT FOUND OR NOT v_reward.active THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Este premio ya no está disponible.');
  END IF;

  IF v_reward.stock IS NOT NULL AND v_reward.stock <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Se agotó el stock de este premio.');
  END IF;

  IF v_customer.points_balance < v_reward.points_cost THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'Te faltan ' || (v_reward.points_cost - v_customer.points_balance) || ' puntos para canjear este premio.'
    );
  END IF;

  v_new_balance := v_customer.points_balance - v_reward.points_cost;
  v_voucher := public.generate_loyalty_voucher_code();

  UPDATE public.loyalty_customers
  SET points_balance = v_new_balance,
      last_milestone_notified = LEAST(last_milestone_notified, v_new_balance),
      updated_at = now()
  WHERE id = v_customer.id;

  IF v_reward.stock IS NOT NULL THEN
    UPDATE public.loyalty_rewards
    SET stock = stock - 1,
        updated_at = now()
    WHERE id = v_reward.id;
  END IF;

  INSERT INTO public.loyalty_transactions (
    customer_id, delta_points, tx_type, reward_id, reward_title, voucher_code, voucher_status, source, notes
  ) VALUES (
    v_customer.id,
    -v_reward.points_cost,
    'redeem',
    v_reward.id,
    v_reward.title,
    v_voucher,
    'pending',
    'web_redeem',
    'Canje solicitado desde la web'
  );

  SELECT COALESCE((value->>'autoEmailEnabled')::boolean, true)
  INTO v_auto_email
  FROM public.site_settings
  WHERE key = 'loyalty_settings';

  IF COALESCE(v_auto_email, true) THEN
    INSERT INTO public.loyalty_email_queue (
      customer_id, customer_code, recipient_email, template_key, subject, body_preview, payload
    ) VALUES (
      v_customer.id,
      v_customer.customer_code,
      v_customer.email,
      'redemption_created',
      'Tu código de canje Mery La Previa: ' || v_voucher,
      'Canjeaste "' || v_reward.title || '" por ' || v_reward.points_cost || ' puntos. Mostrá el código ' || v_voucher || ' a la moza. Tu nuevo saldo es ' || v_new_balance || ' puntos.',
      jsonb_build_object(
        'voucher_code', v_voucher,
        'reward_id', v_reward.id,
        'reward_title', v_reward.title,
        'points_cost', v_reward.points_cost,
        'points_balance', v_new_balance
      )
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'voucher_code', v_voucher,
    'reward_title', v_reward.title,
    'points_cost', v_reward.points_cost,
    'points_balance', v_new_balance
  );
END;
$$;

REVOKE ALL ON FUNCTION public.request_loyalty_redemption(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.request_loyalty_redemption(TEXT, TEXT) TO anon, authenticated;

-- 10. ADMIN-ONLY RPCS (protected against anon)
CREATE OR REPLACE FUNCTION public.award_loyalty_points(
  p_customer_code TEXT,
  p_points INTEGER,
  p_amount_ars NUMERIC DEFAULT NULL,
  p_source TEXT DEFAULT 'admin',
  p_notes TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer public.loyalty_customers%ROWTYPE;
  v_prev_balance INTEGER;
  v_new_balance INTEGER;
  v_tx_type TEXT;
  v_threshold_pct NUMERIC := 70;
  v_auto_email BOOLEAN := true;
  v_unlocked RECORD;
  v_next RECORD;
  v_missing INTEGER;
BEGIN
  IF auth.role() = 'anon' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_points IS NULL OR p_points = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'La cantidad de puntos debe ser distinta de 0.');
  END IF;

  SELECT * INTO v_customer
  FROM public.loyalty_customers
  WHERE upper(customer_code) = upper(trim(COALESCE(p_customer_code, '')))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'No se encontró ese N° de cliente.');
  END IF;

  v_prev_balance := v_customer.points_balance;
  v_new_balance := v_prev_balance + p_points;

  IF v_new_balance < 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'El saldo no puede quedar negativo.');
  END IF;

  v_tx_type := CASE WHEN p_points > 0 THEN 'earn' ELSE 'adjust' END;

  UPDATE public.loyalty_customers
  SET points_balance = v_new_balance,
      lifetime_points = CASE WHEN p_points > 0 THEN lifetime_points + p_points ELSE lifetime_points END,
      updated_at = now()
  WHERE id = v_customer.id;

  INSERT INTO public.loyalty_transactions (
    customer_id, delta_points, tx_type, amount_ars, source, notes
  ) VALUES (
    v_customer.id,
    p_points,
    v_tx_type,
    p_amount_ars,
    COALESCE(NULLIF(trim(p_source), ''), 'admin'),
    COALESCE(trim(p_notes), '')
  );

  SELECT
    COALESCE((value->>'nearRewardThresholdPct')::numeric, 70),
    COALESCE((value->>'autoEmailEnabled')::boolean, true)
  INTO v_threshold_pct, v_auto_email
  FROM public.site_settings
  WHERE key = 'loyalty_settings';

  IF p_points > 0 AND COALESCE(v_auto_email, true) THEN
    SELECT id, title, points_cost INTO v_unlocked
    FROM public.loyalty_rewards
    WHERE active = true
      AND (stock IS NULL OR stock > 0)
      AND points_cost > v_prev_balance
      AND points_cost <= v_new_balance
    ORDER BY points_cost DESC
    LIMIT 1;

    IF FOUND THEN
      INSERT INTO public.loyalty_email_queue (
        customer_id, customer_code, recipient_email, template_key, subject, body_preview, payload
      ) VALUES (
        v_customer.id,
        v_customer.customer_code,
        v_customer.email,
        'reward_unlocked',
        '¡Ya podés canjear "' || v_unlocked.title || '" en Mery La Previa!',
        'Sumaste ' || p_points || ' puntos (total: ' || v_new_balance || ' pts) y ya alcanzaste para canjear "' || v_unlocked.title || '".',
        jsonb_build_object('reward_id', v_unlocked.id, 'reward_title', v_unlocked.title, 'points_balance', v_new_balance)
      );
      UPDATE public.loyalty_customers
      SET last_milestone_notified = v_unlocked.points_cost
      WHERE id = v_customer.id;
    ELSE
      SELECT id, title, points_cost INTO v_next
      FROM public.loyalty_rewards
      WHERE active = true
        AND (stock IS NULL OR stock > 0)
        AND points_cost > v_new_balance
      ORDER BY points_cost ASC
      LIMIT 1;

      IF FOUND
        AND v_customer.last_milestone_notified < v_next.points_cost
        AND ((v_new_balance::numeric / v_next.points_cost) * 100 >= COALESCE(v_threshold_pct, 70)) THEN
        v_missing := v_next.points_cost - v_new_balance;
        INSERT INTO public.loyalty_email_queue (
          customer_id, customer_code, recipient_email, template_key, subject, body_preview, payload
        ) VALUES (
          v_customer.id,
          v_customer.customer_code,
          v_customer.email,
          'near_reward',
          '¡Estás a ' || v_missing || ' puntos de tu "' || v_next.title || '"!',
          'Hola ' || v_customer.name || ', ya tenés ' || v_new_balance || ' puntos. Te faltan solo ' || v_missing || ' puntos para canjear "' || v_next.title || '".',
          jsonb_build_object('reward_id', v_next.id, 'reward_title', v_next.title, 'missing_points', v_missing, 'points_balance', v_new_balance)
        );
        UPDATE public.loyalty_customers
        SET last_milestone_notified = v_next.points_cost
        WHERE id = v_customer.id;
      END IF;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'customer_code', v_customer.customer_code,
    'name', v_customer.name,
    'delta_points', p_points,
    'points_balance', v_new_balance
  );
END;
$$;

REVOKE ALL ON FUNCTION public.award_loyalty_points(TEXT, INTEGER, NUMERIC, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.award_loyalty_points(TEXT, INTEGER, NUMERIC, TEXT, TEXT) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.resolve_loyalty_redemption(
  p_voucher_code TEXT,
  p_action TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tx public.loyalty_transactions%ROWTYPE;
  v_refund INTEGER;
  v_new_balance INTEGER;
BEGIN
  IF auth.role() = 'anon' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_action NOT IN ('deliver', 'cancel') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Acción inválida.');
  END IF;

  SELECT * INTO v_tx
  FROM public.loyalty_transactions
  WHERE upper(voucher_code) = upper(trim(COALESCE(p_voucher_code, '')))
    AND tx_type = 'redeem'
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Código de canje no encontrado.');
  END IF;

  IF v_tx.voucher_status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Este canje ya fue resuelto (' || v_tx.voucher_status || ').');
  END IF;

  IF p_action = 'deliver' THEN
    UPDATE public.loyalty_transactions
    SET voucher_status = 'delivered',
        delivered_at = now()
    WHERE id = v_tx.id;

    SELECT points_balance INTO v_new_balance
    FROM public.loyalty_customers
    WHERE id = v_tx.customer_id;

    RETURN jsonb_build_object(
      'ok', true,
      'voucher_code', v_tx.voucher_code,
      'voucher_status', 'delivered',
      'points_balance', v_new_balance
    );
  END IF;

  -- Cancel & refund points + stock
  v_refund := abs(v_tx.delta_points);

  UPDATE public.loyalty_transactions
  SET voucher_status = 'cancelled'
  WHERE id = v_tx.id;

  UPDATE public.loyalty_customers
  SET points_balance = points_balance + v_refund,
      updated_at = now()
  WHERE id = v_tx.customer_id
  RETURNING points_balance INTO v_new_balance;

  IF v_tx.reward_id IS NOT NULL THEN
    UPDATE public.loyalty_rewards
    SET stock = CASE WHEN stock IS NOT NULL THEN stock + 1 ELSE NULL END,
        updated_at = now()
    WHERE id = v_tx.reward_id;
  END IF;

  INSERT INTO public.loyalty_transactions (
    customer_id, delta_points, tx_type, reward_id, reward_title, source, notes
  ) VALUES (
    v_tx.customer_id,
    v_refund,
    'refund',
    v_tx.reward_id,
    v_tx.reward_title,
    'admin',
    'Devolución por canje cancelado (' || v_tx.voucher_code || ')'
  );

  RETURN jsonb_build_object(
    'ok', true,
    'voucher_code', v_tx.voucher_code,
    'voucher_status', 'cancelled',
    'points_balance', v_new_balance
  );
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_loyalty_redemption(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_loyalty_redemption(TEXT, TEXT) TO authenticated, service_role;
