/* ─────────────────────────────────────────────────────────────────────────────
 * Option lists for the advanced search filter panel.
 * Transcribed 1:1 from search_page_v100.html (#filter-popup) so the React panel
 * exposes the same choices the HTML prototype does.
 * ──────────────────────────────────────────────────────────────────────────── */

/* generic numeric ladders ---------------------------------------------------- */
const range = (from, to, step = 1) => {
  const out = [];
  for (let i = from; i <= to; i += step) out.push(String(i));
  return out;
};

export const NUM_1_5    = range(1, 5);
export const NUM_1_10   = range(1, 10);
export const NUM_1_40   = range(1, 40);
export const FLOOR_0_40 = [{ value: '0', label: 'Ground' }, ...range(1, 40)];
export const COUNT_1_4  = range(1, 4);

/* price ladders (label shown, numeric value stored) ------------------------- */
export const PRICE_ANY  = ['50000', '100000', '150000', '200000', '300000', '500000', '1000000', '2000000'];
export const PRICE_FULL  = ['50000', '75000', '100000', '125000', '150000', '175000', '200000', '250000', '300000', '400000', '500000', '750000', '1000000', '1500000', '2000000'];
export const PRICE_K      = ['50000', '75000', '100000', '150000', '200000', '300000', '500000', '750000', '1000000', '2000000', '5000000'];
export const HOA          = ['50', '100', '150', '200', '300', '500'];

/* area / size ladders ------------------------------------------------------- */
export const AREA_M2      = ['20', '30', '40', '50', '60', '70', '80', '90', '100', '120', '150', '180', '200', '250', '300', '400', '500'];
export const LOT_HOUSE    = ['100', '200', '300', '500', '750', '1000', '1500', '2000', '3000', '5000', '10000'];
export const LOT_LAND     = ['100', '250', '500', '750', '1000', '2000', '5000', '10000', '50000', '100000'];
export const LOT_LAND_ANY = ['100', '250', '500', '1000', '2000', '5000', '10000', '50000'];
export const FRONTAGE_M   = range(3, 30);
export const BALCONY_AREA = ['4', '6', '8', '10', '15', '20', '30', '50'];
export const COMM_AREA    = ['50', '75', '100', '150', '200', '300', '500', '750', '1000', '2000', '5000'];
export const FOREST_HA    = ['0.5', '1', '2', '3', '5', '10', '20', '50', '100'];

/* year ladder (2025 → 1950) ---------------------------------------------------*/
export const YEAR_BUILT = range(1950, 2025).reverse();

/* land planning ladders --------------------------------------------------- */
export const POT_PCT   = ['0', '5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60', '65', '70', '75', '80', '85', '90', '95', '100'].map(v => ({ value: v, label: `${v}%` }));
export const CUT_RATIO = ['0.1', '0.2', '0.3', '0.5', '0.7', '1.0', '1.5', '2.0', '3.0', '4.0', '5.0'];
export const PPM_LAND  = ['5', '10', '20', '30', '50', '75', '100', '150', '200', '300', '500', '1000'];
export const PPM_IND   = ['5', '10', '15', '20', '30', '50', '75', '100', '150', '200'];
export const PPM_COMM  = ['50', '75', '100', '150', '200', '300', '500', '750', '1000', '1500', '2000'];
export const PHA_FOREST = ['500', '750', '1000', '1500', '2000', '3000', '5000', '10000'];

/* commercial ladders ---------------------------------------------------- */
export const RENT_SQM      = ['5', '8', '10', '12', '15', '18', '20', '25', '30', '40', '50', '75'];
export const RENT_SQM_MED  = ['5', '8', '10', '12', '15', '18', '20', '25', '30', '40'];
export const KW_IND        = ['50', '100', '150', '200', '300', '500', '750', '1000'];
export const KW_HORECA     = ['15', '20', '30', '40', '50', '75', '100', '150'];
export const H_UTIL_M      = ['4', '5', '6', '7', '8', '10', '12', '14', '16', '20'];
export const FLOOR_LOAD    = ['1', '2', '3', '5', '7', '10', '15', '20'].map(v => ({ value: v, label: `${v} t/m²` }));
export const DOCKS         = ['1', '2', '3', '4', '5', '6', '8', '10+'];
export const TERRACE_M2    = ['10', '15', '20', '30', '40', '50', '75', '100', '150', '200'];
export const SPOTS_COMM    = ['1', '2', '3', '5', '10', '20', '50'];

