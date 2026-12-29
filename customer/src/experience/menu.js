export const categoryIdOf = item => item.categoryId?._id ?? item.categoryId;

export function matchesDiet(dish, diet) {
  return diet === 'all' || dish.isVeg === (diet === 'veg');
}

export function indexMenu(items, specials, categories) {
  const active = new Set(categories.map(c => c._id));
  const offers = new Map();
  for (const special of specials) {
    const id = special.menuItemId?._id ?? special.menuItemId;
    if (special.isActive !== false && !offers.has(id)) offers.set(id, special);
  }
  const index = new Map();
  for (const item of items) {
    if (item.isActive === false || !active.has(categoryIdOf(item))) continue;
    const offer = offers.get(item._id);
    index.set(item._id, !offer || !item.isAvailable ? item : {
      ...item, promotion: offer.badgeText, price: offer.customPrice ?? item.price,
    });
  }
  return index;
}

// Asset-specific framing, never a dish lookup. New uploads use the round frame.
export const tray = item => item?.primaryImage?.endsWith('/dish_1794648619517_bb3e34f9.webp');
const sprites = {
  'turkish peppers': [0, 2], garlic: [1], 'fresh mint': [3], mint: [3],
  lemon: [4], lime: [5], 'basmati rice': [6], 'mandi spices': [7], 'fried onions': [8],
};

export function ingredients(dish) {
  return (dish?.ingredients ?? []).flatMap(label =>
    (sprites[label.trim().toLowerCase()] || []).map(sprite => ({ label, sprite })));
}

export function features(available, specials, popular) {
  const picks = ids => ids.map(id => available.get(id)).filter(Boolean);
  const offers = picks(specials.map(s => s.menuItemId?._id ?? s.menuItemId));
  const favourites = picks(popular.map(d => d._id));
  const all = [...new Set([...offers, ...favourites, ...available.values()])];
  const hasPhoto = d => d.primaryImage && !d.primaryImage.includes('images.unsplash.com');
  const stories = all.filter(d => hasPhoto(d) && ingredients(d).length >= 2);
  const hero = all.find(tray) || stories[0] || all.find(hasPhoto) || all[0];
  const lineup = [...new Set([hero, ...stories, ...all])].filter(Boolean);
  const promoted = lineup.filter(d => favourites.includes(d) || d.badges?.length);
  const ranked = [...promoted.filter(hasPhoto), ...promoted.filter(d => !hasPhoto(d))];
  return { hero, stories, offers, popular: ranked, lineup };
}

export function recommendations(items, available) {
  return items.flatMap(result => {
    const dish = available.get(result._id);
    return dish ? [{ ...dish, matchReason: result.matchReason }] : [];
  });
}
