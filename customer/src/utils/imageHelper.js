export const DEFAULT_DISH_IMAGE = '/qissa.svg';

// These immutable filenames correspond to Qissa uploads. Never match on dish name.
const localPhotos = new Set([
  "dish_1794648399488_c4c1f374",
  "dish_1794648619517_bb3e34f9",
  "dish_1794648742897_bafc5064",
  "dish_1794648818865_db84a542",
  "dish_1794649071738_4f18d05a",
  "dish_1794649412242_27b7e624",
  "dish_1794649490866_a0b6f11c",
  "dish_1794649633714_ca677d5d",
  "dish_1794649767834_2a54fbe8",
  "dish_1794649850887_a283c63a",
  "dish_1794652282445_a237e55a",
  "dish_1794660858233_2bc4ff8b",
  "dish_1794661065994_e0d46e6f",
  "dish_1794661101121_e57257e3",
  "dish_1794661140517_f265af3b",
  "dish_1794661173200_03c58b0a",
  "dish_1794661203014_23f377e7",
  "dish_1794661236896_711bd544",
  "dish_1794661265262_65aada78",
  "dish_1794661298652_7e09f111",
  "dish_1794661336480_d9057c85",
  "dish_1794661366559_0f61ab87",
  "dish_1794661394469_9671291e",
  "dish_1794661451635_6b3bfa97",
  "dish_1794661484027_643becff",
  "dish_1794661520055_9118775a",
  "dish_1794661549532_4dbe7dbd",
  "dish_1794661582432_74b05e92",
  "dish_1795237782888_58905a81"
]);

export const resolveDishImage = (url, width = 1200) => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return DEFAULT_DISH_IMAGE;
  }

  const trimmed = url.trim();

  const upload = trimmed.match(/^(?:https:\/\/qissa-backend\.onrender\.com)?\/uploads\/(dish_\w+)\.\w+$/);
  if (upload && localPhotos.has(upload[1])) {
    return '/' + (width <= 440 ? 'thumbs' : 'menu') + '/' + upload[1] + '.webp';
  }
  if (/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(v\d+\/)?[^,]+$/.test(trimmed)) {
    return trimmed.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_' + width + '/');
  }

  // If already a base64 Data URL, use directly
  if (trimmed.startsWith('data:image')) {
    return trimmed;
  }

  // Determine active backend
  const isLocalClient =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const publicBackend =
    import.meta.env?.VITE_BACKEND_URL || 'https://qissa-backend.onrender.com';

  // If relative path like /uploads/dish_xxx
  if (trimmed.startsWith('/uploads/')) {
    const base = isLocalClient ? 'http://localhost:5000' : publicBackend;
    return `${base}${trimmed}`;
  }

  // If contains localhost:5000 and we are running in production
  if (trimmed.includes('localhost:5000') || trimmed.includes('127.0.0.1:5000')) {
    if (!isLocalClient) {
      return trimmed.replace(/https?:\/\/(localhost|127\.0\.0\.1):5000/g, publicBackend);
    }
  }

  return trimmed;
};

export const handleImageError = (e, fallback = DEFAULT_DISH_IMAGE) => {
  if (!e || !e.currentTarget) return;
  e.currentTarget.onerror = null;
  e.currentTarget.src = fallback;
};
