/* Shared filter state helpers — used by both the Search page and the
 * home-page HeroSearch so the advanced FilterPanel behaves identically. */

/* the modal starts fresh with these; "Reset filters + features" returns here too */
export const DEFAULT_FILTERS = {
  mode: 'sale', detail: 'advanced', listing: 'any', listedWithin: '0', trust: [],
};

/* map the flat draft keys onto the generic fields the results query understands.
 * Falls back to plain minPrice/maxPrice/... so URL params round-trip too. */
export function deriveBasics(f, type) {
  const p = type === 'apartment' ? 'apt'
    : type === 'house' ? 'hs'
    : type === 'commercial' ? 'cm_any'
    : type === 'land' ? 'ld_any'
    : 'any';
  return {
    mode:     f.mode,
    rooms:    f[`${p}_rooms_min`] || f.rooms || '',
    minPrice: f[`${p}_price_min`] || f.any_price_min || f.minPrice || '',
    maxPrice: f[`${p}_price_max`] || f.any_price_max || f.maxPrice || '',
    minArea:  f[`${p}_area_min`]  || f.minArea || '',
    maxArea:  f[`${p}_area_max`]  || f.maxArea || '',
  };
}

/* build the /search query string from a draft + type + subtypes */
export function filtersToParams(f, type, subtypes = [], extra = {}) {
  const params = new URLSearchParams();
  if (type && type !== 'any') params.set('type', type);
  if (f.mode && f.mode !== 'sale') params.set('mode', f.mode);
  const subs = (subtypes || []).filter(Boolean);
  if (subs.length) params.set('subtypes', subs.join(','));

  const b = deriveBasics(f, type);
  if (b.rooms) params.set('rooms', b.rooms);
  if (b.minPrice) params.set('minPrice', b.minPrice);
  if (b.maxPrice) params.set('maxPrice', b.maxPrice);
  if (b.minArea) params.set('minArea', b.minArea);
  if (b.maxArea) params.set('maxArea', b.maxArea);

  for (const [k, v] of Object.entries(extra)) {
    if (v) params.set(k, v);
  }
  return params;
}

/* seed the applied-filter object from URL params (Search page, on mount) */
export function filtersFromParams(searchParams) {
  return {
    ...DEFAULT_FILTERS,
    mode:     searchParams.get('mode') === 'rent' ? 'rent' : 'sale',
    rooms:    searchParams.get('rooms') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minArea:  searchParams.get('minArea') || '',
    maxArea:  searchParams.get('maxArea') || '',
  };
}

export function subtypesFromParams(searchParams) {
  const raw = searchParams.get('subtypes');
  return raw ? raw.split(',').filter(Boolean) : [];
}
