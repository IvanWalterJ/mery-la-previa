-- =============================================================================
-- MERY LA PREVIA — Esquema Completo de Base de Datos, Storage y Tiempo Real
-- Instrucciones:
-- 1. Creá un proyecto nuevo en https://supabase.com
-- 2. Abrí "SQL Editor" -> "New Query", pegá todo este script y dale a "Run".
-- 3. Para crear los usuarios de las chicas: andá a "Authentication" -> "Users"
--    -> "Add user" -> "Create new user" (Email + Password, con Auto Confirm).
-- =============================================================================

-- 1. TABLA DE CATEGORÍAS DE LA CARTA
CREATE TABLE IF NOT EXISTS public.menu_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Menu block discriminator: 'drinks' (Tragos & Bebidas) | 'food' (La Carta)
ALTER TABLE public.menu_categories ADD COLUMN IF NOT EXISTS section_type TEXT NOT NULL DEFAULT 'drinks';

-- 2. TABLA DE PLATOS, TRAGOS Y VINOS
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.menu_categories(slug) ON UPDATE CASCADE ON DELETE CASCADE,
  name TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL,
  short_desc TEXT NOT NULL DEFAULT '',
  detail_copy TEXT NOT NULL DEFAULT '',
  pairing_note TEXT NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT NOT NULL DEFAULT 'assets/img/ice-cube-previa.webp',
  image_position TEXT NOT NULL DEFAULT '50% 50%',
  image_zoom NUMERIC NOT NULL DEFAULT 1,
  modal_image_position TEXT NOT NULL DEFAULT '50% 50%',
  modal_image_zoom NUMERIC NOT NULL DEFAULT 1,
  available BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS image_position TEXT NOT NULL DEFAULT '50% 50%';
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS image_zoom NUMERIC NOT NULL DEFAULT 1;
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS modal_image_position TEXT NOT NULL DEFAULT '50% 50%';
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS modal_image_zoom NUMERIC NOT NULL DEFAULT 1;

-- 3. ROW LEVEL SECURITY (Lectura pública en vivo, escritura solo usuarios logueados)
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de categorias" ON public.menu_categories;
CREATE POLICY "Lectura publica de categorias"
  ON public.menu_categories FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin gestiona categorias" ON public.menu_categories;
CREATE POLICY "Admin gestiona categorias"
  ON public.menu_categories FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Lectura publica de platos" ON public.menu_items;
CREATE POLICY "Lectura publica de platos"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin gestiona platos" ON public.menu_items;
CREATE POLICY "Admin gestiona platos"
  ON public.menu_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 4. BUCKET DE STORAGE PARA FOTOS DE LA CARTA (menu-images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-images', 'menu-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Fotos publicas de la carta" ON storage.objects;
CREATE POLICY "Fotos publicas de la carta"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "Admin sube y edita fotos de la carta" ON storage.objects;
CREATE POLICY "Admin sube y edita fotos de la carta"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'menu-images')
  WITH CHECK (bucket_id = 'menu-images');

-- 5. ACTIVAR TIEMPO REAL (Supabase Realtime para que los cambios impacten en vivo)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'menu_categories'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_categories;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'menu_items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;
  END IF;
END $$;

-- 6. DATOS INICIALES (Carta Oficial de Mery La Previa)
INSERT INTO public.menu_categories (slug, title, sort_order, section_type) VALUES
  ('cocktails', 'Cocktails 11:11', 1, 'drinks'),
  ('cortes', 'Carnes & Tapeo', 2, 'food'),
  ('vinos', 'Mery Jane Wines', 3, 'drinks')
ON CONFLICT (slug) DO UPDATE
  SET title = EXCLUDED.title,
      sort_order = EXCLUDED.sort_order,
      section_type = EXCLUDED.section_type;