/* ── enum <select> option sets ─────────────────────────────────────────── */
export const PROPERTY_TYPES = [
  { value: 'any',        label: 'Any type' },
  { value: 'apartment',  label: 'Apartment' },
  { value: 'house',      label: 'House' },
  { value: 'land',       label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
];

export const CONTRACT_TYPES = [
  { value: '',           label: 'Any' },
  { value: 'sale',       label: 'Sale' },
  { value: 'rent',       label: 'Rent' },
  { value: 'lease',      label: 'Leasing' },
  { value: 'concession', label: 'Concession' },
];

export const RENOVATION = ['Any', 'Renovated', 'Not renovated', 'Needs renovation'];

export const SELECTS = {
  /* land — quick "any" panel */
  ld_any_dest:   ['Any', 'Residential', 'Agricultural', 'Industrial', 'Commercial', 'Forest / Silvic', 'Mixed'],
  ld_any_road:   ['Any', 'Direct public road', 'Private road with easement', 'No road access'],
  ld_any_regime: ['Any', 'Ground (P)', 'P+1', 'P+2', 'P+3', 'P+4+', 'Unregulated'],
  ld_any_intra:  ['Any', 'Within town limits', 'Outside town limits'],
  ld_any_util:   ['Any', 'All utilities (full)', 'Electricity only', 'Electricity + water', 'No utilities'],
  /* land — residential */
  ld_zone:       ['Any', 'Low-density residential (L1)', 'Medium-density residential (L2)', 'High-density residential (L3)', 'Mixed (M1–M3)', 'No PUZ regulation'],
  ld_regime_r:   ['Any', 'P (Ground only)', 'P+1', 'P+2', 'P+3', 'P+4', 'P+5', 'P+6+', 'S+P, S+P+1', 'Unregulated'],
  ld_util_r:     ['Any', 'All utilities connected', 'At plot boundary', 'Partially connected', 'Not connected'],
  /* land — agricultural */
  ld_intra_a:    ['Any', 'Extravilan (agricultural)', 'Agricultural (within town)'],
  ld_cat_a:      ['Any', 'Arable (teren arabil)', 'Pasture', 'Hay meadow', 'Vineyard (vie)', 'Orchard', 'Other agricultural'],
  ld_soil:       ['Any', 'Class I (excellent)', 'Class II (good)', 'Class III (average)', 'Class IV (poor)', 'Class V (very poor)'],
  ld_irrig:      ['Any', 'Irrigated (in irrigation scheme)', 'Irrigation possible', 'No irrigation'],
  ld_road_a:     ['Any', 'Paved national road', 'Paved county road', 'Unpaved road', 'Track / field access'],
  /* land — industrial */
  ld_intra_i:    ['Any', 'Industrial zone (I)', 'Mixed zone (M)', 'Outside town — development zone'],
  ld_zone_i:     ['Any', 'Industrial / warehousing (I)', 'Mixed commercial-industrial (M)', 'Industrial park (special regime)'],
  ld_road_i:     ['Any', 'National road direct', 'County road', 'Industrial park internal road', 'Rail access'],
  ldi_regime:    ['Any', 'P (industrial shed)', 'P+1', 'P+2', 'No height restriction (industrial zone)'],
  /* land — forest */
  ld_forest_type: ['Any', 'Productive forest (cod S)', 'Protection forest (cod P)', 'Forest park', 'Mixed'],
  ld_species:     ['Any', 'Oak / Quercus', 'Beech / Fagus', 'Conifer (pine/fir)', 'Mixed broadleaf', 'Mixed conifers', 'Poplar / fast-growing'],
  ld_age:         ['Any', 'Class I (1–20 yr)', 'Class II (21–40 yr)', 'Class III (41–60 yr)', 'Class IV (61–80 yr)', 'Class V+ (80+ yr)'],
  ld_exploit:     ['Any', 'With active management plan', 'Without exploitation rights', 'Protection-only (no cutting)'],
  ld_amenaj:      ['Any', 'Active plan', 'Plan expired', 'No plan / unmanaged'],
  ld_road_f:      ['Any', 'Forest road (drum forestier)', 'County / national road', 'No road access (landlocked)'],
  ldf_n2k:        ['Any', 'Outside Natura 2000', 'Inside Natura 2000 (known)', 'Adjacent / buffer zone'],
  ldf_hunt:       ['Any', 'Assigned hunting district', 'No assigned district', 'Owner retains rights'],
  ldf_water:      ['Any', 'Stream / creek', 'River boundary', 'Lake / pond', 'No water body'],
  /* commercial — shared */
  cm_cf:         ['Any', 'Clean title, registered', 'Registration in progress', 'Old extract', 'Litigation / encumbrances', 'Unknown'],
  cm_state:      ['Any', 'Finished', 'Semi-finished', 'Shell', 'Turnkey / fitted out', 'Needs renovation'],
  cm_park:       ['Any', 'Underground garage', 'Surface parking', 'Shared parking', 'Street only'],
  cm_heating:    ['Any', 'Gas blowers', 'Radiant panels', 'Underfloor', 'Electric', 'No heating'],
  cm_grid:       ['Any', 'No interior columns', '6×12 m', '6×18 m', '12×12 m', '12×18 m', '12×24 m', '18×24 m'],
  cm_road_load:  ['Any', '3.5 t (van)', '7.5 t', '12 t', '18 t', '24 t (semi)', '40 t (TIR)'],
  cm_power:      ['Any', 'Standard 3-phase (400V)', 'High-capacity 3-phase', 'Single-phase only', 'Custom'],
  /* commercial — land */
  cm_ld_intra:   ['Any', 'Within town limits', 'Outside town limits'],
  cm_ld_zone:    ['Any', 'Commercial / services (C)', 'Mixed M1', 'Mixed M2', 'Mixed M3', 'Ground floor commercial'],
  cm_ld_regime:  ['Any', 'Ground (P)', 'P+1', 'P+2', 'P+3', 'P+4+', 'Unregulated'],
  cm_ld_street:  ['Any', 'Main road', 'Secondary road', 'Pedestrian zone', 'Ring road / bypass'],
  /* commercial — retail */
  cm_vitrina:    ['Any', '3–5 m', '6–10 m', '11–15 m', '16–20 m', '20+ m'],
  cm_flux:       ['Any', 'Low', 'Medium', 'High', 'Very high'],
  cm_artera:     ['Any', 'Main road', 'Secondary road', 'Pedestrian street', 'Shopping mall', 'Industrial park'],
  cm_access:     ['Any', 'Ground level', 'Ground + steps', 'Mezzanine', 'Accessible basement', 'Upper floor (lift)'],
  /* commercial — office */
  cm_cls:        ['Any', 'Class A', 'Class B', 'Class C'],
  cm_config:     ['Any', 'Open plan', 'Partitioned', 'Mixed / Flexible', 'Coworking'],
  cm_hvac:       ['Any', '4-pipe fan-coil', '2-pipe fan-coil', 'VRV / VRF', 'Individual A/C', 'Natural ventilation'],
  cm_cert:       ['Any', 'None', 'LEED', 'BREEAM', 'WELL', 'DGNB'],
  /* commercial — horeca */
  cm_gaze:       ['Any', 'Industrial capacity available', 'Residential capacity', 'No gas / electric only'],
  cm_hota:       ['Any', 'Dedicated column to roof', 'Existing technical exhaust', 'Installation possible', 'Not possible'],
  /* commercial — medical */
  cm_lavoare:    ['Any', '1 (single room)', '2–3 rooms', '4–6 rooms', '7–10 rooms', '10+ rooms'],
  cm_pardoseala: ['Any', 'Certified PVC / Tarkett', 'Anti-static', 'Washable / epoxy', 'Ceramic', 'Mixed'],
  cm_dizab:      ['Any', 'Full access (lift + ramp)', 'Partial (ramp only)', 'No adapted access'],
  cm_vent:       ['Any', 'Central 4-pipe', 'Individual units', 'Mechanical ventilation', 'Natural / windows'],
};

/* ── multi-select dropdown option sets ────────────────────────────────── */
export const MULTI = {
  material:   ['BCA', 'Brick', 'Concrete Panel', 'Reinforced Concrete', 'Wood', 'Mixed'],
  partition:  ['Compartmentalized (Decomandat)', 'Semi-compartmentalized (Semidecomandat)', 'Open plan (Nedecomandat)', 'Circular layout (Circular)', 'Studio (open plan)', 'Loft'],
  constrState: ['Construction Finished', 'Construction in Progress', 'Project Stage', 'Turnkey', 'Semi-finished', 'White stage', 'Grey stage'],
  heating:    ['Own boiler', 'District heating', 'Electric', 'Heat pump', 'Floor heating'],
  seismic:    ['Class I (very high risk)', 'Class II (high risk)', 'Class III (moderate risk)', 'Class IV (low risk)', 'Not evaluated'],
};

/* ── button / pill groups ─────────────────────────────────────────────── */
export const ENERGY_CLASSES = [
  { value: 'A+', label: 'A+' },
  { value: 'A',  label: 'A' },
  { value: 'B',  label: 'B' },
  { value: 'C',  label: 'C↓' },
  { value: '',   label: 'Any' },
];

export const ORIENTATION = ['N', 'S', 'E', 'W'];

export const TRI = ['Any', 'Yes', 'No'];

/* ── subtype rows (label + material-symbol icon) ──────────────────────── */
export const SUBTYPES = {
  apartment: [
    { value: '',          label: 'Any',      icon: null },
    { value: 'studio',    label: 'Studio',    icon: 'single_bed' },
    { value: 'penthouse', label: 'Penthouse', icon: 'roofing' },
    { value: 'loft',      label: 'Loft',      icon: 'layers' },
    { value: 'normal',    label: 'Normal',    icon: 'apartment' },
  ],
  house: [
    { value: '',           label: 'Any',          icon: null },
    { value: 'individual', label: 'Individual',   icon: 'house' },
    { value: 'duplex',     label: 'Duplex',       icon: 'vertical_split' },
    { value: 'coupled',    label: 'Semi-Detached', icon: 'join_left' },
    { value: 'rowhouse',   label: 'Row House',    icon: 'more_horiz' },
    { value: 'villa',      label: 'Villa',        icon: 'villa' },
  ],
  land: [
    { value: '',                 label: 'Any',              icon: null },
    { value: 'residential_land', label: 'Residential',      icon: 'house' },
    { value: 'agricultural',     label: 'Agricultural',     icon: 'agriculture' },
    { value: 'industrial_land',  label: 'Industrial',       icon: 'factory' },
    { value: 'forest',           label: 'Forest / Silvic',  icon: 'forest' },
  ],
  commercial: [
    { value: '',               label: 'Any',             icon: null },
    { value: 'retail',         label: 'Retail',          icon: 'storefront' },
    { value: 'office',         label: 'Offices',         icon: 'business_center' },
    { value: 'industrial_cm',  label: 'Industrial',      icon: 'warehouse' },
    { value: 'horeca',         label: 'HoReCa',          icon: 'restaurant' },
    { value: 'medical',        label: 'Medical',         icon: 'local_hospital' },
    { value: 'commercial_dev', label: 'Commercial Land', icon: 'landscape' },
  ],
};

/* ── smart-filters row ───────────────────────────────────────────────── */
export const LISTING_KIND = [
  { value: 'any',    label: 'Any',       icon: null },
  { value: 'new',    label: 'New build', icon: 'fiber_new' },
  { value: 'resale', label: 'Resale',    icon: null },
];

export const LISTED_WITHIN = [
  { value: '0',  label: 'Any time' },
  { value: '1',  label: 'Today' },
  { value: '7',  label: '≤ 7 days' },
  { value: '30', label: '≤ 30 days' },
];

export const TRUST_PILLS = [
  { value: 'owner',    label: 'Direct from owner',    icon: 'person' },
  { value: 'verified', label: 'Verified owner',       icon: 'gpp_good' },
  { value: 'final',    label: 'Preț final',           icon: 'sell' },
  { value: 'declared', label: 'Commission declared',  icon: 'percent' },
];

/* price-combo preset labels: value stays numeric, label is prettified
 * (dotted-thousands, matching the apartment / house / "any" price ladders) */
export function priceLabel(v) {
  const n = +v;
  if (!isFinite(n)) return String(v);
  return `€${n.toLocaleString('de-DE')}`; // 125000 → "€125.000", 2000000 → "€2.000.000"
}
