/**
 * MERY LA PREVIA — Supabase & Real-Time Menu Data Layer
 *
 * Para conectar tu proyecto nuevo de Supabase:
 * 1. Ejecutá el archivo `supabase/schema.sql` en el SQL Editor de tu proyecto Supabase.
 * 2. Pegá tu SUPABASE_URL y SUPABASE_ANON_KEY abajo (o configuralos desde /admin.html -> Conexión Supabase).
 */
const DEFAULT_SUPABASE_URL = 'https://auuwueojsqpyukfzmgcj.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1dXd1ZW9qc3FweXVrZnptZ2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMyMjg3NDcsImV4cCI6MjEwODgwNDc0N30.xKBbM5wjhJ3sdHGDH3Q_2O4Rr2xm-vDrCT5Ssmoq0wo';

const STORAGE_KEY_MENU = 'mery_menu_sections_v2';
const STORAGE_KEY_SUPA_CFG = 'mery_supabase_config_v1';
const STORAGE_KEY_VIDEOS = 'mery_site_videos_v1';
const STORAGE_KEY_SECTION_IMAGES = 'mery_site_section_images_v1';
const STORAGE_KEY_DISTINCTIONS = 'mery_dish_distinctions_v1';
const STORAGE_KEY_RESERVATIONS = 'mery_reservations_v1';
const STORAGE_KEY_RES_SETTINGS = 'mery_reservation_settings_v1';
const STORAGE_KEY_ROULETTE_SETTINGS = 'mery_roulette_settings_v1';
const STORAGE_KEY_VOUCHERS = 'mery_roulette_vouchers_v1';
const STORAGE_KEY_LOYALTY_SETTINGS = 'mery_loyalty_settings_v1';
const STORAGE_KEY_LOYALTY_REWARDS = 'mery_loyalty_rewards_v1';
const STORAGE_KEY_LOYALTY_LOCAL_DB = 'mery_loyalty_local_db_v1';
const STORAGE_KEY_LOYALTY_ACTIVE_CODE = 'mery_loyalty_code_v1';
const BROADCAST_CHANNEL_NAME = 'mery_la_previa_realtime_v1';
const IDB_NAME = 'mery_media_idb_v1';
const IDB_STORE = 'media';

const DEFAULT_DISH_DISTINCTIONS = [
  { id: '★', symbol: '★', label: 'Recomendado de la casa' },
  { id: '◇', symbol: '◇', label: 'Especialidad 11:11' }
];

const DEFAULT_SECTION_IMAGES = {
  drinks: 'assets/img/cocktails-neon.webp',
  menu: 'assets/img/steak-flash.webp',
  roulette: 'assets/img/ruleta-previa-card.webp',
  loyalty: 'assets/img/wine-mery.webp',
  reservation: 'assets/img/neon-wall-mery.webp',
  about: 'assets/img/dj-previa.webp',
  about_reserve: 'assets/img/brand-previa-zine.webp',
  about_bar: 'assets/img/cocktails-neon.webp'
};

const DEFAULT_LOYALTY_SETTINGS = {
  enabled: true,
  pointsPer1000Ars: 100,
  pointsPerVisit: 1000,
  nearRewardThresholdPct: 70,
  autoEmailEnabled: true,
  emailSenderName: 'Mery La Previa'
};

const DEFAULT_LOYALTY_REWARDS = [
  {
    id: 'descuento-50-club',
    title: '50% de descuento',
    description: 'Canjeá 50% OFF en tu consumo de la noche en La Previa.',
    points_cost: 10000,
    image_url: 'assets/img/neon-wall-mery.webp',
    image_position: '50% 50%',
    image_zoom: 1,
    stock: null,
    active: true,
    sort_order: 1
  },
  {
    id: 'trago-gratis-club',
    title: 'Trago gratis',
    description: '1 cocktail de autor o trago clásico de la barra 11:11 sin cargo.',
    points_cost: 20000,
    image_url: 'assets/img/cocktails-neon.webp',
    image_position: '50% 50%',
    image_zoom: 1,
    stock: null,
    active: true,
    sort_order: 2
  },
  {
    id: 'hamburguesa-gratis-club',
    title: 'Hamburguesa gratis',
    description: '1 hamburguesa de la carta a elección sin cargo para disfrutar en tu mesa.',
    points_cost: 30000,
    image_url: 'assets/img/steak-flash.webp',
    image_position: '50% 50%',
    image_zoom: 1,
    stock: null,
    active: true,
    sort_order: 3
  },
  {
    id: 'combo-gratis-club',
    title: 'Combo gratis',
    description: 'Combo completo de hamburguesa + papas + trago de cortesía del Club.',
    points_cost: 50000,
    image_url: 'assets/img/wine-mery.webp',
    image_position: '50% 50%',
    image_zoom: 1,
    stock: null,
    active: true,
    sort_order: 4
  }
];

const DEFAULT_ROULETTE_SETTINGS = {
  enabled: true,
  title: 'Mery Invita la Previa',
  subtitle: 'Girá la ruleta y ganá shots de tequila, 2x1 y beneficios para tu previa',
  maxSpinsPerDevice: 3,
  cooldownHours: 24,
  requireContact: true,
  activeDate: new Date().toISOString().slice(0, 10),
  prizes: [
    { id: 'shot-tequila', name: 'Shot Tequila 11:11', stock: 10, totalStock: 10, color: '#e02434', probability: 25, condition: 'Válido hoy a las 11:11 PM en barra' },
    { id: 'gin-2x1', name: '2x1 en Gin Tonic', stock: 10, totalStock: 10, color: '#160e12', probability: 20, condition: 'Válido antes de las 22:00 hs' },
    { id: 'off-mesa', name: '10% OFF en tu Mesa', stock: 5, totalStock: 5, color: '#880b15', probability: 15, condition: 'Mostralo al pedir la cuenta' },
    { id: 'tapeo-gratis', name: 'Tapeo de Cortesía', stock: 8, totalStock: 8, color: '#1c1014', probability: 15, condition: 'Con la compra de cualquier botella' },
    { id: 'trago-autor', name: 'Trago de Autor Regalo', stock: 5, totalStock: 5, color: '#b81424', probability: 10, condition: '1 trago de autor a elección del bartender' },
    { id: 'segui-participando', name: 'Seguí Participando', stock: 999, totalStock: 999, color: '#261418', probability: 15, condition: '¡Volvé a girar si todavía tenés tiros!', isNoPrize: true }
  ]
};

const LEGACY_TEST_WHATSAPP_PHONE = '5491173727613';
const DEFAULT_MERY_WHATSAPP_PHONE = '5492224548081';

function normalizeConnectedWhatsappPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits || digits === LEGACY_TEST_WHATSAPP_PHONE) {
    return DEFAULT_MERY_WHATSAPP_PHONE;
  }
  return digits;
}

const DEFAULT_RESERVATION_SETTINGS = {
  depositAlias: 'MERY.LAPREVIA.MP',
  depositCbu: '0000003100098765432100',
  depositHolder: 'Mery La Previa S.R.L.',
  depositAmount: '$15.000',
  depositPaymentLink: 'https://mpago.la/mery-la-previa',
  evolutionServerUrl: 'https://mery-la-previa-evolution-api.rsssbm.easypanel.host',
  evolutionApiKey: '429683C4C977415CAAFCCE10F7D57E11',
  evolutionInstanceName: 'mery-la-previa',
  whatsappConnected: false,
  reservationMotivos: [
    'Mesa Cena + Quedarse a la Previa',
    'Festejo de Cumpleaños',
    'Living VIP / Cabina DJ Previa',
    'Tapeo & Tragos con Amigos'
  ],
  reservationDias: [
    'Viernes (Cena & Previa)',
    'Sábado (Previa & DJ)',
    'Domingo (Wine & Tapeo)',
    'Mié / Jue (After & Cocktails)'
  ],
  reservationHorarios: [
    '20:30 hs (Cena)',
    '22:00 hs (Cena Tardía)',
    '23:30 hs (Previa & Club)',
    '01:00 hs (DJ Set & Fiesta)'
  ],
  connectedWhatsappPhone: DEFAULT_MERY_WHATSAPP_PHONE,
  maxCapacityPerDay: {
    'Viernes 13/11': 60,
    'Sábado': 80,
    'Domingo': 50,
    'Miércoles / Jueves': 40
  },
  closedDays: []
};

const DEFAULT_RESERVATIONS = [
  {
    id: 'MLP-8492',
    customer_name: 'Agustina Di Marco',
    customer_email: 'agustina.dimarco@example.com',
    customer_phone: '11 6234-9812',
    res_type: 'Cumpleaños VIP',
    is_birthday: true,
    birthday_dni: '41.890.312',
    birthday_date: '1999-11-14',
    guests: 10,
    res_day: 'Viernes 13/11',
    res_time: '22:00 hs (Cena Tardía)',
    deposit_mode: 'con_sena',
    deposit_status: 'comprobante_subido',
    proof_url: 'assets/img/ice-cube-previa.webp',
    proof_uploaded_at: '2025-11-13T19:30:00.000Z',
    attended: false,
    checked_in_at: null,
    notes: 'Festejo de 25 años. Solicitó caja Mery Jane y ubicación cercana a la cabina de DJ.',
    created_at: '2025-11-13T18:00:00.000Z',
    updated_at: '2025-11-13T19:30:00.000Z'
  },
  {
    id: 'MLP-4105',
    customer_name: 'Mateo Benítez',
    customer_email: 'mateo.benitez@example.com',
    customer_phone: '11 4123-5566',
    res_type: 'Mesa Cena + Previa',
    is_birthday: false,
    birthday_dni: '',
    birthday_date: '',
    guests: 4,
    res_day: 'Sábado',
    res_time: '20:30 hs (Cena)',
    deposit_mode: 'sin_sena',
    deposit_status: 'sin_sena',
    proof_url: '',
    proof_uploaded_at: null,
    attended: false,
    checked_in_at: null,
    notes: 'Cena y cócteles de autor. Tolerancia de 15 minutos en puerta.',
    created_at: '2025-11-13T17:15:00.000Z',
    updated_at: '2025-11-13T17:15:00.000Z'
  }
];

const DEFAULT_SITE_VIDEOS = {
  intro: 'assets/video/neon-intro-mery.mp4',
  hero_wide: 'assets/video/variaciones-flow/v5-hero-wide.mp4',
  hero_portrait: 'assets/video/variaciones-flow/v5-hero-portrait.mp4',
  main: 'assets/video/bottle-360-loop.mp4'
};