INSERT INTO public.menu_items (
  id, category_id, name, badge, price, short_desc, detail_copy, pairing_note, tags, image_url, available, sort_order
) VALUES
  (
    'crimson-coupe',
    'cocktails',
    'La Previa Crimson Coupe',
    '★',
    '$12.500',
    'Gin macerado en cerezas negras, reducción de vino Mery Jane, vermut rosso especiado y bloque de hielo cristal sellado en vivo con pinzas de plata.',
    'El cocktail insignia que da inicio al ritual de Mery La Previa. Maceramos cerezas negras patagónicas durante 48 horas con botánicos cítricos y lo integramos con una reducción tibia de nuestro Malbec Mery Jane. Se sirve sobre cristal tallado con un bloque de hielo traslúcido sellado en barra frente a vos.',
    'Ideal para abrir la noche en barra a las 20:30 hs o acompañar mollejas crocantes.',
    '["Autor 11:11", "Hielo Sellado en Vivo", "Perfil Frutal & Especiado"]'::jsonb,
    'assets/img/ice-cube-previa.webp',
    true,
    1
  ),
  (
    'smoked-velvet',
    'cocktails',
    '11:11 Smoked Velvet',
    '★',
    '$11.800',
    'Campari, gin botánico, cordial de pomelo rosado y campana de humo de romero quemado en barra cuando el neón marca las 11:11.',
    'Una reversión nocturna y sedosa del clásico aperitivo italiano. Equilibramos el amargor elegante del Campari con un cordial casero de pomelo rosado asado y gin de enebro salvaje. Al servirlo, encerramos la copa en una campana de cristal con humo denso de romero fresco y corteza de naranja.',
    'Perfecto para la transición entre la cena y el primer set de DJ.',
    '["Ahumado en Barra", "Cítrico & Herbal", "Favorito 11:11"]'::jsonb,
    'assets/img/cocktails-neon.webp',
    true,
    2
  ),
  (
    'tutto-passa-spritz',
    'cocktails',
    'Tutto Passa Spritz',
    '◇',
    '$10.200',
    'Aperitivo artesanal de naranjas sanguíneas, Mery Jane Torrontés seco, soda botánica de cardamomo y aceituna verde en copa balón.',
    'Fresco, vibrante y eléctrico. Elaborado sobre la base de nuestro Mery Jane blanco bien frío, sumamos un bitter artesanal de naranjas sanguíneas y burbuja fina con toque de cardamomo. Coronado con piel de cítricos y aceituna verde carnosa.',
    'Refrescante de principio a fin, pensado para brindar en grupo en el sector living.',
    '["Fresco & Burbujeante", "Copa Balón", "Base Mery Jane"]'::jsonb,
    'assets/img/brand-tutto-passa.webp',
    true,
    3
  ),
  (
    'ojo-de-bife-imperial',
    'cortes',
    'Ojo de Bife en Bandeja Imperial',
    '',
    '$44.000',
    '750g fileteados a punto rouge en fuente de plata con caracú asado a las brasas, manteca de hierbas ahumadas y papas triple cocción para compartir.',
    'Nuestro corte emblema pensado para el centro de la mesa. Seleccionamos ojo de bife de pastura de 750 gramos, sellado a fuego vivo en quebracho colorado para lograr costra dorada y corazón jugoso a punto rouge. Llega trinchado en bandeja imperial de plata junto a un hueso de caracú braseado, manteca batida de hierbas ahumadas y papas triple cocción ultra crocantes.',
    'Pensado para compartir entre 2 a 3 personas junto a un Mery Jane Reserva Malbec Orgánico.',
    '["Para Compartir (750g)", "Brasas de Quebracho", "Bandeja de Plata"]'::jsonb,
    'assets/img/steak-flash.webp',
    true,
    1
  ),
  (
    'mollejas-crocantes',
    'cortes',
    'Mollejas Crocantes & Brioche',
    '',
    '$19.800',
    'Doradas a la plancha de hierro con miel de caña, lima asada, emulsión de ajo negro y pan brioche tostado para picar al centro.',
    'Mollejas de corazón limpias y confitadas lentamente antes de pasar por plancha de hierro al rojo vivo, logrando un exterior ultra crocante y un interior tierno y mantecoso. Se laquean al final con un toque sutil de miel de caña y jugo de lima asada, servidas sobre tostón de brioche artesanal con puntos de emulsión de ajo negro fermentado.',
    'El tapeo obligado para abrir la mesa mientras llegan los primeros tragos de autor.',
    '["Tapeo al Centro", "Plancha de Hierro", "Ajo Negro & Lima"]'::jsonb,
    'assets/img/cocktails-neon.webp',
    true,
    2
  ),
  (
    't-bone-madurado',
    'cortes',
    'T-Bone Madurado "La Previa"',
    '◇',
    '$52.000',
    'Corte de 900g con hueso madurado 35 días, gremolata cítrica, ajos confitados en oliva virgen y pimientos del padrón.',
    'Dos texturas nobles unidas por el hueso en T: la terneza absoluta del lomo y el sabor profundo del bife angosto, madurados en cámara durante 35 días para concentrar su carácter. Asado a las brasas y terminado con gremolata fresca de perejil y limón, cabezas de ajo dulces confitadas en aceite de oliva virgen extra y pimientos del padrón.',
    'Corte de colección para mesas que buscan una cena potente antes del club.',
    '["Maduración 35 Días", "900g con Hueso", "Edición Limitada"]'::jsonb,
    'assets/img/steak-flash.webp',
    true,
    3
  ),
  (
    'mery-jane-blanc',
    'vinos',
    'Mery Jane Blanc de Nuit (Frapera)',
    '★',
    '$26.500',
    'Nuestra etiqueta insignia servida bien fría en frapera de plata. Notas de durazno blanco, jazmín y acidez eléctrica ideal para toda la noche.',
    'Creado especialmente para la noche de Mery La Previa. Un blanco aromático, tenso y sumamente refrescante que se toma bien frío desde la cena hasta que arranca la cabina de DJ. Llega a tu mesa en frapera labrada con hielo cristal para mantener su temperatura exacta.',
    'Versátil y magnético: acompaña tanto tapeo caliente como brindis de medianoche.',
    '["Servicio en Frapera", "Etiqueta Insignia", "Fresco & Aromático"]'::jsonb,
    'assets/img/wine-mery.webp',
    true,
    1
  ),
  (
    'ritual-caja-previa',
    'vinos',
    'Ritual "Caja La Previa x4" + Brut',
    '★',
    '$92.000',
    'Caja de 3 botellas Mery Jane a elección + 1 Espumante Extra Brut en mesa. El ritual favorito para grupos de amigos y festejos de cumpleaños.',
    'La experiencia completa para mesas de amigos y festejos VIP. Incluye nuestra icónica caja Mery Jane con 3 etiquetas a elección (Blanc de Nuit o Reserva Malbec) más una botella de Espumante Extra Brut para el brindis de las 00:00 hs, servida en mesa con bengalas y frapera.',
    'Recomendado para grupos de 6 a 12 amigos en previa o cumpleaños.',
    '["Pack 4 Botellas", "Especial Cumpleaños", "Incluye Extra Brut"]'::jsonb,
    'assets/img/brand-previa-zine.webp',
    true,
    2
  ),
  (
    'mery-jane-malbec',
    'vinos',
    'Mery Jane Reserva Malbec Orgánico',
    '◇',
    '$29.000',
    'Tinto de perfil moderno y fluido, ciruelas negras, pimienta rosa y paso de terciopelo pensado para acompañar carnes en bandeja.',
    'Proveniente de viñedos orgánicos de altura en Valle de Uco, este Malbec busca fluidez y elegancia por encima de la madera pesada. Expresa fruta negra nítida, violetas y un final especiado muy amable que invita a la segunda copa.',
    'El compañero indiscutido del Ojo de Bife en Bandeja Imperial y el T-Bone Madurado.',
    '["Valle de Uco", "Orgánico", "Taninos de Terciopelo"]'::jsonb,
    'assets/img/bottle-hero-isolated.webp',
    true,
    3
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 7. TABLA DE RESERVAS, COMPROBANTES DE SEÑA Y CHECK-IN QR (S9)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.table_reservations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  res_type TEXT NOT NULL,
  is_birthday BOOLEAN NOT NULL DEFAULT false,
  birthday_dni TEXT NOT NULL DEFAULT '',
  birthday_date TEXT NOT NULL DEFAULT '',
  guests INTEGER NOT NULL DEFAULT 2,
  res_day TEXT NOT NULL,
  res_time TEXT NOT NULL,
  deposit_mode TEXT NOT NULL DEFAULT 'con_sena',
  deposit_status TEXT NOT NULL DEFAULT 'pendiente',
  proof_url TEXT NOT NULL DEFAULT '',
  proof_uploaded_at TIMESTAMPTZ,
  attended BOOLEAN NOT NULL DEFAULT false,
  checked_in_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.table_reservations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura de reservas para usuarios anon y authenticated" ON public.table_reservations;
CREATE POLICY "Lectura de reservas para usuarios anon y authenticated"
  ON public.table_reservations FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Creacion de reservas para usuarios anon y authenticated" ON public.table_reservations;
CREATE POLICY "Creacion de reservas para usuarios anon y authenticated"
  ON public.table_reservations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Subida de comprobante de sena para reservas" ON public.table_reservations;
CREATE POLICY "Subida de comprobante de sena para reservas"
  ON public.table_reservations FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin gestion total de reservas" ON public.table_reservations;
CREATE POLICY "Admin gestion total de reservas"
  ON public.table_reservations FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Agregar tabla de reservas a la publicación en tiempo real
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'table_reservations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.table_reservations;
  END IF;
END $$;

-- Datos de muestra iniciales para reservas
INSERT INTO public.table_reservations (
  id, customer_name, customer_email, customer_phone, res_type,
  is_birthday, birthday_dni, birthday_date, guests, res_day, res_time,
  deposit_mode, deposit_status, proof_url, proof_uploaded_at, attended, notes
) VALUES
  (
    'MLP-8492',
    'Agustina Di Marco',
    'agustina.dimarco@example.com',
    '11 6234-9812',
    'Cumpleaños VIP',
    true,
    '41.890.312',
    '1999-11-14',
    10,
    'Viernes 13/11',
    '22:00 hs (Cena Tardía)',
    'con_sena',
    'comprobante_subido',
    'assets/img/ice-cube-previa.webp',
    now(),
    false,
    'Festejo de 25 años. Solicitó caja Mery Jane y ubicación cercana a la cabina de DJ.'
  ),
  (
    'MLP-4105',
    'Mateo Benítez',
    'mateo.benitez@example.com',
    '11 4123-5566',
    'Mesa Cena + Previa',
    false,
    '',
    '',
    4,
    'Sábado',
    '20:30 hs (Cena)',
    'sin_sena',
    'sin_sena',
    '',
    null,
    false,
    'Cena y cócteles de autor. Tolerancia de 15 minutos en puerta.'
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 8. TABLA DE CONFIGURACIONES GENERALES, DISPONIBILIDAD Y CUPOS (site_settings)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de configuraciones" ON public.site_settings;
CREATE POLICY "Lectura publica de configuraciones"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Escritura de configuraciones para anon y authenticated" ON public.site_settings;
CREATE POLICY "Escritura de configuraciones para anon y authenticated"
  ON public.site_settings FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Agregar tabla de configuraciones a la publicación en tiempo real
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'site_settings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;
  END IF;
END $$;

-- Datos iniciales de configuración de reservas, cupos máximos y datos de seña
INSERT INTO public.site_settings (key, value) VALUES
  (
    'reservation_settings',
    jsonb_build_object(
      'depositAlias', 'MERY.LAPREVIA.MP',
      'depositCbu', '0000003100098765432100',
      'depositHolder', 'Mery La Previa S.R.L.',
      'depositAmount', '$15.000',
      'depositPaymentLink', 'https://mpago.la/mery-la-previa',
      'evolutionServerUrl', 'https://mery-la-previa-evolution-api.rsssbm.easypanel.host',
      'evolutionApiKey', '429683C4C977415CAAFCCE10F7D57E11',
      'evolutionInstanceName', 'mery-la-previa',
      'whatsappConnected', false,
      'maxCapacityPerDay', jsonb_build_object(
        'Viernes 13/11', 60,
        'Sábado', 80,
        'Domingo', 50,
        'Miércoles / Jueves', 40
      ),
      'closedDays', '[]'::jsonb
    )
  )
ON CONFLICT (key) DO UPDATE
  SET value = EXCLUDED.value,
      updated_at = now();

-- Datos iniciales de configuración de la ruleta de promociones y premios
INSERT INTO public.site_settings (key, value) VALUES
  (
    'roulette_settings',
    jsonb_build_object(
      'enabled', true,
      'title', 'Mery Invita la Previa',
      'subtitle', 'Girá la ruleta y ganá shots de tequila, 2x1 y beneficios para tu previa',
      'maxSpinsPerDevice', 3,
      'cooldownHours', 24,
      'requireContact', true,
      'activeDate', to_char(now(), 'YYYY-MM-DD'),
      'prizes', jsonb_build_array(
        jsonb_build_object('id', 'shot-tequila', 'name', 'Shot Tequila 11:11', 'stock', 10, 'totalStock', 10, 'color', '#e02434', 'probability', 25, 'condition', 'Válido hoy a las 11:11 PM en barra'),
        jsonb_build_object('id', 'gin-2x1', 'name', '2x1 en Gin Tonic', 'stock', 10, 'totalStock', 10, 'color', '#160e12', 'probability', 20, 'condition', 'Válido antes de las 22:00 hs'),
        jsonb_build_object('id', 'off-mesa', 'name', '10% OFF en tu Mesa', 'stock', 5, 'totalStock', 5, 'color', '#880b15', 'probability', 15, 'condition', 'Mostralo al pedir la cuenta'),
        jsonb_build_object('id', 'tapeo-gratis', 'name', 'Tapeo de Cortesía', 'stock', 8, 'totalStock', 8, 'color', '#1c1014', 'probability', 15, 'condition', 'Con la compra de cualquier botella'),
        jsonb_build_object('id', 'trago-autor', 'name', 'Trago de Autor Regalo', 'stock', 5, 'totalStock', 5, 'color', '#b81424', 'probability', 10, 'condition', '1 trago de autor a elección del bartender'),
        jsonb_build_object('id', 'segui-participando', 'name', 'Seguí Participando', 'stock', 999, 'totalStock', 999, 'color', '#261418', 'probability', 15, 'condition', '¡Volvé a girar si todavía tenés tiros!')
      )
    )
  )
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- 9. TABLA DE CUPONES EMITIDOS DE RULETA Y ANTI-FRAUDE (roulette_vouchers)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.roulette_vouchers (
  code TEXT PRIMARY KEY,
  prize_id TEXT NOT NULL,
  prize_name TEXT NOT NULL,
  condition TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'valido',
  redeemed_at TIMESTAMPTZ,
  redeemed_by TEXT
);

ALTER TABLE public.roulette_vouchers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de cupones" ON public.roulette_vouchers;
CREATE POLICY "Lectura publica de cupones"
  ON public.roulette_vouchers FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Insercion y actualizacion de cupones" ON public.roulette_vouchers;
CREATE POLICY "Insercion y actualizacion de cupones"
  ON public.roulette_vouchers FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'roulette_vouchers'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.roulette_vouchers;
  END IF;
END $$;

-- Seed configurable dish distinctions, section videos, and section images in site_settings
INSERT INTO public.site_settings (key, value, updated_at)
VALUES (
  'dish_distinctions',
  '[
    {"id":"★","symbol":"★","label":"Recomendado de la casa"},
    {"id":"◇","symbol":"◇","label":"Especialidad 11:11"}
  ]'::jsonb,
  now()
)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.site_settings (key, value, updated_at)
VALUES (
  'site_videos',
  '{
    "intro": "assets/video/neon-intro-mery.mp4",
    "hero_wide": "assets/video/variaciones-flow/v5-hero-wide.mp4",
    "hero_portrait": "assets/video/variaciones-flow/v5-hero-portrait.mp4",
    "main": "assets/video/bottle-360-loop.mp4"
  }'::jsonb,
  now()
)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.site_settings (key, value, updated_at)
VALUES (
  'site_section_images',
  '{
    "drinks": "assets/img/cocktails-neon.webp",
    "menu": "assets/img/steak-flash.webp",
    "roulette": "assets/img/ruleta-previa-card.webp",
    "loyalty": "assets/img/wine-mery.webp",
    "reservation": "assets/img/neon-wall-mery.webp",
    "about": "assets/img/dj-previa.webp",
    "about_reserve": "assets/img/brand-previa-zine.webp",
    "about_bar": "assets/img/cocktails-neon.webp"
  }'::jsonb,
  now()
)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- 10. CÓDIGOS DE ACCESO DE UN SOLO USO PARA LA RULETA (roulette_access_codes)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.roulette_access_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'used')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  used_at TIMESTAMPTZ
);