// Initial curated menu with rich detail copy for the Dish Detail Modal
const DEFAULT_MENU_SECTIONS = [
  {
    id: 'cocktails',
    title: 'Cocktails 11:11',
    sort_order: 1,
    group: 'drinks',
    items: [
      {
        id: 'crimson-coupe',
        name: 'La Previa Crimson Coupe',
        badge: '★',
        price: '$12.500',
        desc: 'Gin macerado en cerezas negras, reducción de vino Mery Jane, vermut rosso especiado y bloque de hielo cristal sellado en vivo con pinzas de plata.',
        detailCopy: 'El cocktail insignia que da inicio al ritual de Mery La Previa. Maceramos cerezas negras patagónicas durante 48 horas con botánicos cítricos y lo integramos con una reducción tibia de nuestro Malbec Mery Jane. Se sirve sobre cristal tallado con un bloque de hielo traslúcido sellado en barra frente a vos.',
        pairing: 'Ideal para abrir la noche en barra a las 20:30 hs o acompañar mollejas crocantes.',
        tags: ['Autor 11:11', 'Hielo Sellado en Vivo', 'Perfil Frutal & Especiado'],
        image: 'assets/img/ice-cube-previa.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 'smoked-velvet',
        name: '11:11 Smoked Velvet',
        badge: '★',
        price: '$11.800',
        desc: 'Campari, gin botánico, cordial de pomelo rosado y campana de humo de romero quemado en barra cuando el neón marca las 11:11.',
        detailCopy: 'Una reversión nocturna y sedosa del clásico aperitivo italiano. Equilibramos el amargor elegante del Campari con un cordial casero de pomelo rosado asado y gin de enebro salvaje. Al servirlo, encerramos la copa en una campana de cristal con humo denso de romero fresco y corteza de naranja.',
        pairing: 'Perfecto para la transición entre la cena y el primer set de DJ.',
        tags: ['Ahumado en Barra', 'Cítrico & Herbal', 'Favorito 11:11'],
        image: 'assets/img/cocktails-neon.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 'tutto-passa-spritz',
        name: 'Tutto Passa Spritz',
        badge: '◇',
        price: '$10.200',
        desc: 'Aperitivo artesanal de naranjas sanguíneas, Mery Jane Torrontés seco, soda botánica de cardamomo y aceituna verde en copa balón.',
        detailCopy: 'Fresco, vibrante y eléctrico. Elaborado sobre la base de nuestro Mery Jane blanco bien frío, sumamos un bitter artesanal de naranjas sanguíneas y burbuja fina con toque de cardamomo. Coronado con piel de cítricos y aceituna verde carnosa.',
        pairing: 'Refrescante de principio a fin, pensado para brindar en grupo en el sector living.',
        tags: ['Fresco & Burbujeante', 'Copa Balón', 'Base Mery Jane'],
        image: 'assets/img/brand-tutto-passa.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      }
    ]
  },
  {
    id: 'cortes',
    title: 'Carnes & Tapeo',
    sort_order: 2,
    group: 'food',
    items: [
      {
        id: 'ojo-de-bife-imperial',
        name: 'Ojo de Bife en Bandeja Imperial',
        badge: '★',
        price: '$44.000',
        desc: '750g fileteados a punto rouge en fuente de plata con caracú asado a las brasas, manteca de hierbas ahumadas y papas triple cocción para compartir.',
        detailCopy: 'Nuestro corte emblema pensado para el centro de la mesa. Seleccionamos ojo de bife de pastura de 750 gramos, sellado a fuego vivo en quebracho colorado para lograr costra dorada y corazón jugoso a punto rouge. Llega trinchado en bandeja imperial de plata junto a un hueso de caracú braseado, manteca batida de hierbas ahumadas y papas triple cocción ultra crocantes.',
        pairing: 'Pensado para compartir entre 2 a 3 personas junto a un Mery Jane Reserva Malbec Orgánico.',
        tags: ['Para Compartir (750g)', 'Brasas de Quebracho', 'Bandeja de Plata'],
        image: 'assets/img/steak-flash.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 'mollejas-crocantes',
        name: 'Mollejas Crocantes & Brioche',
        badge: '★',
        price: '$19.800',
        desc: 'Doradas a la plancha de hierro con miel de caña, lima asada, emulsión de ajo negro y pan brioche tostado para picar al centro.',
        detailCopy: 'Mollejas de corazón limpias y confitadas lentamente antes de pasar por plancha de hierro al rojo vivo, logrando un exterior ultra crocante y un interior tierno y mantecoso. Se laquean al final con un toque sutil de miel de caña y jugo de lima asada, servidas sobre tostón de brioche artesanal con puntos de emulsión de ajo negro fermentado.',
        pairing: 'El tapeo obligado para abrir la mesa mientras llegan los primeros tragos de autor.',
        tags: ['Tapeo al Centro', 'Plancha de Hierro', 'Ajo Negro & Lima'],
        image: 'assets/img/cocktails-neon.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 't-bone-madurado',
        name: 'T-Bone Madurado "La Previa"',
        badge: '◇',
        price: '$52.000',
        desc: 'Corte de 900g con hueso madurado 35 días, gremolata cítrica, ajos confitados en oliva virgen y pimientos del padrón.',
        detailCopy: 'Dos texturas nobles unidas por el hueso en T: la terneza absoluta del lomo y el sabor profundo del bife angosto, madurados en cámara durante 35 días para concentrar su carácter. Asado a las brasas y terminado con gremolata fresca de perejil y limón, cabezas de ajo dulces confitadas en aceite de oliva virgen extra y pimientos del padrón.',
        pairing: 'Corte de colección para mesas que buscan una cena potente antes del club.',
        tags: ['Maduración 35 Días', '900g con Hueso', 'Edición Limitada'],
        image: 'assets/img/steak-flash.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      }
    ]
  },
  {
    id: 'vinos',
    title: 'Mery Jane Wines',
    sort_order: 3,
    group: 'drinks',
    items: [
      {
        id: 'mery-jane-blanc',
        name: 'Mery Jane Blanc de Nuit (Frapera)',
        badge: '★',
        price: '$26.500',
        desc: 'Nuestra etiqueta insignia servida bien fría en frapera de plata. Notas de durazno blanco, jazmín y acidez eléctrica ideal para toda la noche.',
        detailCopy: 'Creado especialmente para la noche de Mery La Previa. Un blanco aromático, tenso y sumamente refrescante que se toma bien frío desde la cena hasta que arranca la cabina de DJ. Llega a tu mesa en frapera labrada con hielo cristal para mantener su temperatura exacta.',
        pairing: 'Versátil y magnético: acompaña tanto tapeo caliente como brindis de medianoche.',
        tags: ['Servicio en Frapera', 'Etiqueta Insignia', 'Fresco & Aromático'],
        image: 'assets/img/wine-mery.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 'ritual-caja-previa',
        name: 'Ritual "Caja La Previa x4" + Brut',
        badge: '★',
        price: '$92.000',
        desc: 'Caja de 3 botellas Mery Jane a elección + 1 Espumante Extra Brut en mesa. El ritual favorito para grupos de amigos y festejos de cumpleaños.',
        detailCopy: 'La experiencia completa para mesas de amigos y festejos VIP. Incluye nuestra icónica caja Mery Jane con 3 etiquetas a elección (Blanc de Nuit o Reserva Malbec) más una botella de Espumante Extra Brut para el brindis de las 00:00 hs, servida en mesa con bengalas y frapera.',
        pairing: 'Recomendado para grupos de 6 a 12 amigos en previa o cumpleaños.',
        tags: ['Pack 4 Botellas', 'Especial Cumpleaños', 'Incluye Extra Brut'],
        image: 'assets/img/brand-previa-zine.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      },
      {
        id: 'mery-jane-malbec',
        name: 'Mery Jane Reserva Malbec Orgánico',
        badge: '◇',
        price: '$29.000',
        desc: 'Tinto de perfil moderno y fluido, ciruelas negras, pimienta rosa y paso de terciopelo pensado para acompañar carnes en bandeja.',
        detailCopy: 'Proveniente de viñedos orgánicos de altura en Valle de Uco, este Malbec busca fluidez y elegancia por encima de la madera pesada. Expresa fruta negra nítida, violetas y un final especiado muy amable que invita a la segunda copa.',
        pairing: 'El compañero indiscutido del Ojo de Bife en Bandeja Imperial y el T-Bone Madurado.',
        tags: ['Valle de Uco', 'Orgánico', 'Taninos de Terciopelo'],
        image: 'assets/img/bottle-hero-isolated.webp',
        imagePosition: '50% 50%',
        imageZoom: 1,
        modalImagePosition: '50% 50%',
        modalImageZoom: 1,
        available: true
      }
    ]
  }
];

(function initMeryStore(global) {
  let supabaseClient = null;
  let realtimeChannel = null;
  let broadcastChannel = null;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    }
  } catch (_) {}

  function getSupabaseConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SUPA_CFG);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.url && parsed.anonKey) {
          return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
        }
      }
    } catch (_) {}

    if (global.MERY_SUPABASE_CONFIG && global.MERY_SUPABASE_CONFIG.url && global.MERY_SUPABASE_CONFIG.anonKey) {
      return {
        url: global.MERY_SUPABASE_CONFIG.url.trim(),
        anonKey: global.MERY_SUPABASE_CONFIG.anonKey.trim()
      };
    }

    return {
      url: DEFAULT_SUPABASE_URL.trim(),
      anonKey: DEFAULT_SUPABASE_ANON_KEY.trim()
    };
  }

  function setSupabaseConfig(url, anonKey) {
    const clean = { url: (url || '').trim(), anonKey: (anonKey || '').trim() };
    localStorage.setItem(STORAGE_KEY_SUPA_CFG, JSON.stringify(clean));
    supabaseClient = null;
    return getClient();
  }

  function isSupabaseConfigured() {
    const cfg = getSupabaseConfig();
    return Boolean(cfg.url && cfg.anonKey && cfg.url.startsWith('http'));
  }

  function getClient() {
    if (supabaseClient) return supabaseClient;
    const cfg = getSupabaseConfig();
    if (!cfg.url || !cfg.anonKey || !global.supabase || typeof global.supabase.createClient !== 'function') {
      return null;
    }
    try {
      supabaseClient = global.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true
        }
      });
      return supabaseClient;
    } catch (err) {
      console.error('Error initializing Supabase client:', err);
      return null;
    }
  }

  function cloneDefaultSections() {
    return JSON.parse(JSON.stringify(DEFAULT_MENU_SECTIONS));
  }

  // Groups every category into the two public menu blocks:
  // 'drinks' -> Tragos & Bebidas (barra) | 'food' -> La Carta (cocina & tapeo)
  const DRINKS_GROUP_PATTERN = /cocktail|trago|bebida|vino|wine|drink|barra|cerveza|champagne|espumante|aperitivo|gin|vodka|fernet|mojito/i;

  function getCategoryGroup(sec) {
    if (!sec) return 'food';
    if (sec.group === 'drinks' || sec.group === 'food') return sec.group;
    const haystack = [sec.title, sec.id, sec.slug]
      .filter((value) => typeof value === 'string' && value.trim() !== '')
      .join(' ');
    return DRINKS_GROUP_PATTERN.test(haystack) ? 'drinks' : 'food';
  }

  function getLocalSections() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MENU);
      if (!raw) return cloneDefaultSections();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((sec) => ({
          ...sec,
          items: (sec.items || []).map((it) => ({
            ...it,
            imagePosition: it.imagePosition || '50% 50%',
            imageZoom: typeof it.imageZoom === 'number' ? it.imageZoom : 1,
            modalImagePosition: it.modalImagePosition || it.imagePosition || '50% 50%',
            modalImageZoom: typeof it.modalImageZoom === 'number' ? it.modalImageZoom : (typeof it.imageZoom === 'number' ? it.imageZoom : 1)
          }))
        }));
      }
    } catch (_) {}
    return cloneDefaultSections();
  }

  function saveLocalSections(sections, notify = true) {
    try {
      const serialized = JSON.stringify(sections);
      localStorage.setItem(STORAGE_KEY_MENU, serialized);
      if (notify && broadcastChannel) {
        broadcastChannel.postMessage({
          type: 'MENU_UPDATED',
          sections,
          timestamp: Date.now()
        });
      }
    } catch (err) {
      console.error('Error saving menu locally:', err);
    }
  }

  async function fetchMenuSections() {
    const client = getClient();
    if (!client) {
      return getLocalSections();
    }

    try {
      const [catRes, itemRes] = await Promise.all([
        client.from('menu_categories').select('*').order('sort_order', { ascending: true }),
        client.from('menu_items').select('*').order('sort_order', { ascending: true })
      ]);

      if (catRes.error) throw catRes.error;
      if (itemRes.error) throw itemRes.error;

      const categories = catRes.data || [];
      const items = itemRes.data || [];

      if (categories.length === 0) {
        return getLocalSections();
      }

      const sections = categories.map((cat) => ({
        id: cat.slug || cat.id,
        db_id: cat.id,
        title: cat.title,
        sort_order: cat.sort_order ?? 1,
        group: cat.section_type || cat.group || getCategoryGroup(cat),
        items: items
          .filter((it) => it.category_id === (cat.slug || cat.id) || it.category_id === cat.id)
          .map((it) => ({
            id: it.id,
            name: it.name,
            badge: typeof it.badge === 'string' ? it.badge : '',
            price: it.price,
            desc: it.short_desc || '',
            detailCopy: it.detail_copy || it.short_desc || '',
            pairing: it.pairing_note || '',
            tags: Array.isArray(it.tags) ? it.tags : [],
            image: it.image_url || 'assets/img/ice-cube-previa.webp',
            imagePosition: it.image_position || '50% 50%',
            imageZoom: typeof it.image_zoom === 'number' ? it.image_zoom : (parseFloat(it.image_zoom) || 1),
            modalImagePosition: it.modal_image_position || it.image_position || '50% 50%',
            modalImageZoom: typeof it.modal_image_zoom === 'number' ? it.modal_image_zoom : (parseFloat(it.modal_image_zoom) || 1),
            available: it.available !== false,
            sort_order: it.sort_order ?? 1
          }))
      }));

      saveLocalSections(sections, false);
      return sections;
    } catch (err) {
      console.warn('Fallback to local menu sections:', err.message || err);
      return getLocalSections();
    }
  }

  function subscribeToMenuChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};

    // 1. Instant cross-tab BroadcastChannel listener
    const handleBroadcast = (event) => {
      if (event.data && event.data.type === 'MENU_UPDATED' && Array.isArray(event.data.sections)) {
        onUpdate(event.data.sections);
      }
    };
    if (broadcastChannel) {
      broadcastChannel.addEventListener('message', handleBroadcast);
    }

    // 2. LocalStorage cross-tab event listener
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY_MENU && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) onUpdate(parsed);
        } catch (_) {}
      }
    };
    global.addEventListener('storage', handleStorage);

    // 3. Supabase Realtime postgres_changes + broadcast channel
    const client = getClient();
    if (client) {
      try {
        realtimeChannel = client
          .channel('mery-menu-realtime-sync')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'menu_items' },
            async () => {
              const fresh = await fetchMenuSections();
              saveLocalSections(fresh, true);
              onUpdate(fresh);
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'menu_categories' },
            async () => {
              const fresh = await fetchMenuSections();
              saveLocalSections(fresh, true);
              onUpdate(fresh);
            }
          )
          .subscribe();
      } catch (err) {
        console.warn('Supabase realtime subscription notice:', err);
      }
    }

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      global.removeEventListener('storage', handleStorage);
      if (realtimeChannel && client) {
        client.removeChannel(realtimeChannel);
      }
    };
  }

  async function seedSupabaseIfEmpty() {
    const client = getClient();
    if (!client) return { ok: false, reason: 'no-client' };

    const sections = getLocalSections();
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      await client.from('menu_categories').upsert({
        slug: sec.id,
        title: sec.title,
        sort_order: i + 1,
        section_type: getCategoryGroup(sec)
      }, { onConflict: 'slug' });

      for (let j = 0; j < sec.items.length; j++) {
        const it = sec.items[j];
        await client.from('menu_items').upsert({
          id: it.id,
          category_id: sec.id,
          name: it.name,
          badge: typeof it.badge === 'string' ? it.badge : '',
          price: it.price,
          short_desc: it.desc || '',
          detail_copy: it.detailCopy || it.desc || '',
          pairing_note: it.pairing || '',
          tags: Array.isArray(it.tags) ? it.tags : [],
          image_url: it.image || 'assets/img/ice-cube-previa.webp',
          image_position: it.imagePosition || '50% 50%',
          image_zoom: typeof it.imageZoom === 'number' ? it.imageZoom : 1,
          modal_image_position: it.modalImagePosition || it.imagePosition || '50% 50%',
          modal_image_zoom: typeof it.modalImageZoom === 'number' ? it.modalImageZoom : 1,
          available: it.available !== false,
          sort_order: j + 1
        }, { onConflict: 'id' });
      }
    }
    return { ok: true };
  }

  function dataUrlToBlob(dataUrl) {
    try {
      const parts = String(dataUrl || '').split(',');
      if (parts.length < 2) return null;
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
      const bstr = atob(parts[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], { type: mime });
    } catch (_) {
      return null;
    }
  }

  function compressImageToWebP(file, maxDim = 1200, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined' || typeof Image === 'undefined') {
        return resolve({ blob: file, dataUrl: '' });
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
          }
          const dataUrl = canvas.toDataURL('image/webp', quality);
          const isWebpDataUrl = typeof dataUrl === 'string' && dataUrl.startsWith('data:image/webp');
          if (typeof canvas.toBlob === 'function') {
            canvas.toBlob((blob) => {
              if (blob && (blob.type === 'image/webp' || !isWebpDataUrl)) {
                resolve({ blob, dataUrl });
              } else if (isWebpDataUrl) {
                resolve({ blob: dataUrlToBlob(dataUrl) || blob || file, dataUrl });
              } else {
                resolve({ blob: blob || file, dataUrl });
              }
            }, 'image/webp', quality);
          } else {
            const fallbackBlob = isWebpDataUrl ? dataUrlToBlob(dataUrl) : null;
            resolve({ blob: fallbackBlob || file, dataUrl });
          }
        };
        img.onerror = () => resolve({ blob: file, dataUrl: e.target.result });
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageToBucket(file, folder = 'dishes', fallbackUrl = 'assets/img/ice-cube-previa.webp') {
    if (!file) throw new Error('No se seleccionó ningún archivo');
    const { blob, dataUrl } = await compressImageToWebP(file, 1200, 0.82);
    const client = getClient();
    const contentType = blob && blob.type ? blob.type : 'image/webp';
    const ext = contentType === 'image/webp' ? 'webp' : 'jpg';

    if (client) {
      try {
        const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await client.storage
          .from('menu-images')
          .upload(fileName, blob, {
            contentType,
            cacheControl: '31536000',
            upsert: true
          });

        if (!uploadError) {
          const { data } = client.storage.from('menu-images').getPublicUrl(fileName);
          if (data && data.publicUrl) {
            return data.publicUrl;
          }
        }
      } catch (err) {
        console.warn('Supabase Storage upload fallback to local compressed image:', err.message || err);
      }
    }

    return dataUrl || fallbackUrl;
  }

  function uploadDishImage(file) {
    return uploadImageToBucket(file, 'dishes', 'assets/img/ice-cube-previa.webp');
  }

  function uploadRewardImage(file) {
    return uploadImageToBucket(file, 'rewards', 'assets/img/cocktails-neon.webp');
  }

  // ---------------------------------------------------------------------------
  // DISH DISTINCTIONS MANAGEMENT (Sin distinción / Recomendado / Custom)
  // ---------------------------------------------------------------------------
  function normalizeDistinctionsList(list) {
    if (!Array.isArray(list)) return DEFAULT_DISH_DISTINCTIONS.map((d) => ({ ...d }));
    const seen = new Set();
    const cleaned = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const id = String(item.id || '').trim();
      const label = String(item.label || '').trim();
      const symbol = String(item.symbol || '').trim();
      if (!id || !label || seen.has(id)) continue;
      seen.add(id);
      cleaned.push({ id, symbol, label });
    }
    return cleaned;
  }

  function getDishDistinctions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DISTINCTIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return normalizeDistinctionsList(parsed);
        }
      }
    } catch (_) {}
    return DEFAULT_DISH_DISTINCTIONS.map((d) => ({ ...d }));
  }

  function saveDishDistinctions(list, notify = true) {
    const cleaned = normalizeDistinctionsList(list);
    try {
      localStorage.setItem(STORAGE_KEY_DISTINCTIONS, JSON.stringify(cleaned));
    } catch (_) {}

    if (notify && broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'DISTINCTIONS_UPDATED',
        distinctions: cleaned,
        timestamp: Date.now()
      });
    }

    const client = getClient();
    if (client) {
      client.from('site_settings').upsert({
        key: 'dish_distinctions',
        value: cleaned,
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' }).then((res) => {
        if (res && res.error) console.warn('Supabase dish_distinctions upsert fallback:', res.error.message || res.error);
      }).catch((err) => {
        console.warn('Supabase dish_distinctions upsert fallback:', err.message || err);
      });
    }

    return cleaned;
  }

  function addDishDistinction({ symbol = '✦', label = '' }) {
    const cleanLabel = String(label || '').trim();
    const cleanSymbol = String(symbol || '').trim();
    if (!cleanLabel) throw new Error('Ingresá un nombre para la distinción');
    const id = cleanSymbol ? `${cleanSymbol} ${cleanLabel}` : cleanLabel;
    const current = getDishDistinctions();
    const existing = current.find((d) => d.id === id || d.label.toLowerCase() === cleanLabel.toLowerCase());
    if (existing) return { created: existing, list: current };
    const created = { id, symbol: cleanSymbol, label: cleanLabel };
    const list = saveDishDistinctions([...current, created], true);
    return { created, list };
  }

  function deleteDishDistinction(id) {
    const targetId = String(id || '').trim();
    if (!targetId) return getDishDistinctions();
    const current = getDishDistinctions();
    const next = current.filter((d) => d.id !== targetId);
    return saveDishDistinctions(next, true);
  }

  function resolveDishDistinction(badge) {
    const raw = String(badge || '').trim();
    if (!raw || raw === 'none') return null;
    const list = getDishDistinctions();
    const match = list.find((d) => d.id === raw);
    if (match) return match;
    if (raw === '★') return { id: '★', symbol: '★', label: 'Recomendado de la casa' };
    if (raw === '◇') return { id: '◇', symbol: '◇', label: 'Especialidad 11:11' };
    const parts = raw.split(/\s+/);
    const first = parts[0] || '';
    const hasSymbol = parts.length > 1 && first.length <= 2;
    return {
      id: raw,
      symbol: hasSymbol ? first : '✦',
      label: hasSymbol ? parts.slice(1).join(' ') : raw
    };
  }

  // ---------------------------------------------------------------------------
  // SECTION IMAGES MANAGEMENT (WebP auto-optimization + Supabase Storage)
  // ---------------------------------------------------------------------------
  function getSectionImages() {
    let current = { ...DEFAULT_SECTION_IMAGES };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SECTION_IMAGES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === 'string' && v.trim()) {
              current[k] = v.trim();
            }
          }
        }
      }
    } catch (_) {}
    return current;
  }

  function saveSectionImages(images, notify = true) {
    const merged = { ...DEFAULT_SECTION_IMAGES };
    for (const [k, v] of Object.entries(images || {})) {
      if (typeof v === 'string' && v.trim()) {
        merged[k] = v.trim();
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY_SECTION_IMAGES, JSON.stringify(merged));
    } catch (err) {
      console.warn('Error saving section images:', err);
    }

    if (notify && broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'SECTION_IMAGES_UPDATED',
        images: merged,
        timestamp: Date.now()
      });
    }

    const client = getClient();
    if (client) {
      client.from('site_settings').upsert({
        key: 'site_section_images',
        value: merged,
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' }).then((res) => {
        if (res && res.error) console.warn('Supabase site_section_images upsert fallback:', res.error.message || res.error);
      }).catch((err) => {
        console.warn('Supabase site_section_images upsert fallback:', err.message || err);
      });
    }
    return merged;
  }

  function subscribeToSectionImageChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};
    const handleBroadcast = (event) => {
      if (event.data && event.data.type === 'SECTION_IMAGES_UPDATED' && event.data.images) {
        onUpdate(event.data.images);
      }
    };
    if (broadcastChannel) broadcastChannel.addEventListener('message', handleBroadcast);

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY_SECTION_IMAGES && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed) onUpdate({ ...DEFAULT_SECTION_IMAGES, ...parsed });
        } catch (_) {}
      }
    };
    global.addEventListener('storage', handleStorage);

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      global.removeEventListener('storage', handleStorage);
    };
  }

  async function uploadSectionImage(slotKey, file) {
    if (!file) throw new Error('No se seleccionó ninguna imagen');
    const validSlots = Object.keys(DEFAULT_SECTION_IMAGES);
    if (!validSlots.includes(slotKey)) throw new Error('Sección inválida: ' + slotKey);

    const { blob, dataUrl } = await compressImageToWebP(file, 1400, 0.84);
    const client = getClient();
    const contentType = blob && blob.type ? blob.type : 'image/webp';
    const ext = contentType === 'image/webp' ? 'webp' : 'jpg';
    let finalUrl = dataUrl || DEFAULT_SECTION_IMAGES[slotKey];

    if (client) {
      try {
        const fileName = `sections/${slotKey}-${Date.now()}.${ext}`;
        const { error: uploadError } = await client.storage
          .from('menu-images')
          .upload(fileName, blob, {
            contentType,
            cacheControl: '31536000',
            upsert: true
          });

        if (!uploadError) {
          const { data } = client.storage.from('menu-images').getPublicUrl(fileName);
          if (data && data.publicUrl) {
            finalUrl = data.publicUrl;
          }
        }
      } catch (err) {
        console.warn('Supabase section image upload fallback:', err.message || err);
      }
    }

    const current = getSectionImages();
    current[slotKey] = finalUrl;
    saveSectionImages(current, true);
    return { ok: true, url: finalUrl, images: current };
  }

  async function restoreSectionImage(slotKey) {
    const current = getSectionImages();
    current[slotKey] = DEFAULT_SECTION_IMAGES[slotKey] || '';
    const updated = saveSectionImages(current, true);
    return { ok: true, url: updated[slotKey], images: updated };
  }

  // ---------------------------------------------------------------------------
  // OPTIMIZED SECTION VIDEOS MANAGEMENT (Supabase Storage + IndexedDB fallback)
  // ---------------------------------------------------------------------------
  function openMediaDB() {
    return new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') return resolve(null);
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function saveBlobToIDB(key, blob) {
    const db = await openMediaDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        store.put({ key, blob, updatedAt: Date.now() });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function getBlobFromIDB(key) {
    const db = await openMediaDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ? req.result.blob : null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function deleteBlobFromIDB(key) {
    const db = await openMediaDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        store.delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function sanitizeVideosMap(rawObj) {
    const merged = { ...DEFAULT_SITE_VIDEOS };
    if (rawObj && typeof rawObj === 'object') {
      for (const k of Object.keys(DEFAULT_SITE_VIDEOS)) {
        if (typeof rawObj[k] === 'string' && rawObj[k].trim()) {
          merged[k] = rawObj[k].trim();
        }
      }
      // Migrate legacy custom `previa` only if it wasn't the obsolete 13/11 default video
      if (
        !rawObj.hero_wide &&
        typeof rawObj.previa === 'string' &&
        rawObj.previa.trim() &&
        rawObj.previa.trim() !== 'assets/video/ice-cube-1311.mp4'
      ) {
        merged.hero_wide = rawObj.previa.trim();
      }
    }
    return merged;
  }

  async function getSiteVideos() {
    let current = { ...DEFAULT_SITE_VIDEOS };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VIDEOS);
      if (raw) {
        const parsed = JSON.parse(raw);
        current = sanitizeVideosMap(parsed);
      }
    } catch (_) {}

    // Check IndexedDB binary blobs for offline / local-stored videos
    for (const slotKey of Object.keys(DEFAULT_SITE_VIDEOS)) {
      try {
        const blob = await getBlobFromIDB(`video_${slotKey}`);
        if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          current[slotKey] = URL.createObjectURL(blob);
        }
      } catch (_) {}
    }

    return current;
  }

  function saveSiteVideos(videos, notify = true) {
    try {
      const cleanToStore = sanitizeVideosMap(videos);
      for (const [k, v] of Object.entries(cleanToStore)) {
        if (typeof v === 'string' && v.startsWith('blob:')) {
          cleanToStore[k] = DEFAULT_SITE_VIDEOS[k] || '';
        }
      }
      localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(cleanToStore));

      if (notify && broadcastChannel) {
        broadcastChannel.postMessage({
          type: 'VIDEOS_UPDATED',
          videos: cleanToStore,
          timestamp: Date.now()
        });
      }

      const client = getClient();
      if (client) {
        client.from('site_settings').upsert({
          key: 'site_videos',
          value: cleanToStore,
          updated_at: new Date().toISOString()
        }, { onConflict: 'key' }).then((res) => {
          if (res && res.error) console.warn('Supabase site_videos upsert fallback:', res.error.message || res.error);
        }).catch((err) => {
          console.warn('Supabase site_videos upsert fallback:', err.message || err);
        });
      }
    } catch (err) {
      console.warn('Error saving site videos:', err);
    }
  }

  function subscribeToVideoChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};

    const handleBroadcast = (event) => {
      if (event.data && event.data.type === 'VIDEOS_UPDATED' && event.data.videos) {
        onUpdate(sanitizeVideosMap(event.data.videos));
      }
    };
    if (broadcastChannel) {
      broadcastChannel.addEventListener('message', handleBroadcast);
    }

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY_VIDEOS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed) onUpdate(sanitizeVideosMap(parsed));
        } catch (_) {}
      }
    };
    global.addEventListener('storage', handleStorage);

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      global.removeEventListener('storage', handleStorage);
    };
  }

  async function uploadSectionVideo(slotKey, file) {
    if (!file) throw new Error('No se seleccionó ningún archivo de video');
    const validSlot = Object.keys(DEFAULT_SITE_VIDEOS).includes(slotKey);
    if (!validSlot) throw new Error('Slot de video inválido: ' + slotKey);

    const client = getClient();
    const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
    const mimeType = file.type || (ext === 'webm' ? 'video/webm' : 'video/mp4');

    if (client) {
      try {
        const fileName = `videos/${slotKey}-${Date.now()}.${ext}`;
        const { error: uploadError } = await client.storage
          .from('menu-images')
          .upload(fileName, file, {
            contentType: mimeType,
            cacheControl: '31536000',
            upsert: true
          });

        if (!uploadError) {
          const { data } = client.storage.from('menu-images').getPublicUrl(fileName);
          if (data && data.publicUrl) {
            const currentVideos = await getSiteVideos();
            currentVideos[slotKey] = data.publicUrl;
            saveSiteVideos(currentVideos, true);
            await deleteBlobFromIDB(`video_${slotKey}`);
            return { ok: true, url: data.publicUrl };
          }
        }
      } catch (err) {
        console.warn('Supabase video upload fallback to IndexedDB blob:', err.message || err);
      }
    }

    // Binary Blob storage in IndexedDB (never in localStorage to prevent 5MB storage limits/bloat)
    await saveBlobToIDB(`video_${slotKey}`, file);
    const objectUrl = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
      ? URL.createObjectURL(file)
      : '';
    const currentVideos = await getSiteVideos();
    currentVideos[slotKey] = objectUrl;

    if (broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'VIDEOS_UPDATED',
        videos: currentVideos,
        timestamp: Date.now()
      });
    }

    return { ok: true, url: objectUrl };
  }

  async function restoreSectionVideo(slotKey) {
    await deleteBlobFromIDB(`video_${slotKey}`);
    const current = await getSiteVideos();
    current[slotKey] = DEFAULT_SITE_VIDEOS[slotKey] || '';
    saveSiteVideos(current, true);

    return { ok: true, url: current[slotKey] };
  }

  // ===========================================================================
  // S9: QR CODE GENERATOR (100% Offline, Self-Contained)
  // ===========================================================================
  const QRMath = {
    EXP: new Uint8Array(512),
    LOG: new Uint8Array(256),
    init: function() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        this.EXP[i] = x;
        this.EXP[i + 255] = x;
        this.LOG[x] = i;
        x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
      }
    },
    glog: function(n) { return this.LOG[n]; },
    gexp: function(n) { while (n < 0) n += 255; while (n >= 255) n -= 255; return this.EXP[n]; }
  };
  QRMath.init();

  function QRPolynomial(num, shift) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Uint8Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i++) this.num[i] = num[offset + i];
  }
  QRPolynomial.prototype = {
    get: function(i) { return this.num[i]; },
    getLength: function() { return this.num.length; },
    multiply: function(e) {
      const num = new Uint8Array(this.getLength() + e.getLength() - 1);
      for (let i = 0; i < this.getLength(); i++) {
        for (let j = 0; j < e.getLength(); j++) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
        }
      }
      return new QRPolynomial(num, 0);
    },
    mod: function(e) {
      if (this.getLength() - e.getLength() < 0) return this;
      const ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
      const num = new Uint8Array(this.getLength());
      for (let i = 0; i < this.getLength(); i++) num[i] = this.get(i);
      for (let i = 0; i < e.getLength(); i++) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.get(i)) + ratio);
      }
      return new QRPolynomial(num, 0).mod(e);
    }
  };

  function getErrorCorrectPolynomial(errorCorrectLength) {
    let a = new QRPolynomial(new Uint8Array([1]), 0);
    for (let i = 0; i < errorCorrectLength; i++) {
      a = a.multiply(new QRPolynomial(new Uint8Array([1, QRMath.gexp(i)]), 0));
    }
    return a;
  }

  const RS_TABLE = [
    // 1: L, M, Q, H
    [[1, 26, 19]], [[1, 26, 16]], [[1, 26, 13]], [[1, 26, 9]],
    // 2
    [[1, 44, 34]], [[1, 44, 28]], [[1, 44, 22]], [[1, 44, 16]],
    // 3
    [[1, 70, 55]], [[1, 70, 44]], [[2, 35, 17]], [[2, 35, 13]],
    // 4
    [[1, 100, 80]], [[2, 50, 32]], [[2, 50, 24]], [[4, 25, 9]],
    // 5
    [[1, 134, 108]], [[2, 67, 43]], [[2, 33, 15], [2, 34, 16]], [[2, 33, 11], [2, 34, 12]],
    // 6
    [[2, 86, 68]], [[4, 43, 27]], [[4, 43, 19]], [[4, 43, 15]]
  ];

  const ALIGNMENT_PATTERN_POS = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34]
  ];

  function getBCHDigit(data) {
    let digit = 0;
    while (data !== 0) {
      digit++;
      data >>>= 1;
    }
    return digit;
  }

  function getBCHTypeInfo(data) {
    let d = data << 10;
    while (getBCHDigit(d) - getBCHDigit(1335) >= 0) {
      d ^= (1335 << (getBCHDigit(d) - getBCHDigit(1335)));
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function generateQrMatrix(text) {
    const bytes = [];
    for (let i = 0; i < text.length; i++) {
      let c = text.charCodeAt(i);
      if (c < 128) bytes.push(c);
      else if (c < 2048) bytes.push(192 | (c >> 6), 128 | (c & 63));
      else bytes.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    const len = bytes.length;
    let typeNumber = 3;
    if (len <= 14) typeNumber = 1;
    else if (len <= 26) typeNumber = 2;
    else if (len <= 42) typeNumber = 3;
    else if (len <= 62) typeNumber = 4;
    else if (len <= 84) typeNumber = 5;
    else typeNumber = 6;

    const errorLevel = 1; // M
    const rsEntry = RS_TABLE[(typeNumber - 1) * 4 + errorLevel];
    const rsBlocks = [];
    for (const [count, totalCount, dataCount] of rsEntry) {
      for (let i = 0; i < count; i++) rsBlocks.push({ totalCount, dataCount });
    }

    const bits = [];
    function putBits(val, bitCount) {
      for (let i = bitCount - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    putBits(4, 4); // 8-bit byte mode
    putBits(bytes.length, 8); // character count indicator
    for (const b of bytes) putBits(b, 8);

    let totalDataCount = 0;
    for (const b of rsBlocks) totalDataCount += b.dataCount;

    if (bits.length + 4 <= totalDataCount * 8) putBits(0, 4);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataBytes.push(byte);
    }
    while (dataBytes.length < totalDataCount) {
      dataBytes.push(0xec);
      if (dataBytes.length < totalDataCount) dataBytes.push(0x11);
    }

    let offset = 0;
    const dataList = [];
    const ecList = [];
    for (let i = 0; i < rsBlocks.length; i++) {
      const { totalCount, dataCount } = rsBlocks[i];
      const raw = dataBytes.slice(offset, offset + dataCount);
      offset += dataCount;
      dataList.push(raw);

      const ecLength = totalCount - dataCount;
      const ecPoly = getErrorCorrectPolynomial(ecLength);
      const rawPoly = new QRPolynomial(new Uint8Array(raw), ecLength);
      const modPoly = rawPoly.mod(ecPoly);
      const ec = new Uint8Array(ecLength);
      const shift = ecLength - modPoly.getLength();
      for (let j = 0; j < modPoly.getLength(); j++) ec[j + shift] = modPoly.get(j);
      ecList.push(ec);
    }

    const finalBytes = [];
    let maxDataLen = 0;
    for (const d of dataList) maxDataLen = Math.max(maxDataLen, d.length);
    for (let i = 0; i < maxDataLen; i++) {
      for (const d of dataList) {
        if (i < d.length) finalBytes.push(d[i]);
      }
    }
    let maxEcLen = 0;
    for (const ec of ecList) maxEcLen = Math.max(maxEcLen, ec.length);
    for (let i = 0; i < maxEcLen; i++) {
      for (const ec of ecList) {
        if (i < ec.length) finalBytes.push(ec[i]);
      }
    }

    const moduleCount = typeNumber * 4 + 17;
    const modules = Array.from({ length: moduleCount }, () => Array(moduleCount).fill(null));

    function setupFinder(row, col) {
      for (let r = -1; r <= 7; r++) {
        if (row + r < 0 || row + r >= moduleCount) continue;
        for (let c = -1; c <= 7; c++) {
          if (col + c < 0 || col + c >= moduleCount) continue;
          if ((0 <= r && r <= 6 && (c === 0 || c === 6)) ||
              (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
              (2 <= r && r <= 4 && 2 <= c && c <= 4)) {
            modules[row + r][col + c] = true;
          } else {
            modules[row + r][col + c] = false;
          }
        }
      }
    }
    setupFinder(0, 0);
    setupFinder(moduleCount - 7, 0);
    setupFinder(0, moduleCount - 7);

    // Timing
    for (let r = 8; r < moduleCount - 8; r++) {
      if (modules[r][6] === null) modules[r][6] = (r % 2 === 0);
    }
    for (let c = 8; c < moduleCount - 8; c++) {
      if (modules[6][c] === null) modules[6][c] = (c % 2 === 0);
    }

    // Alignment
    const alignPos = ALIGNMENT_PATTERN_POS[typeNumber - 1] || [];
    for (let i = 0; i < alignPos.length; i++) {
      for (let j = 0; j < alignPos.length; j++) {
        const row = alignPos[i], col = alignPos[j];
        if (modules[row][col] !== null) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0)) {
              modules[row + r][col + c] = true;
            } else {
              modules[row + r][col + c] = false;
            }
          }
        }
      }
    }

    // Format info (mask 0)
    const typeInfo = getBCHTypeInfo((errorLevel << 3) | 0);
    for (let i = 0; i < 15; i++) {
      const mod = ((typeInfo >> i) & 1) === 1;
      if (i < 6) modules[i][8] = mod;
      else if (i < 8) modules[i + 1][8] = mod;
      else modules[moduleCount - 15 + i][8] = mod;

      if (i < 8) modules[8][moduleCount - i - 1] = mod;
      else if (i < 9) modules[8][15 - i] = mod;
      else modules[8][15 - i - 1] = mod;
    }
    modules[moduleCount - 8][8] = true;

    // Data zigzag
    let inc = -1;
    let row = moduleCount - 1;
    let bitIdx = 7;
    let byteIdx = 0;
    for (let col = moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (let c = 0; c < 2; c++) {
          const cCol = col - c;
          if (modules[row][cCol] === null) {
            let dark = false;
            if (byteIdx < finalBytes.length) {
              dark = (((finalBytes[byteIdx] >>> bitIdx) & 1) === 1);
            }
            if ((row + cCol) % 2 === 0) dark = !dark;
            modules[row][cCol] = dark;
            bitIdx--;
            if (bitIdx === -1) {
              byteIdx++;
              bitIdx = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }

    return { modules, moduleCount };
  }

  function renderQrCode(canvasOrId, text, options = {}) {
    const canvas = typeof canvasOrId === 'string'
      ? (typeof document !== 'undefined' ? document.getElementById(canvasOrId) : null)
      : canvasOrId;
    if (!canvas || !canvas.getContext) return null;

    const size = options.size || 240;
    const colorDark = options.colorDark || '#0d0e0d';
    const colorLight = options.colorLight || '#ffffff';
    const margin = options.margin != null ? options.margin : 3;

    const qrEngine = (typeof window !== 'undefined' && window.qrcode)
      ? window.qrcode
      : (typeof global !== 'undefined' && global.qrcode ? global.qrcode : null);

    if (typeof qrEngine === 'function') {
      try {
        const qr = qrEngine(0, 'M');
        qr.addData(String(text || ''));
        qr.make();

        const moduleCount = qr.getModuleCount();
        const fullCount = moduleCount + margin * 2;
        const cellSize = size / fullCount;

        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return canvas;

        ctx.fillStyle = colorLight;
        ctx.fillRect(0, 0, size, size);

        ctx.fillStyle = colorDark;
        for (let r = 0; r < moduleCount; r++) {
          for (let c = 0; c < moduleCount; c++) {
            if (qr.isDark(r, c)) {
              const x = Math.round((c + margin) * cellSize);
              const y = Math.round((r + margin) * cellSize);
              const w = Math.ceil(cellSize);
              const h = Math.ceil(cellSize);
              ctx.fillRect(x, y, w, h);
            }
          }
        }
        return canvas;
      } catch (err) {
        console.warn('qrcode-generator render error, using matrix fallback:', err);
      }
    }

    const { modules, moduleCount } = generateQrMatrix(String(text || ''));
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = colorLight;
    ctx.fillRect(0, 0, size, size);

    const fullCount = moduleCount + margin * 2;
    const cellSize = size / fullCount;

    ctx.fillStyle = colorDark;
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (modules[r][c]) {
          const x = Math.round((c + margin) * cellSize);
          const y = Math.round((r + margin) * cellSize);
          const w = Math.ceil(cellSize);
          const h = Math.ceil(cellSize);
          ctx.fillRect(x, y, w, h);
        }
      }
    }
    return canvas;
  }

  // ===========================================================================
  // S9: RESERVATIONS, DEPOSIT PROOFS & EVOLUTION API DATA LAYER
  // ===========================================================================
  function getReservationSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_RES_SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_RESERVATION_SETTINGS,
          ...parsed,
          maxCapacityPerDay: {
            ...DEFAULT_RESERVATION_SETTINGS.maxCapacityPerDay,
            ...(parsed.maxCapacityPerDay || {})
          },
          closedDays: Array.isArray(parsed.closedDays) ? parsed.closedDays : [],
          reservationMotivos: Array.isArray(parsed.reservationMotivos) && parsed.reservationMotivos.length > 0
            ? parsed.reservationMotivos
            : DEFAULT_RESERVATION_SETTINGS.reservationMotivos,
          reservationDias: Array.isArray(parsed.reservationDias) && parsed.reservationDias.length > 0
            ? parsed.reservationDias
            : DEFAULT_RESERVATION_SETTINGS.reservationDias,
          reservationHorarios: Array.isArray(parsed.reservationHorarios) && parsed.reservationHorarios.length > 0
            ? parsed.reservationHorarios
            : DEFAULT_RESERVATION_SETTINGS.reservationHorarios,
          connectedWhatsappPhone: normalizeConnectedWhatsappPhone(parsed.connectedWhatsappPhone),
          evolutionServerUrl: parsed.evolutionServerUrl || DEFAULT_RESERVATION_SETTINGS.evolutionServerUrl,
          evolutionApiKey: parsed.evolutionApiKey || DEFAULT_RESERVATION_SETTINGS.evolutionApiKey,
          evolutionInstanceName: parsed.evolutionInstanceName || DEFAULT_RESERVATION_SETTINGS.evolutionInstanceName
        };
      }
    } catch (_) {}
    return { ...DEFAULT_RESERVATION_SETTINGS };
  }

  function saveReservationSettings(settings) {
    const merged = { ...getReservationSettings(), ...settings };
    try {
      localStorage.setItem(STORAGE_KEY_RES_SETTINGS, JSON.stringify(merged));
    } catch (_) {}
    if (broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'SETTINGS_UPDATED',
        settings: merged,
        timestamp: Date.now()
      });
    }

    const client = getClient();
    if (client) {
      client.from('site_settings').upsert({
        key: 'reservation_settings',
        value: merged,
        updated_at: new Date().toISOString()
      }).then(() => {}).catch((err) => {
        console.warn('Supabase site_settings upsert fallback:', err.message || err);
      });
    }
    return merged;
  }

  async function fetchSiteSettingsFromSupabase() {
    const client = getClient();
    if (!client) {
      return {
        resSettings: getReservationSettings(),
        rouletteSettings: getRouletteSettings(),
        distinctions: getDishDistinctions(),
        sectionImages: getSectionImages(),
        siteVideos: await getSiteVideos()
      };
    }
    try {
      const { data, error } = await client.from('site_settings').select('*');
      if (!error && Array.isArray(data)) {
        const row = data.find((r) => r.key === 'reservation_settings');
        if (row && row.value && typeof row.value === 'object') {
          const current = getReservationSettings();
          const merged = {
            ...current,
            ...row.value,
            connectedWhatsappPhone: normalizeConnectedWhatsappPhone(row.value.connectedWhatsappPhone)
          };
          try {
            localStorage.setItem(STORAGE_KEY_RES_SETTINGS, JSON.stringify(merged));
          } catch (_) {}
        }
        const rouletteRow = data.find((r) => r.key === 'roulette_settings');
        if (rouletteRow && rouletteRow.value && typeof rouletteRow.value === 'object') {
          const currentR = getRouletteSettings();
          const mergedR = {
            ...currentR,
            ...rouletteRow.value,
            prizes: ensureProtectedNoPrizeSlot(
              Array.isArray(rouletteRow.value.prizes) ? rouletteRow.value.prizes : currentR.prizes
            )
          };
          try {
            localStorage.setItem(STORAGE_KEY_ROULETTE_SETTINGS, JSON.stringify(mergedR));
          } catch (_) {}
        }
        const distRow = data.find((r) => r.key === 'dish_distinctions');
        if (distRow && Array.isArray(distRow.value)) {
          try {
            localStorage.setItem(STORAGE_KEY_DISTINCTIONS, JSON.stringify(normalizeDistinctionsList(distRow.value)));
          } catch (_) {}
        }
        const videosRow = data.find((r) => r.key === 'site_videos');
        if (videosRow && videosRow.value && typeof videosRow.value === 'object') {
          try {
            localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(sanitizeVideosMap(videosRow.value)));
          } catch (_) {}
        }
        const imagesRow = data.find((r) => r.key === 'site_section_images');
        if (imagesRow && imagesRow.value && typeof imagesRow.value === 'object') {
          const mergedImgs = { ...DEFAULT_SECTION_IMAGES };
          for (const [k, v] of Object.entries(imagesRow.value)) {
            if (typeof v === 'string' && v.trim()) mergedImgs[k] = v.trim();
          }
          try {
            localStorage.setItem(STORAGE_KEY_SECTION_IMAGES, JSON.stringify(mergedImgs));
          } catch (_) {}
        }
        const loyaltyRow = data.find((r) => r.key === 'loyalty_settings');
        if (loyaltyRow && loyaltyRow.value && typeof loyaltyRow.value === 'object') {
          try {
            localStorage.setItem(STORAGE_KEY_LOYALTY_SETTINGS, JSON.stringify({
              ...DEFAULT_LOYALTY_SETTINGS,
              ...loyaltyRow.value
            }));
          } catch (_) {}
        }
        return {
          resSettings: getReservationSettings(),
          rouletteSettings: getRouletteSettings(),
          distinctions: getDishDistinctions(),
          sectionImages: getSectionImages(),
          siteVideos: await getSiteVideos()
        };
      }
    } catch (_) {}
    return {
      resSettings: getReservationSettings(),
      rouletteSettings: getRouletteSettings(),
      distinctions: getDishDistinctions(),
      sectionImages: getSectionImages(),
      siteVideos: await getSiteVideos()
    };
  }

  function subscribeToSiteSettingsChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};
    const handleBroadcast = (event) => {
      if (!event.data) return;
      if (['SETTINGS_UPDATED', 'ROULETTE_SETTINGS_UPDATED', 'DISTINCTIONS_UPDATED', 'VIDEOS_UPDATED', 'SECTION_IMAGES_UPDATED', 'LOYALTY_SETTINGS_UPDATED'].includes(event.data.type)) {
        onUpdate(event.data);
      }
    };
    if (broadcastChannel) broadcastChannel.addEventListener('message', handleBroadcast);

    const client = getClient();
    let channel = null;
    if (client && typeof client.channel === 'function') {
      try {
        channel = client
          .channel('mery-site-settings-sync-' + Math.random().toString(36).slice(2, 7))
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'site_settings' },
            async () => {
              const all = await fetchSiteSettingsFromSupabase();
              onUpdate({ type: 'SITE_SETTINGS_REMOTE_UPDATED', ...all });
            }
          )
          .subscribe();
      } catch (_) {}
    }

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      if (client && channel && typeof client.removeChannel === 'function') {
        try { client.removeChannel(channel); } catch (_) {}
      }
    };
  }

  // ===========================================================================
  // S3 / S4: ROULETTE & PROMOTIONS DATA LAYER
  // ===========================================================================
  function isNoPrizeSlot(prize) {
    if (!prize || typeof prize !== 'object') return false;
    return (
      prize.id === 'segui-participando' ||
      prize.isNoPrize === true ||
      /segu[ií]\s+participando/i.test(String(prize.name || ''))
    );
  }

  function ensureProtectedNoPrizeSlot(prizesList) {
    const base = Array.isArray(prizesList) ? prizesList.map((p) => ({ ...p })) : [];
    let hasNoPrize = false;
    const normalized = base.map((p) => {
      if (isNoPrizeSlot(p)) {
        hasNoPrize = true;
        return {
          ...p,
          isNoPrize: true,
          stock: 999,
          totalStock: 999
        };
      }
      return p;
    });
    if (!hasNoPrize) {
      normalized.push({
        id: 'segui-participando',
        name: 'Seguí Participando',
        stock: 999,
        totalStock: 999,
        color: '#261418',
        probability: 15,
        condition: '¡Volvé a girar si todavía tenés tiros!',
        isNoPrize: true
      });
    }
    return normalized;
  }

  function getRouletteSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ROULETTE_SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.title === 'La Previa Paga la Vuelta') {
          parsed.title = 'Mery Invita la Previa';
        }
        return {
          ...DEFAULT_ROULETTE_SETTINGS,
          ...parsed,
          title: parsed.title === 'La Previa Paga la Vuelta' ? 'Mery Invita la Previa' : (parsed.title || DEFAULT_ROULETTE_SETTINGS.title),
          prizes: ensureProtectedNoPrizeSlot(Array.isArray(parsed.prizes) ? parsed.prizes : DEFAULT_ROULETTE_SETTINGS.prizes)
        };
      }
    } catch (_) {}
    return {
      ...DEFAULT_ROULETTE_SETTINGS,
      prizes: ensureProtectedNoPrizeSlot(DEFAULT_ROULETTE_SETTINGS.prizes)
    };
  }

  function saveRouletteSettings(settings) {
    const current = getRouletteSettings();
    const merged = {
      ...current,
      ...settings,
      prizes: ensureProtectedNoPrizeSlot(
        settings && Array.isArray(settings.prizes) ? settings.prizes : current.prizes
      )
    };
    try {
      localStorage.setItem(STORAGE_KEY_ROULETTE_SETTINGS, JSON.stringify(merged));
    } catch (_) {}
    if (broadcastChannel) {
      broadcastChannel.postMessage({
        type: 'ROULETTE_SETTINGS_UPDATED',
        settings: merged,
        timestamp: Date.now()
      });
    }

    const client = getClient();
    if (client) {
      client.from('site_settings').upsert({
        key: 'roulette_settings',
        value: merged,
        updated_at: new Date().toISOString()
      }).then(() => {}).catch((err) => {
        console.warn('Supabase roulette_settings upsert fallback:', err.message || err);
      });
    }
    return merged;
  }

  function resetRouletteDailyStock() {
    const current = getRouletteSettings();
    const updatedPrizes = (current.prizes || []).map((p) => ({
      ...p,
      stock: p.totalStock !== undefined ? p.totalStock : p.stock
    }));
    return saveRouletteSettings({
      prizes: updatedPrizes,
      activeDate: new Date().toISOString().slice(0, 10)
    });
  }

  function decrementRoulettePrizeStock(prizeId) {
    const current = getRouletteSettings();
    const prizeIndex = current.prizes.findIndex((p) => p.id === prizeId);
    if (prizeIndex === -1) return null;

    const prize = current.prizes[prizeIndex];
    if (!isNoPrizeSlot(prize) && prize.stock !== 999) {
      current.prizes[prizeIndex].stock = Math.max(0, (Number(prize.stock) || 0) - 1);
      saveRouletteSettings({ prizes: current.prizes });
    }

    return {
      success: true,
      remainingStock: current.prizes[prizeIndex].stock
    };
  }

  async function fetchUsedRouletteCodes() {
    const client = getClient();
    if (!client) return [];
    try {
      const { data, error } = await client
        .from('roulette_access_codes')
        .select('id, code, status, created_at, used_at')
        .eq('status', 'used')
        .order('used_at', { ascending: false })
        .limit(500);
      if (error) {
        console.warn('fetchUsedRouletteCodes error:', error.message || error);
        return [];
      }
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.warn('fetchUsedRouletteCodes exception:', (err && err.message) || err);
      return [];
    }
  }

  async function clearUsedRouletteCodes() {
    const client = getClient();
    if (!client) return { success: false, deleted: 0 };
    try {
      const { data, error } = await client.rpc('clear_used_roulette_codes');
      if (error) {
        console.warn('clearUsedRouletteCodes error:', error.message || error);
        return { success: false, deleted: 0, error: error.message };
      }
      return { success: true, deleted: Number(data) || 0 };
    } catch (err) {
      return { success: false, deleted: 0, error: (err && err.message) || 'Error' };
    }
  }

  async function redeemRouletteAccessCode(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) {
      return { valid: false, error: 'Ingresá el código que te dio la camarera' };
    }
    const client = getClient();
    if (!client) {
      return { valid: false, error: 'No hay conexión con el servidor' };
    }
    try {
      const { data, error } = await client.rpc('redeem_roulette_access_code', { p_code: clean });
      if (error) {
        return { valid: false, error: error.message || 'No se pudo validar el código' };
      }
      if (data && typeof data === 'object') {
        return data;
      }
      return { valid: false, error: 'Código inválido o ya utilizado' };
    } catch (err) {
      return { valid: false, error: (err && err.message) || 'Error de red al validar el código' };
    }
  }

  async function fetchActiveRouletteCode() {
    const client = getClient();
    if (!client) return null;
    try {
      const { data, error } = await client
        .from('roulette_access_codes')
        .select('id, code, status, created_at')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) {
        console.warn('fetchActiveRouletteCode error:', error.message || error);
        return null;
      }
      return data || null;
    } catch (err) {
      console.warn('fetchActiveRouletteCode exception:', (err && err.message) || err);
      return null;
    }
  }

  async function rotateRouletteAccessCode() {
    const client = getClient();
    if (!client) return null;
    try {
      const { data, error } = await client.rpc('rotate_roulette_access_code');
      if (error) {
        console.warn('rotateRouletteAccessCode error:', error.message || error);
        return null;
      }
      return typeof data === 'string' ? data : null;
    } catch (err) {
      console.warn('rotateRouletteAccessCode exception:', (err && err.message) || err);
      return null;
    }
  }

  function subscribeToRouletteCodeChanges(onChange) {
    if (typeof onChange !== 'function') return () => {};
    const client = getClient();
    let channel = null;
    if (client && typeof client.channel === 'function') {
      try {
        channel = client
          .channel('mery-roulette-codes-sync-' + Math.random().toString(36).slice(2, 7))
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'roulette_access_codes' },
            async () => {
              const activeRow = await fetchActiveRouletteCode();
              onChange(activeRow);
            }
          )
          .subscribe();
      } catch (_) {}
    }
    return () => {
      if (client && channel && typeof client.removeChannel === 'function') {
        try { client.removeChannel(channel); } catch (_) {}
      }
    };
  }

  function claimRoulettePrize(prizeId, clientInfo = {}) {
    const current = getRouletteSettings();
    const prizeIndex = current.prizes.findIndex((p) => p.id === prizeId);
    if (prizeIndex === -1) return null;

    const prize = current.prizes[prizeIndex];
    if (prize.stock <= 0 && prize.stock !== 999) {
      return { success: false, message: 'Stock agotado para este premio' };
    }

    if (prize.stock !== 999) {
      current.prizes[prizeIndex].stock = Math.max(0, prize.stock - 1);
      saveRouletteSettings({ prizes: current.prizes });
    }

    const code = 'PREVIA-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const voucher = {
      code,
      prizeId: prize.id,
      prizeName: prize.name,
      condition: prize.condition,
      clientName: clientInfo.name || 'Invitado/a',
      clientPhone: clientInfo.phone || '',
      claimedAt: new Date().toISOString(),
      status: 'valido'
    };

    saveVoucherLocal(voucher);

    const client = getClient();
    if (client) {
      client.from('roulette_vouchers').insert({
        code: voucher.code,
        prize_id: voucher.prizeId,
        prize_name: voucher.prizeName,
        condition: voucher.condition,
        customer_name: voucher.clientName,
        customer_phone: voucher.clientPhone,
        claimed_at: voucher.claimedAt,
        status: 'valido'
      }).then(() => {}).catch((err) => {
        console.warn('Supabase roulette_vouchers insert fallback:', err.message || err);
      });
    }

    if (voucher.clientPhone) {
      sendRouletteVoucherNotification(voucher);
    }

    return {
      success: true,
      voucher,
      remainingStock: current.prizes[prizeIndex].stock
    };
  }

  function getLocalVouchers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VOUCHERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function saveVoucherLocal(voucher) {
    if (!voucher || !voucher.code) return;
    const list = getLocalVouchers();
    const existingIdx = list.findIndex((v) => v.code === voucher.code);
    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...voucher };
    } else {
      list.unshift(voucher);
    }
    try {
      localStorage.setItem(STORAGE_KEY_VOUCHERS, JSON.stringify(list));
    } catch (_) {}
  }

  async function sendRouletteVoucherNotification(voucher) {
    if (!voucher || !voucher.clientPhone) return { sent: false, reason: 'no_phone' };

    const settings = getReservationSettings();
    const serverUrl = (settings.evolutionServerUrl || '').trim().replace(/\/+$/, '');
    const apiKey = (settings.evolutionApiKey || '').trim();
    const instanceName = (settings.evolutionInstanceName || 'mery-la-previa').trim();

    if (!serverUrl || !apiKey) {
      return { sent: false, reason: 'evolution_not_configured' };
    }

    try {
      const cleanPhone = String(voucher.clientPhone).replace(/\D/g, '');
      if (!cleanPhone) return { sent: false, reason: 'invalid_phone' };

      const formattedPhone = cleanPhone.startsWith('549')
        ? cleanPhone
        : (cleanPhone.startsWith('54')
            ? '549' + cleanPhone.slice(2)
            : (cleanPhone.startsWith('11') || cleanPhone.startsWith('15') ? '549' + cleanPhone : '549' + cleanPhone));

      const issueDate = new Date(voucher.claimedAt || Date.now()).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      const issueTime = new Date(voucher.claimedAt || Date.now()).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const messageText =
        `*MERY JANE · LA PREVIA — CUPÓN DIGITAL EXCLUSIVO*\n\n` +
        `¡Felicitaciones, ${voucher.clientName}! Tu beneficio ganado en la Ruleta de La Previa ya está emitido y registrado en el sistema con código de seguridad único.\n\n` +
        `• *CÓDIGO DE VALIDACIÓN:* *${voucher.code}*\n` +
        `• *BENEFICIO:* *${voucher.prizeName}*\n` +
        `• *TITULAR:* ${voucher.clientName}\n` +
        (voucher.clientPhone ? `• *WHATSAPP:* ${voucher.clientPhone}\n` : '') +
        `• *CONDICIÓN DE USO:* ${voucher.condition}\n` +
        `• *FECHA DE EMISIÓN:* ${issueDate} a las ${issueTime} hs\n\n` +
        `*CLÁUSULA DE SEGURIDAD Y CANJE:*\n` +
        `1. Este cupón digital es personal, intransferible y de un solo uso.\n` +
        `2. Mostrá este mensaje o tu pantalla al mozo o en la barra al momento de ordenar.\n` +
        `3. Al canjearse, el código queda registrado como utilizado en el sistema del bar y se invalida automáticamente para evitar réplicas o reusos.\n\n` +
        `*Ubicación:* Calle 101 Nº 85, Guernica.\n` +
        `*Tu noche empieza acá.*`;

      fetch(`${serverUrl}/message/sendText/${instanceName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': apiKey
        },
        body: JSON.stringify({
          number: formattedPhone,
          text: messageText
        })
      }).catch((err) => {
        console.warn('Evolution API voucher sendText network error:', err.message || err);
      });

      return { sent: true };
    } catch (err) {
      console.warn('Evolution API voucher error:', err.message || err);
      return { sent: false, error: err.message || err };
    }
  }

  async function fetchRouletteVouchers() {
    const client = getClient();
    if (!client) return getLocalVouchers();
    try {
      const { data, error } = await client
        .from('roulette_vouchers')
        .select('*')
        .order('claimed_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        const mapped = data.map((d) => ({
          code: d.code,
          prizeId: d.prize_id,
          prizeName: d.prize_name,
          condition: d.condition,
          clientName: d.customer_name,
          clientPhone: d.customer_phone,
          claimedAt: d.claimed_at,
          status: d.status || 'valido',
          redeemedAt: d.redeemed_at,
          redeemedBy: d.redeemed_by
        }));
        try {
          localStorage.setItem(STORAGE_KEY_VOUCHERS, JSON.stringify(mapped));
        } catch (_) {}
        return mapped;
      }
    } catch (_) {}
    return getLocalVouchers();
  }

  async function redeemRouletteVoucher(code, redeemedBy = 'Staff Mery') {
    if (!code) return { success: false, message: 'Código requerido' };
    const nowIso = new Date().toISOString();

    const list = getLocalVouchers();
    const idx = list.findIndex((v) => v.code === code);
    if (idx >= 0) {
      list[idx].status = 'canjeado';
      list[idx].redeemedAt = nowIso;
      list[idx].redeemedBy = redeemedBy;
      try {
        localStorage.setItem(STORAGE_KEY_VOUCHERS, JSON.stringify(list));
      } catch (_) {}
    }

    const client = getClient();
    if (client) {
      try {
        await client
          .from('roulette_vouchers')
          .update({
            status: 'canjeado',
            redeemed_at: nowIso,
            redeemed_by: redeemedBy
          })
          .eq('code', code);
      } catch (err) {
        console.warn('Supabase voucher redeem update error:', err);
      }
    }

    return { success: true, redeemedAt: nowIso };
  }

  function getReservations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_RESERVATIONS);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  async function fetchReservationsFromSupabase() {
    const client = getClient();
    if (!client) {
      return getReservations();
    }

    try {
      const { data, error } = await client
        .from('table_reservations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (Array.isArray(data)) {
        const normalized = data.map((r) => ({
          ...r,
          is_birthday: Boolean(r.is_birthday),
          attended: Boolean(r.attended),
          guests: Number(r.guests) || 2
        }));

        saveReservations(normalized, false);
        return normalized;
      }
      return getReservations();
    } catch (err) {
      console.warn('Fallback a reservas locales:', err.message || err);
      return getReservations();
    }
  }

  async function fetchReservationById(id) {
    if (!id) return null;
    const cleanId = String(id).trim().toUpperCase();
    const local = getReservations();
    const localMatch = local.find((r) => (r.id || '').toUpperCase() === cleanId);

    const client = getClient();
    if (!client) return localMatch || null;

    try {
      const { data, error } = await client
        .from('table_reservations')
        .select('*')
        .ilike('id', cleanId)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        const normalized = {
          ...data,
          is_birthday: Boolean(data.is_birthday),
          attended: Boolean(data.attended),
          guests: Number(data.guests) || 2
        };
        const idx = local.findIndex((r) => (r.id || '').toUpperCase() === cleanId);
        if (idx !== -1) {
          local[idx] = normalized;
        } else {
          local.unshift(normalized);
        }
        saveReservations(local, false);
        return normalized;
      }
      return localMatch || null;
    } catch (err) {
      console.warn('Fallback al buscar reserva por ID:', err.message || err);
      return localMatch || null;
    }
  }

  function saveReservations(reservations, notify = true, broadcastPayload = null) {
    try {
      localStorage.setItem(STORAGE_KEY_RESERVATIONS, JSON.stringify(reservations));
    } catch (_) {}
    if (notify && broadcastChannel) {
      broadcastChannel.postMessage(
        broadcastPayload || {
          type: 'RESERVATIONS_UPDATED',
          reservations,
          timestamp: Date.now()
        }
      );
    }
  }

  const DEFAULT_AVAILABLE_DAYS = ['Viernes 13/11', 'Sábado', 'Domingo', 'Miércoles / Jueves'];

  function getDayAvailability(dayName) {
    const settings = getReservationSettings();
    const maxCapacity = (settings.maxCapacityPerDay && settings.maxCapacityPerDay[dayName] !== undefined)
      ? Number(settings.maxCapacityPerDay[dayName])
      : (DEFAULT_RESERVATION_SETTINGS.maxCapacityPerDay[dayName] !== undefined ? DEFAULT_RESERVATION_SETTINGS.maxCapacityPerDay[dayName] : 60);
    const isClosed = Array.isArray(settings.closedDays) && settings.closedDays.includes(dayName);

    const allRes = getReservations();
    const dayRes = allRes.filter((r) => r.res_day === dayName);
    const bookedGuests = dayRes.reduce((acc, r) => acc + (Number(r.guests) || 0), 0);
    const remaining = Math.max(0, maxCapacity - bookedGuests);
    const isSoldOut = isClosed || (maxCapacity > 0 && remaining <= 0);
    const percent = maxCapacity > 0 ? Math.min(100, Math.round((bookedGuests / maxCapacity) * 100)) : 0;

    return {
      day: dayName,
      max: maxCapacity,
      booked: bookedGuests,
      remaining: remaining,
      totalReservas: dayRes.length,
      isClosed: isClosed,
      isSoldOut: isSoldOut,
      percent: percent
    };
  }

  function getAllDaysAvailability() {
    const settings = getReservationSettings();
    const daySet = new Set([
      ...DEFAULT_AVAILABLE_DAYS,
      ...Object.keys(settings.maxCapacityPerDay || {})
    ]);
    return Array.from(daySet).map((day) => getDayAvailability(day));
  }

  function updateDayCapacity(dayName, newMax) {
    const settings = getReservationSettings();
    const current = { ...(settings.maxCapacityPerDay || DEFAULT_RESERVATION_SETTINGS.maxCapacityPerDay) };
    current[dayName] = Math.max(0, parseInt(newMax, 10) || 0);
    return saveReservationSettings({ maxCapacityPerDay: current });
  }

  function toggleDayClosed(dayName, forceState = null) {
    const settings = getReservationSettings();
    const list = new Set(settings.closedDays || []);
    if (forceState === true) {
      list.add(dayName);
    } else if (forceState === false) {
      list.delete(dayName);
    } else {
      if (list.has(dayName)) list.delete(dayName);
      else list.add(dayName);
    }
    return saveReservationSettings({ closedDays: Array.from(list) });
  }

  function generateReservationId() {
    const existing = getReservations();
    for (let i = 0; i < 50; i++) {
      const code = 'MLP-' + Math.floor(1000 + Math.random() * 9000);
      if (!existing.some((r) => r.id === code)) return code;
    }
    return 'MLP-' + Date.now().toString().slice(-4);
  }

  function createReservation(payload) {
    const dayName = payload.res_day || 'Viernes 13/11';
    const requestedGuests = Number(payload.guests) || 2;
    const isFromAdmin = Boolean(payload.fromAdmin);

    // Si la reserva viene desde el formulario público, validar disponibilidad
    if (!isFromAdmin) {
      const avail = getDayAvailability(dayName);
      if (avail.isClosed) {
        throw new Error(`Las reservas para el día ${dayName} se encuentran momentáneamente cerradas.`);
      }
      if (avail.max > 0 && avail.remaining < requestedGuests) {
        throw new Error(
          avail.remaining > 0
            ? `Disponibilidad insuficiente para ${dayName}. Solo quedan ${avail.remaining} lugares disponibles.`
            : `El día ${dayName} se encuentra completo / agotado.`
        );
      }
    }

    const list = getReservations();
    const id = payload.id || generateReservationId();
    const now = new Date().toISOString();
    const isBirthday = Boolean(payload.is_birthday || payload.res_type === 'Cumpleaños VIP');
    const depositMode = payload.deposit_mode === 'sin_sena' ? 'sin_sena' : 'con_sena';
    const depositStatus = depositMode === 'sin_sena' ? 'sin_sena' : (payload.deposit_status || 'pendiente');

    const newRes = {
      id,
      customer_name: (payload.customer_name || '').trim(),
      customer_email: (payload.customer_email || '').trim(),
      customer_phone: (payload.customer_phone || '').trim(),
      res_type: payload.res_type || 'Mesa Cena + Previa',
      is_birthday: isBirthday,
      birthday_dni: (payload.birthday_dni || '').trim(),
      birthday_date: (payload.birthday_date || '').trim(),
      guests: Number(payload.guests) || 2,
      res_day: payload.res_day || 'Viernes 13/11',
      res_time: payload.res_time || '20:30 hs (Cena)',
      deposit_mode: depositMode,
      deposit_status: depositStatus,
      proof_url: payload.proof_url || '',
      proof_uploaded_at: payload.proof_uploaded_at || null,
      attended: Boolean(payload.attended),
      checked_in_at: payload.checked_in_at || null,
      notes: payload.notes || '',
      created_at: payload.created_at || now,
      updated_at: payload.updated_at || now
    };

    list.unshift(newRes);
    saveReservations(list, true, {
      type: 'RESERVATIONS_UPDATED',
      event: 'NEW_RESERVATION',
      reservation: newRes,
      reservations: list,
      timestamp: Date.now()
    });

    const client = getClient();
    if (client) {
      client.from('table_reservations').insert(newRes).then(() => {}).catch((err) => {
        console.warn('Supabase insert reservation fallback:', err.message || err);
      });
    }

    sendReservationNotifications(newRes);
    return newRes;
  }

  async function uploadDepositProof(reservationId, file) {
    const list = getReservations();
    const idx = list.findIndex((r) => r.id === reservationId);
    if (idx === -1) throw new Error('Reserva no encontrada: ' + reservationId);

    let webpUrl = '';
    if (typeof file === 'string') {
      webpUrl = file;
    } else if (file) {
      const uploadRes = await uploadDishImage(file);
      webpUrl = typeof uploadRes === 'string' ? uploadRes : (uploadRes?.url || '');
    }

    const now = new Date().toISOString();
    list[idx].deposit_status = 'comprobante_subido';
    list[idx].proof_url = webpUrl;
    list[idx].proof_uploaded_at = now;
    list[idx].updated_at = now;

    saveReservations(list, true, {
      type: 'RESERVATIONS_UPDATED',
      event: 'PROOF_UPLOADED',
      reservationId,
      reservation: list[idx],
      reservations: list,
      timestamp: Date.now()
    });

    const client = getClient();
    if (client) {
      client.from('table_reservations').update({
        deposit_status: 'comprobante_subido',
        proof_url: webpUrl,
        proof_uploaded_at: now,
        updated_at: now
      }).eq('id', reservationId).then(() => {}).catch((err) => {
        console.warn('Supabase update proof fallback:', err.message || err);
      });
    }

    return list[idx];
  }

  function approveReservationDeposit(reservationId) {
    const list = getReservations();
    const idx = list.findIndex((r) => r.id === reservationId);
    if (idx === -1) throw new Error('Reserva no encontrada: ' + reservationId);

    const now = new Date().toISOString();
    list[idx].deposit_status = 'confirmada';
    list[idx].updated_at = now;

    saveReservations(list, true, {
      type: 'RESERVATIONS_UPDATED',
      event: 'DEPOSIT_APPROVED',
      reservationId,
      reservation: list[idx],
      reservations: list,
      timestamp: Date.now()
    });

    const client = getClient();
    if (client) {
      client.from('table_reservations').update({
        deposit_status: 'confirmada',
        updated_at: now
      }).eq('id', reservationId).then(() => {}).catch((err) => {
        console.warn('Supabase approve deposit fallback:', err.message || err);
      });
    }

    return list[idx];
  }

  function checkInReservation(reservationId, attended = true) {
    const list = getReservations();
    const idx = list.findIndex((r) => r.id === reservationId);
    if (idx === -1) throw new Error('Reserva no encontrada: ' + reservationId);

    const now = new Date().toISOString();
    const isAttended = Boolean(attended);
    list[idx].attended = isAttended;
    list[idx].checked_in_at = isAttended ? now : null;
    list[idx].updated_at = now;

    saveReservations(list, true, {
      type: 'RESERVATIONS_UPDATED',
      event: 'CHECKIN_UPDATED',
      reservationId,
      reservation: list[idx],
      reservations: list,
      timestamp: Date.now()
    });

    const client = getClient();
    if (client) {
      client.from('table_reservations').update({
        attended: isAttended,
        checked_in_at: isAttended ? now : null,
        updated_at: now
      }).eq('id', reservationId).then(() => {}).catch((err) => {
        console.warn('Supabase checkin fallback:', err.message || err);
      });
    }

    return list[idx];
  }

  function deleteReservation(reservationId) {
    const list = getReservations();
    const filtered = list.filter((r) => r.id !== reservationId);
    saveReservations(filtered, true, {
      type: 'RESERVATIONS_UPDATED',
      event: 'DELETE_RESERVATION',
      reservationId,
      reservations: filtered,
      timestamp: Date.now()
    });

    const client = getClient();
    if (client) {
      client.from('table_reservations').delete().eq('id', reservationId).then(() => {}).catch((err) => {
        console.warn('Supabase delete reservation fallback:', err.message || err);
      });
    }

    return true;
  }

  function subscribeToReservationChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};

    const handleBroadcast = (event) => {
      if (event.data && event.data.type === 'RESERVATIONS_UPDATED') {
        onUpdate(event.data.reservations || getReservations(), event.data);
      }
    };
    if (broadcastChannel) {
      broadcastChannel.addEventListener('message', handleBroadcast);
    }

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY_RESERVATIONS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) onUpdate(parsed, { type: 'RESERVATIONS_UPDATED', reservations: parsed });
        } catch (_) {}
      }
    };
    global.addEventListener('storage', handleStorage);

    const client = getClient();
    let channel = null;
    if (client && typeof client.channel === 'function') {
      try {
        channel = client
          .channel('realtime_table_reservations_' + Math.random().toString(36).slice(2, 7))
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'table_reservations' },
            async (payload) => {
              const current = getReservations();
              if (payload.eventType === 'INSERT' && payload.new) {
                if (!current.some((r) => r.id === payload.new.id)) {
                  current.unshift(payload.new);
                  saveReservations(current, false);
                  onUpdate(current, { type: 'RESERVATIONS_UPDATED', event: 'NEW_RESERVATION', reservation: payload.new, reservations: current });
                }
              } else if (payload.eventType === 'UPDATE' && payload.new) {
                const idx = current.findIndex((r) => r.id === payload.new.id);
                if (idx !== -1) {
                  current[idx] = { ...current[idx], ...payload.new };
                  saveReservations(current, false);
                  onUpdate(current, { type: 'RESERVATIONS_UPDATED', event: 'UPDATE_RESERVATION', reservation: current[idx], reservations: current });
                }
              } else if (payload.eventType === 'DELETE' && payload.old) {
                const filtered = current.filter((r) => r.id !== payload.old.id);
                saveReservations(filtered, false);
                onUpdate(filtered, { type: 'RESERVATIONS_UPDATED', event: 'DELETE_RESERVATION', reservationId: payload.old.id, reservations: filtered });
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'site_settings' },
            async () => {
              await fetchSiteSettingsFromSupabase();
              onUpdate(getReservations(), { type: 'SETTINGS_UPDATED' });
            }
          )
          .subscribe();
      } catch (err) {
        console.warn('Realtime Supabase subscription error for table_reservations:', err.message || err);
      }
    }

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      global.removeEventListener('storage', handleStorage);
      if (client && channel && typeof client.removeChannel === 'function') {
        try { client.removeChannel(channel); } catch (_) {}
      }
    };
  }

  async function sendReservationNotifications(reservation) {
    const origin = (typeof window !== 'undefined' && window.location && window.location.origin)
      ? window.location.origin
      : (typeof location !== 'undefined' && location.origin ? location.origin : 'http://localhost:3000');
    const portalLink = `${origin}/pase.html?id=${encodeURIComponent(reservation.id)}`;
    const checkinUrl = `${origin}/admin?checkin=${encodeURIComponent(reservation.id)}`;

    const settings = getReservationSettings();
    const serverUrl = (settings.evolutionServerUrl || '').trim().replace(/\/+$/, '');
    const apiKey = (settings.evolutionApiKey || '').trim();
    const instanceName = (settings.evolutionInstanceName || 'mery-la-previa').trim();

    if (serverUrl && apiKey && reservation.customer_phone) {
      try {
        const cleanPhone = reservation.customer_phone.replace(/\D/g, '');
        const formattedPhone = cleanPhone.startsWith('549')
          ? cleanPhone
          : (cleanPhone.startsWith('54') ? '549' + cleanPhone.slice(2) : (cleanPhone.startsWith('11') || cleanPhone.startsWith('15') ? '549' + cleanPhone : '549' + cleanPhone));

        const messageText = `*MERY LA PREVIA — PASE DE ACCESO VIP CONFIRMADO*\n\n` +
          `¡Hola ${reservation.customer_name}! Tu reserva en Mery La Previa ya está registrada con el código *${reservation.id}*.\n\n` +
          `• *Sector / Experiencia:* ${reservation.res_type}\n` +
          `• *Mesa para:* ${reservation.guests} personas\n` +
          `• *Fecha:* ${reservation.res_day}\n` +
          `• *Horario:* ${reservation.res_time}\n` +
          (reservation.is_birthday ? `• *Cumpleaños VIP:* DNI ${reservation.birthday_dni} (¡Tenés brindis y beneficios especiales!)\n` : '') +
          `\n` +
          (reservation.deposit_mode === 'con_sena'
            ? `*LUGAR ASEGURADO CON SEÑA:*\n` +
              `Para confirmar definitivamente tu mesa toda la noche, realizá la seña de ${settings.depositAmount} por transferencia:\n` +
              `• *Alias:* ${settings.depositAlias}\n` +
              `• *CBU:* ${settings.depositCbu}\n` +
              `• *Titular:* ${settings.depositHolder}\n` +
              (settings.depositPaymentLink ? `• *Link Mercado Pago:* ${settings.depositPaymentLink}\n` : '') +
              `\nAccedé a tu Pase VIP y subí tu comprobante directamente en tu enlace exclusivo:\n${portalLink}\n`
            : `*RESERVA SIMPLE:*\n` +
              `Tu mesa queda sujeta a disponibilidad con 15 minutos de tolerancia en recepción.\n` +
              `Podés ver tu Pase de Acceso VIP aquí:\n${portalLink}\n`
          ) +
          `\nPresentá este Pase de Acceso VIP en la recepción al llegar a Mery La Previa para ingresar sin fila. ¡Nos vemos en la previa!`;

        fetch(`${serverUrl}/message/sendText/${instanceName}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': apiKey
          },
          body: JSON.stringify({
            number: formattedPhone,
            text: messageText
          })
        }).catch((err) => {
          console.warn('Evolution API sendText network error:', err.message || err);
        });
      } catch (err) {
        console.warn('Evolution API sendText error:', err.message || err);
      }
    }

    return { portalLink, checkinUrl };
  }

  // ===========================================================================
  // CLUB DE FIDELIZACIÓN, PUNTOS, PREMIOS Y MAILS AUTOMÁTICOS
  // ===========================================================================
  function getLoyaltySettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LOYALTY_SETTINGS);
      if (raw) {
        return { ...DEFAULT_LOYALTY_SETTINGS, ...JSON.parse(raw) };
      }
    } catch (_) {}
    return { ...DEFAULT_LOYALTY_SETTINGS };
  }

  function saveLoyaltySettings(settings) {
    const merged = { ...getLoyaltySettings(), ...(settings || {}) };
    try {
      localStorage.setItem(STORAGE_KEY_LOYALTY_SETTINGS, JSON.stringify(merged));
    } catch (_) {}
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: 'LOYALTY_SETTINGS_UPDATED', settings: merged, timestamp: Date.now() });
    }
    const client = getClient();
    if (client) {
      client.from('site_settings').upsert({
        key: 'loyalty_settings',
        value: merged,
        updated_at: new Date().toISOString()
      }).then(() => {}).catch((err) => {
        console.warn('Supabase loyalty_settings upsert fallback:', err.message || err);
      });
    }
    return merged;
  }

  function getActiveLoyaltyCode() {
    try {
      return (localStorage.getItem(STORAGE_KEY_LOYALTY_ACTIVE_CODE) || '').trim().toUpperCase();
    } catch (_) {
      return '';
    }
  }

  function setActiveLoyaltyCode(code) {
    const clean = String(code || '').trim().toUpperCase();
    try {
      if (clean) localStorage.setItem(STORAGE_KEY_LOYALTY_ACTIVE_CODE, clean);
      else localStorage.removeItem(STORAGE_KEY_LOYALTY_ACTIVE_CODE);
    } catch (_) {}
    return clean;
  }

  function clearActiveLoyaltyCode() {
    return setActiveLoyaltyCode('');
  }

  async function sendLoyaltyEmailOtp(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Ingresá un correo electrónico válido.' };
    }
    const client = getClient();
    if (!client || !client.auth || typeof client.auth.signInWithOtp !== 'function') {
      return { ok: false, error: 'La conexión de inicio de sesión por correo no está disponible en este momento.' };
    }
    try {
      const redirectUrl = (typeof window !== 'undefined' && window.location)
        ? `${window.location.origin}/club`
        : undefined;
      const { error } = await client.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectUrl
        }
      });
      if (error) {
        const msg = String(error.message || '');
        if (/rate limit|too many|429/i.test(msg)) {
          return { ok: false, error: 'Esperá un minuto antes de pedir otro código.' };
        }
        return { ok: false, error: msg || 'No pudimos enviar el código al correo.' };
      }
      return { ok: true, email: cleanEmail };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Error al enviar el enlace de acceso.' };
    }
  }

  async function verifyLoyaltyEmailOtp(email, token) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanToken = String(token || '').replace(/\s+/g, '').trim();
    if (!cleanEmail || cleanToken.length < 6) {
      return { ok: false, error: 'Ingresá el código de 6 dígitos que recibiste en tu correo.' };
    }
    const client = getClient();
    if (!client || !client.auth || typeof client.auth.verifyOtp !== 'function') {
      return { ok: false, error: 'La verificación por correo no está disponible en este momento.' };
    }
    try {
      const { data, error } = await client.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email'
      });
      if (error) {
        return { ok: false, error: 'Código inválido o vencido. Revisá el mail o pedí uno nuevo.' };
      }
      const userEmail = (data && data.user && data.user.email) ? data.user.email : cleanEmail;
      return { ok: true, email: userEmail };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'No se pudo verificar el código.' };
    }
  }

  async function getLoyaltyAuthSession() {
    const client = getClient();
    if (!client || !client.auth || typeof client.auth.getSession !== 'function') {
      return null;
    }
    try {
      const { data } = await client.auth.getSession();
      if (data && data.session && data.session.user && data.session.user.email) {
        return { email: data.session.user.email, user: data.session.user };
      }
    } catch (_) {}
    return null;
  }

  async function signOutLoyaltyAuth() {
    clearActiveLoyaltyCode();
    const client = getClient();
    if (client && client.auth && typeof client.auth.signOut === 'function') {
      try {
        await client.auth.signOut();
      } catch (_) {}
    }
    return true;
  }

  function onLoyaltyAuthChange(cb) {
    if (typeof cb !== 'function') return () => {};
    const client = getClient();
    if (!client || !client.auth || typeof client.auth.onAuthStateChange !== 'function') {
      return () => {};
    }
    try {
      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
          if (session && session.user && session.user.email) {
            cb(session.user.email, event);
          }
        }
      });
      return () => {
        if (data && data.subscription && typeof data.subscription.unsubscribe === 'function') {
          data.subscription.unsubscribe();
        }
      };
    } catch (_) {
      return () => {};
    }
  }

  function getLoyaltyLocalDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LOYALTY_LOCAL_DB);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          customers: Array.isArray(parsed.customers) ? parsed.customers : [],
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
          emails: Array.isArray(parsed.emails) ? parsed.emails : []
        };
      }
    } catch (_) {}
    return { customers: [], transactions: [], emails: [] };
  }

  function saveLoyaltyLocalDb(db) {
    try {
      localStorage.setItem(STORAGE_KEY_LOYALTY_LOCAL_DB, JSON.stringify(db));
    } catch (_) {}
  }

  function getLoyaltyRewards() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LOYALTY_REWARDS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}
    return DEFAULT_LOYALTY_REWARDS.map((r) => ({ ...r }));
  }

  function saveLoyaltyRewardsLocal(rewards, broadcast = true) {
    const list = Array.isArray(rewards) ? rewards : [];
    try {
      localStorage.setItem(STORAGE_KEY_LOYALTY_REWARDS, JSON.stringify(list));
    } catch (_) {}
    if (broadcast && broadcastChannel) {
      broadcastChannel.postMessage({ type: 'LOYALTY_REWARDS_UPDATED', rewards: list, timestamp: Date.now() });
    }
    return list;
  }

  async function fetchLoyaltyRewards() {
    const client = getClient();
    if (!client) return getLoyaltyRewards();
    try {
      const { data, error } = await client
        .from('loyalty_rewards')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('points_cost', { ascending: true });
      if (!error && Array.isArray(data)) {
        saveLoyaltyRewardsLocal(data, false);
        return data;
      }
    } catch (err) {
      console.warn('fetchLoyaltyRewards fallback:', err.message || err);
    }
    return getLoyaltyRewards();
  }

  function isMissingLoyaltySchemaError(err) {
    if (!err) return false;
    const code = String(err.code || '').toUpperCase();
    const msg = String(err.message || '');
    return (
      code === 'PGRST202' ||
      code === 'PGRST205' ||
      code === '42P01' ||
      code === '42883' ||
      /function|relation|does not exist|schema cache|could not find the (table|function)/i.test(msg)
    );
  }

  async function saveLoyaltyReward(reward) {
    const payload = {
      id: String(reward.id || ('premio-' + Date.now())).trim(),
      title: String(reward.title || '').trim(),
      description: String(reward.description || '').trim(),
      points_cost: Math.max(1, parseInt(reward.points_cost, 10) || 1000),
      image_url: String(reward.image_url || 'assets/img/cocktails-neon.webp').trim(),
      image_position: String(reward.image_position || '50% 50%').trim(),
      image_zoom: Number(reward.image_zoom || 1),
      stock: (reward.stock === '' || reward.stock === null || typeof reward.stock === 'undefined')
        ? null
        : Math.max(0, parseInt(reward.stock, 10) || 0),
      active: reward.active !== false,
      sort_order: Math.max(1, parseInt(reward.sort_order, 10) || 1),
      updated_at: new Date().toISOString()
    };

    const current = getLoyaltyRewards().filter((r) => r.id !== payload.id);
    current.push(payload);
    current.sort((a, b) => (a.sort_order - b.sort_order) || (a.points_cost - b.points_cost));
    saveLoyaltyRewardsLocal(current, true);

    const client = getClient();
    if (client) {
      try {
        const { error } = await client.from('loyalty_rewards').upsert(payload);
        if (error) {
          if (isMissingLoyaltySchemaError(error)) {
            console.warn('saveLoyaltyReward local fallback (schema pending):', error.message || error);
          } else {
            throw new Error(error.message || 'No se pudo guardar el premio');
          }
        }
      } catch (err) {
        if (isMissingLoyaltySchemaError(err)) {
          console.warn('saveLoyaltyReward local fallback (schema pending):', err.message || err);
        } else {
          throw err;
        }
      }
    }
    return payload;
  }

  async function deleteLoyaltyReward(rewardId) {
    const cleanId = String(rewardId || '').trim();
    const filtered = getLoyaltyRewards().filter((r) => r.id !== cleanId);
    saveLoyaltyRewardsLocal(filtered, true);

    const client = getClient();
    if (client) {
      try {
        const { error } = await client.from('loyalty_rewards').delete().eq('id', cleanId);
        if (error) {
          if (isMissingLoyaltySchemaError(error)) {
            console.warn('deleteLoyaltyReward local fallback (schema pending):', error.message || error);
          } else {
            throw new Error(error.message || 'No se pudo eliminar el premio');
          }
        }
      } catch (err) {
        if (isMissingLoyaltySchemaError(err)) {
          console.warn('deleteLoyaltyReward local fallback (schema pending):', err.message || err);
        } else {
          throw err;
        }
      }
    }
    return true;
  }

  function generateLocalCustomerCode(name, existingCustomers) {
    const asciiFirst = String(name || '')
      .trim()
      .split(/\s+/)[0]
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z]/g, '')
      .toUpperCase()
      .slice(0, 5) || 'MERY';
    const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const randomChar = () => {
      if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        return alphabet[buf[0] % alphabet.length];
      }
      return alphabet[Math.floor(Math.random() * alphabet.length)];
    };
    for (let i = 0; i < 40; i++) {
      let suffix = '';
      for (let j = 0; j < 4; j++) suffix += randomChar();
      const candidate = `${asciiFirst}-${suffix}`;
      if (!existingCustomers.some((c) => c.customer_code === candidate)) return candidate;
    }
    return `${asciiFirst}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  }

  async function registerLoyaltyCustomer({ name, email, phone }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanPhone = String(phone || '').trim();

    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client.rpc('register_loyalty_customer', {
          p_name: cleanName,
          p_email: cleanEmail,
          p_phone: cleanPhone
        });
        if (!error && data && typeof data === 'object') {
          if (data.ok && data.customer_code) {
            setActiveLoyaltyCode(data.customer_code);
          }
          return data;
        }
        if (error && !isMissingLoyaltySchemaError(error)) {
          return { ok: false, error: error.message };
        }
      } catch (err) {
        console.warn('register_loyalty_customer RPC fallback:', err.message || err);
      }
    }

    // Local fallback
    const emailNorm = cleanEmail.toLowerCase();
    const phoneNorm = cleanPhone.replace(/\D/g, '');
    if (cleanName.length < 2) return { ok: false, error: 'Ingresá tu nombre completo.' };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailNorm)) return { ok: false, error: 'Ingresá un email válido.' };
    if (phoneNorm.length < 8) return { ok: false, error: 'Ingresá un teléfono válido con código de área.' };

    const db = getLoyaltyLocalDb();
    const existing = db.customers.find((c) => c.email_normalized === emailNorm || c.phone_normalized === phoneNorm);
    if (existing) {
      setActiveLoyaltyCode(existing.customer_code);
      return {
        ok: true,
        already_registered: true,
        customer_code: existing.customer_code,
        name: existing.name,
        points_balance: existing.points_balance,
        lifetime_points: existing.lifetime_points,
        created_at: existing.created_at
      };
    }

    const code = generateLocalCustomerCode(cleanName, db.customers);
    const created = {
      id: 'loc-' + Date.now(),
      customer_code: code,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      email_normalized: emailNorm,
      phone_normalized: phoneNorm,
      points_balance: 0,
      lifetime_points: 0,
      last_milestone_notified: 0,
      created_at: new Date().toISOString()
    };
    db.customers.unshift(created);
    db.emails.unshift({
      id: 'mail-' + Date.now(),
      customer_id: created.id,
      customer_code: created.customer_code,
      recipient_email: created.email,
      template_key: 'welcome',
      subject: `¡Bienvenido al Club Mery La Previa! Tu N° de cliente es ${created.customer_code}`,
      body_preview: `Hola ${created.name}, ya sos parte del Club Mery La Previa. Mostrá tu código ${created.customer_code} al pedir la cuenta.`,
      status: 'queued',
      created_at: new Date().toISOString()
    });
    saveLoyaltyLocalDb(db);
    setActiveLoyaltyCode(created.customer_code);
    return {
      ok: true,
      already_registered: false,
      customer_code: created.customer_code,
      name: created.name,
      points_balance: 0,
      lifetime_points: 0,
      created_at: created.created_at
    };
  }

  async function lookupLoyaltyCustomer(query) {
    const raw = String(query || '').trim();
    if (!raw) return { found: false, error: 'Ingresá tu N° de cliente, email o teléfono.' };

    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client.rpc('lookup_loyalty_customer', { p_query: raw });
        if (!error && data && typeof data === 'object') {
          return data;
        }
        if (error && !/function|does not exist|schema cache/i.test(error.message || '')) {
          return { found: false, error: error.message };
        }
      } catch (err) {
        console.warn('lookup_loyalty_customer RPC fallback:', err.message || err);
      }
    }

    const db = getLoyaltyLocalDb();
    const digits = raw.replace(/\D/g, '');
    const customer = db.customers.find((c) =>
      c.customer_code.toUpperCase() === raw.toUpperCase() ||
      c.email_normalized === raw.toLowerCase() ||
      (digits.length >= 8 && c.phone_normalized === digits)
    );
    if (!customer) return { found: false };
    const txs = db.transactions.filter((t) => t.customer_id === customer.id).slice(0, 10);
    return {
      found: true,
      customer: {
        customer_code: customer.customer_code,
        name: customer.name,
        points_balance: customer.points_balance,
        lifetime_points: customer.lifetime_points,
        created_at: customer.created_at
      },
      redemptions: txs.filter((t) => t.tx_type === 'redeem'),
      transactions: txs
    };
  }

  async function requestLoyaltyRedemption(customerCode, rewardId) {
    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client.rpc('request_loyalty_redemption', {
          p_customer_code: String(customerCode || '').trim(),
          p_reward_id: String(rewardId || '').trim()
        });
        if (!error && data && typeof data === 'object') {
          if (broadcastChannel && data.ok) {
            broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
          }
          return data;
        }
        if (error && !isMissingLoyaltySchemaError(error)) {
          return { ok: false, error: error.message };
        }
      } catch (err) {
        console.warn('request_loyalty_redemption RPC fallback:', err.message || err);
      }
    }

    const db = getLoyaltyLocalDb();
    const rewards = getLoyaltyRewards();
    const customer = db.customers.find((c) => c.customer_code.toUpperCase() === String(customerCode || '').trim().toUpperCase());
    if (!customer) return { ok: false, error: 'No encontramos ese N° de cliente.' };
    const reward = rewards.find((r) => r.id === String(rewardId || '').trim() && r.active !== false);
    if (!reward) return { ok: false, error: 'Este premio ya no está disponible.' };
    if (reward.stock !== null && typeof reward.stock === 'number' && reward.stock <= 0) {
      return { ok: false, error: 'Se agotó el stock de este premio.' };
    }
    if (customer.points_balance < reward.points_cost) {
      return { ok: false, error: `Te faltan ${reward.points_cost - customer.points_balance} puntos para canjear este premio.` };
    }

    customer.points_balance -= reward.points_cost;
    if (reward.stock !== null && typeof reward.stock === 'number') {
      reward.stock = Math.max(0, reward.stock - 1);
      saveLoyaltyRewardsLocal(rewards, true);
    }
    const voucherCode = 'CJ-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    db.transactions.unshift({
      id: 'tx-' + Date.now(),
      customer_id: customer.id,
      customer_code: customer.customer_code,
      customer_name: customer.name,
      delta_points: -reward.points_cost,
      tx_type: 'redeem',
      reward_id: reward.id,
      reward_title: reward.title,
      voucher_code: voucherCode,
      voucher_status: 'pending',
      source: 'web_redeem',
      notes: 'Canje solicitado desde la web',
      created_at: new Date().toISOString()
    });
    saveLoyaltyLocalDb(db);
    if (broadcastChannel) broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
    return {
      ok: true,
      voucher_code: voucherCode,
      reward_title: reward.title,
      points_cost: reward.points_cost,
      points_balance: customer.points_balance
    };
  }

  async function fetchLoyaltyCustomers() {
    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('loyalty_customers')
          .select('*')
          .order('points_balance', { ascending: false })
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) return data;
      } catch (err) {
        console.warn('fetchLoyaltyCustomers fallback:', err.message || err);
      }
    }
    return getLoyaltyLocalDb().customers;
  }

  async function fetchLoyaltyTransactions(limit = 60) {
    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('loyalty_transactions')
          .select('*, loyalty_customers(customer_code, name, phone, email)')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (!error && Array.isArray(data)) {
          return data.map((row) => ({
            ...row,
            customer_code: row.loyalty_customers ? row.loyalty_customers.customer_code : '',
            customer_name: row.loyalty_customers ? row.loyalty_customers.name : '',
            customer_phone: row.loyalty_customers ? row.loyalty_customers.phone : ''
          }));
        }
      } catch (err) {
        console.warn('fetchLoyaltyTransactions fallback:', err.message || err);
      }
    }
    return getLoyaltyLocalDb().transactions.slice(0, limit);
  }

  async function fetchLoyaltyEmailQueue(limit = 40) {
    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('loyalty_email_queue')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (!error && Array.isArray(data)) return data;
      } catch (err) {
        console.warn('fetchLoyaltyEmailQueue fallback:', err.message || err);
      }
    }
    return getLoyaltyLocalDb().emails.slice(0, limit);
  }

  async function awardLoyaltyPoints({ customerCode, points, amountArs = null, source = 'admin', notes = '' }) {
    const client = getClient();
    const numericPoints = parseInt(points, 10);
    if (!numericPoints) return { ok: false, error: 'Ingresá una cantidad de puntos distinta de 0.' };

    if (client) {
      try {
        const { data, error } = await client.rpc('award_loyalty_points', {
          p_customer_code: String(customerCode || '').trim(),
          p_points: numericPoints,
          p_amount_ars: amountArs !== null && amountArs !== '' ? Number(amountArs) : null,
          p_source: source,
          p_notes: String(notes || '').trim()
        });
        if (!error && data && typeof data === 'object') {
          if (broadcastChannel && data.ok) {
            broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
          }
          return data;
        }
        if (error && !isMissingLoyaltySchemaError(error)) {
          return { ok: false, error: error.message };
        }
      } catch (err) {
        console.warn('award_loyalty_points RPC fallback:', err.message || err);
      }
    }

    const db = getLoyaltyLocalDb();
    const customer = db.customers.find((c) => c.customer_code.toUpperCase() === String(customerCode || '').trim().toUpperCase());
    if (!customer) return { ok: false, error: 'No se encontró ese N° de cliente.' };
    const newBal = customer.points_balance + numericPoints;
    if (newBal < 0) return { ok: false, error: 'El saldo no puede quedar negativo.' };
    customer.points_balance = newBal;
    if (numericPoints > 0) customer.lifetime_points += numericPoints;
    db.transactions.unshift({
      id: 'tx-' + Date.now(),
      customer_id: customer.id,
      customer_code: customer.customer_code,
      customer_name: customer.name,
      delta_points: numericPoints,
      tx_type: numericPoints > 0 ? 'earn' : 'adjust',
      amount_ars: amountArs,
      source,
      notes,
      created_at: new Date().toISOString()
    });
    saveLoyaltyLocalDb(db);
    if (broadcastChannel) broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
    return {
      ok: true,
      customer_code: customer.customer_code,
      name: customer.name,
      delta_points: numericPoints,
      points_balance: newBal
    };
  }

  async function resolveLoyaltyRedemption(voucherCode, action) {
    const client = getClient();
    if (client) {
      try {
        const { data, error } = await client.rpc('resolve_loyalty_redemption', {
          p_voucher_code: String(voucherCode || '').trim(),
          p_action: action
        });
        if (!error && data && typeof data === 'object') {
          if (broadcastChannel && data.ok) {
            broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
          }
          return data;
        }
        if (error && !isMissingLoyaltySchemaError(error)) {
          return { ok: false, error: error.message };
        }
      } catch (err) {
        console.warn('resolve_loyalty_redemption RPC fallback:', err.message || err);
      }
    }

    const db = getLoyaltyLocalDb();
    const tx = db.transactions.find((t) => t.voucher_code === String(voucherCode || '').trim().toUpperCase() && t.voucher_status === 'pending');
    if (!tx) return { ok: false, error: 'Código de canje no encontrado o ya resuelto.' };
    tx.voucher_status = action === 'deliver' ? 'delivered' : 'cancelled';
    if (action === 'deliver') tx.delivered_at = new Date().toISOString();
    const customer = db.customers.find((c) => c.id === tx.customer_id);
    if (action === 'cancel' && customer) {
      customer.points_balance += Math.abs(tx.delta_points);
    }
    saveLoyaltyLocalDb(db);
    if (broadcastChannel) broadcastChannel.postMessage({ type: 'LOYALTY_UPDATED', timestamp: Date.now() });
    return { ok: true, voucher_code: tx.voucher_code, voucher_status: tx.voucher_status, points_balance: customer ? customer.points_balance : 0 };
  }

  async function updateEmailQueueStatus(emailId, status) {
    const client = getClient();
    if (client) {
      try {
        const { error } = await client
          .from('loyalty_email_queue')
          .update({
            status,
            sent_at: status === 'sent' ? new Date().toISOString() : null
          })
          .eq('id', emailId);
        if (!error) return true;
        if (!isMissingLoyaltySchemaError(error)) {
          throw new Error(error.message || 'No se pudo actualizar el mail');
        }
      } catch (err) {
        if (!isMissingLoyaltySchemaError(err)) throw err;
      }
    }
    const db = getLoyaltyLocalDb();
    const item = db.emails.find((e) => e.id === emailId);
    if (item) {
      item.status = status;
      if (status === 'sent') item.sent_at = new Date().toISOString();
      saveLoyaltyLocalDb(db);
    }
    return true;
  }

  function subscribeToLoyaltyChanges(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};
    const handleBroadcast = (event) => {
      if (event.data && ['LOYALTY_UPDATED', 'LOYALTY_REWARDS_UPDATED', 'LOYALTY_SETTINGS_UPDATED'].includes(event.data.type)) {
        onUpdate(event.data);
      }
    };
    if (broadcastChannel) broadcastChannel.addEventListener('message', handleBroadcast);

    const client = getClient();
    let channel = null;
    if (client && typeof client.channel === 'function') {
      try {
        channel = client
          .channel('mery-loyalty-sync-' + Math.random().toString(36).slice(2, 7))
          .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_rewards' }, async () => {
            await fetchLoyaltyRewards();
            onUpdate({ type: 'LOYALTY_REWARDS_UPDATED' });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_customers' }, () => {
            onUpdate({ type: 'LOYALTY_UPDATED' });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_transactions' }, () => {
            onUpdate({ type: 'LOYALTY_UPDATED' });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'loyalty_email_queue' }, () => {
            onUpdate({ type: 'LOYALTY_UPDATED' });
          })
          .subscribe();
      } catch (_) {}
    }

    return () => {
      if (broadcastChannel) broadcastChannel.removeEventListener('message', handleBroadcast);
      if (client && channel && typeof client.removeChannel === 'function') {
        try { client.removeChannel(channel); } catch (_) {}
      }
    };
  }

  global.MeryStore = {
    DEFAULT_MENU_SECTIONS,
    DEFAULT_SITE_VIDEOS,
    DEFAULT_SECTION_IMAGES,
    DEFAULT_DISH_DISTINCTIONS,
    DEFAULT_RESERVATIONS,
    DEFAULT_RESERVATION_SETTINGS,
    getSupabaseConfig,
    setSupabaseConfig,
    isSupabaseConfigured,
    getClient,
    getCategoryGroup,
    getLocalSections,
    saveLocalSections,
    fetchMenuSections,
    subscribeToMenuChanges,
    seedSupabaseIfEmpty,
    uploadDishImage,
    getDishDistinctions,
    saveDishDistinctions,
    addDishDistinction,
    deleteDishDistinction,
    resolveDishDistinction,
    getSectionImages,
    saveSectionImages,
    uploadSectionImage,
    restoreSectionImage,
    subscribeToSectionImageChanges,
    uploadSectionVideo,
    restoreSectionVideo,
    getSiteVideos,
    saveSiteVideos,
    subscribeToVideoChanges,
    subscribeToSiteSettingsChanges,
    deleteBlobFromIDB,
    // Reservations, Availability & Evolution API
    DEFAULT_AVAILABLE_DAYS,
    getDayAvailability,
    getAllDaysAvailability,
    updateDayCapacity,
    toggleDayClosed,
    getReservations,
    saveReservations,
    fetchReservationsFromSupabase,
    fetchReservationById,
    createReservation,
    uploadDepositProof,
    approveReservationDeposit,
    checkInReservation,
    deleteReservation,
    subscribeToReservationChanges,
    getReservationSettings,
    saveReservationSettings,
    fetchSiteSettingsFromSupabase,
    sendReservationNotifications,
    renderQrCode,
    // S3/S4: Roulette & Promos
    DEFAULT_ROULETTE_SETTINGS,
    isNoPrizeSlot,
    getRouletteSettings,
    saveRouletteSettings,
    resetRouletteDailyStock,
    decrementRoulettePrizeStock,
    redeemRouletteAccessCode,
    fetchActiveRouletteCode,
    rotateRouletteAccessCode,
    fetchUsedRouletteCodes,
    clearUsedRouletteCodes,
    subscribeToRouletteCodeChanges,
    claimRoulettePrize,
    sendRouletteVoucherNotification,
    fetchRouletteVouchers,
    redeemRouletteVoucher,
    // Club de Fidelización & Puntos
    DEFAULT_LOYALTY_SETTINGS,
    DEFAULT_LOYALTY_REWARDS,
    getLoyaltySettings,
    saveLoyaltySettings,
    getActiveLoyaltyCode,
    setActiveLoyaltyCode,
    clearActiveLoyaltyCode,
    getLoyaltyAuthSession,
    sendLoyaltyEmailOtp,
    verifyLoyaltyEmailOtp,
    signOutLoyaltyAuth,
    onLoyaltyAuthChange,
    getLoyaltyRewards,
    fetchLoyaltyRewards,
    saveLoyaltyReward,
    deleteLoyaltyReward,
    uploadRewardImage,
    registerLoyaltyCustomer,
    lookupLoyaltyCustomer,
    requestLoyaltyRedemption,
    fetchLoyaltyCustomers,
    fetchLoyaltyTransactions,
    fetchLoyaltyEmailQueue,
    awardLoyaltyPoints,
    resolveLoyaltyRedemption,
    updateEmailQueueStatus,
    subscribeToLoyaltyChanges
  };
})(window);