ALTER TABLE public.roulette_access_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin lectura de codigos de ruleta" ON public.roulette_access_codes;
CREATE POLICY "Admin lectura de codigos de ruleta"
  ON public.roulette_access_codes FOR SELECT
  TO authenticated
  USING (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'roulette_access_codes'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.roulette_access_codes;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.generate_roulette_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  chars CONSTANT TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..4 LOOP
    result := result || substr(chars, 1 + floor(random() * length(chars))::int, 1);
  END LOOP;
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_roulette_code() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.redeem_roulette_access_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_redeemed_id UUID;
  v_new_code TEXT;
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Código inválido o ya utilizado');
  END IF;

  UPDATE public.roulette_access_codes
  SET status = 'used',
      used_at = now()
  WHERE id = (
    SELECT id
    FROM public.roulette_access_codes
    WHERE status = 'active'
      AND upper(code) = upper(trim(p_code))
    ORDER BY created_at DESC
    LIMIT 1
    FOR UPDATE SKIP LOCKED
  )
  RETURNING id INTO v_redeemed_id;

  IF v_redeemed_id IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Código inválido o ya utilizado');
  END IF;

  UPDATE public.roulette_access_codes
  SET status = 'used',
      used_at = COALESCE(used_at, now())
  WHERE status = 'active';

  v_new_code := public.generate_roulette_code();
  INSERT INTO public.roulette_access_codes (code, status)
  VALUES (v_new_code, 'active');

  RETURN jsonb_build_object('valid', true);
END;
$$;

REVOKE ALL ON FUNCTION public.redeem_roulette_access_code(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.redeem_roulette_access_code(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.rotate_roulette_access_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_code TEXT;
BEGIN
  IF auth.role() = 'anon' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE public.roulette_access_codes
  SET status = 'used',
      used_at = now()
  WHERE status = 'active';

  v_new_code := public.generate_roulette_code();
  INSERT INTO public.roulette_access_codes (code, status)
  VALUES (v_new_code, 'active');

  RETURN v_new_code;
END;
$$;

REVOKE ALL ON FUNCTION public.rotate_roulette_access_code() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rotate_roulette_access_code() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.clear_used_roulette_codes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted INTEGER;
BEGIN
  IF auth.role() = 'anon' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  DELETE FROM public.roulette_access_codes
  WHERE status = 'used';

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.clear_used_roulette_codes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.clear_used_roulette_codes() TO authenticated, service_role;

INSERT INTO public.roulette_access_codes (code, status)
SELECT public.generate_roulette_code(), 'active'
WHERE NOT EXISTS (
  SELECT 1 FROM public.roulette_access_codes WHERE status = 'active'
);

-- =============================================================================
-- 11. CLUB DE FIDELIZACIÓN, PUNTOS, PREMIOS Y COLA DE MAILS
-- =============================================================================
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
