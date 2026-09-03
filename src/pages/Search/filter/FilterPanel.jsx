import React, { useState, useRef, useEffect } from 'react';
import {
  SectionCol, SectionHeading, ComboRange, SelectField,
  MultiSelect, Tri3, EnergyPicker, CheckRow, Stepper, SubtypePill,
} from './Controls';
import {
  PROPERTY_TYPES, CONTRACT_TYPES, SUBTYPES, RENOVATION, SELECTS, MULTI,
  ENERGY_CLASSES, ORIENTATION, LISTING_KIND, LISTED_WITHIN, TRUST_PILLS,
  NUM_1_5, NUM_1_10, NUM_1_40, FLOOR_0_40, COUNT_1_4,
  PRICE_ANY, PRICE_FULL, PRICE_K, HOA, AREA_M2, LOT_HOUSE, LOT_LAND, LOT_LAND_ANY,
  FRONTAGE_M, BALCONY_AREA, COMM_AREA, FOREST_HA, YEAR_BUILT,
  POT_PCT, CUT_RATIO, PPM_LAND, PPM_IND, PPM_COMM, PHA_FOREST,
  RENT_SQM, KW_IND, KW_HORECA, H_UTIL_M, FLOOR_LOAD, DOCKS,
  TERRACE_M2, SPOTS_COMM,
} from './options';

/* helper: builds the common field controls bound to a namespaced draft key */
const bind = (draft, onSet) => ({
  range: (label, key, options, pricePreset) => (
    <ComboRange
      key={key}
      label={label}
      minVal={draft[`${key}_min`]}
      maxVal={draft[`${key}_max`]}
      onMin={v => onSet(`${key}_min`, v)}
      onMax={v => onSet(`${key}_max`, v)}
      options={options}
      pricePreset={pricePreset}
    />
  ),
  sel: (label, key, options) => (
    <SelectField key={key} label={label} value={draft[key] ?? options[0]} onChange={v => onSet(key, v)} options={options} />
  ),
  multi: (label, key, options) => (
    <MultiSelect key={key} label={label} values={draft[key] || []} onChange={v => onSet(key, v)} options={options} />
  ),
  tri: (label, key) => (
    <Tri3 key={key} label={label} value={draft[key]} onChange={v => onSet(key, v)} />
  ),
  check: (label, key) => (
    <CheckRow key={key} label={label} checked={draft[key]} onChange={v => onSet(key, v)} />
  ),
});

/* multi-select array toggle (for orientation / parking types) */
function arrToggle(arr = [], v) {
  const set = new Set(arr);
  set.has(v) ? set.delete(v) : set.add(v);
  return [...set];
}

/* orientation N/S/E/W — multi-select grid */
function Orientation({ value = [], onChange }) {
  return (
    <div>
      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Orientation</label>
      <div className="grid grid-cols-4 gap-2">
        {ORIENTATION.map(d => {
          const active = value.includes(d);
          return (
            <button
              key={d}
              type="button"
              onClick={() => onChange(arrToggle(value, d))}
              className={`h-[42px] rounded-full text-xs font-semibold border transition flex items-center justify-center ${
                active
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── ANY ────────────────────────────────────────────────────────────────── */
function AnyBody({ draft, onSet }) {
  const b = bind(draft, onSet);
  return (
    <div>
      <div className="flex items-center gap-2 pb-4 text-gray-500 dark:text-gray-400 text-sm">
        <span className="material-symbols-outlined text-primary">info</span>
        <span>Select a specific property type above to access detailed filters. Price range below applies to all types.</span>
      </div>
      <div className="max-w-sm">{b.range('Price Range (€)', 'any_price', PRICE_ANY, true)}</div>
    </div>
  );
}

/* ── APARTMENT ─────────────────────────────────────────────────────────── */
function ApartmentBody({ draft, onSet }) {
  const b = bind(draft, onSet);
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SectionCol>
          <SectionHeading icon="chair">Interior</SectionHeading>
          {b.range('Rooms', 'apt_rooms', NUM_1_10)}
          {b.range('Bathrooms', 'apt_baths', NUM_1_5)}
          {b.tri('Furnished', 'apt_furnished')}
          {b.sel('Renovation', 'apt_renovation', RENOVATION)}
          {b.multi('Building Material', 'apt_material', MULTI.material)}
          {b.multi('Partitioning', 'apt_partition', MULTI.partition)}
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="analytics">Basic Details</SectionHeading>
          {b.range('Price Range (€)', 'apt_price', PRICE_FULL, true)}
          {b.range('Usable Area (m²)', 'apt_area', AREA_M2)}
          {b.range('Floor', 'apt_floor', FLOOR_0_40, false)}
          {b.range('Building total floors', 'apt_bldflr', NUM_1_40)}
          {b.range('No. of levels', 'apt_levels', NUM_1_5)}
          <Orientation value={draft.apt_orientation || []} onChange={v => onSet('apt_orientation', v)} />
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="construction">Construction</SectionHeading>
          {b.multi('Construction State', 'apt_constr', MULTI.constrState)}
          {b.range('Year Built', 'apt_year', YEAR_BUILT)}
          {b.multi('Heating', 'apt_heating', MULTI.heating)}
          <EnergyPicker label="Energy Class" value={draft.apt_energy ?? ''} onChange={v => onSet('apt_energy', v)} options={ENERGY_CLASSES} />
          {b.multi('Seismic Risk', 'apt_seismic', MULTI.seismic)}
          {b.tri('Residential Complex', 'apt_complex')}
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="star">Extras</SectionHeading>
          {b.range('HOA / Maintenance (€/month)', 'apt_hoa', HOA, true)}
          {b.check('Balcony / Terrace', 'apt_balcony')}
          {draft.apt_balcony && (
            <div className="pl-1 space-y-2">
              {b.range('Balcony count', 'apt_balcony_count', COUNT_1_4)}
              {b.range('Balcony area (m²)', 'apt_balcony_area', BALCONY_AREA)}
            </div>
          )}
          {b.check('Air Conditioning', 'apt_ac')}
          {b.check('Elevator', 'apt_elevator')}
          {b.check('Intercom / Video intercom', 'apt_intercom')}
          {b.check('Storage room', 'apt_storage')}
          {b.check('Underground parking', 'apt_ugpark')}
        </SectionCol>
      </div>

      <ParkingSection prefix="apt" draft={draft} onSet={onSet} />
    </>
  );
}

/* ── HOUSE ─────────────────────────────────────────────────────────────── */
function HouseBody({ draft, onSet }) {
  const b = bind(draft, onSet);
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SectionCol>
          <SectionHeading icon="chair">Interior</SectionHeading>
          {b.range('Rooms', 'hs_rooms', NUM_1_10)}
          {b.range('Bathrooms', 'hs_baths', NUM_1_5)}
          {b.tri('Furnished', 'hs_furnished')}
          {b.sel('No. of floors', 'hs_floors', ['Any', 'G+1', 'G+2', 'G+3+'])}
          {b.multi('Building Material', 'hs_material', MULTI.material)}
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="analytics">Basic Details</SectionHeading>
          {b.range('Price Range (€)', 'hs_price', PRICE_FULL, true)}
          {b.range('Usable Area (m²)', 'hs_area', AREA_M2)}
          {b.range('Lot Size (m²)', 'hs_lot', LOT_HOUSE)}
          {b.range('Street Frontage (m)', 'hs_front', FRONTAGE_M)}
          <Orientation value={draft.hs_orientation || []} onChange={v => onSet('hs_orientation', v)} />
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="construction">Construction</SectionHeading>
          {b.multi('Construction State', 'hs_constr', MULTI.constrState)}
          {b.range('Year Built', 'hs_year', YEAR_BUILT)}
          {b.multi('Heating', 'hs_heating', MULTI.heating)}
          <EnergyPicker label="Energy Class" value={draft.hs_energy ?? ''} onChange={v => onSet('hs_energy', v)} options={ENERGY_CLASSES} />
          {b.multi('Seismic Risk', 'hs_seismic', MULTI.seismic)}
        </SectionCol>

        <SectionCol>
          <SectionHeading icon="star">Extras</SectionHeading>
          {b.range('HOA / Maintenance (€/month)', 'hs_hoa', HOA, true)}
          {b.check('Balcony / Terrace', 'hs_terrace')}
          {draft.hs_terrace && (
            <div className="pl-1 space-y-2">
              {b.range('Terrace count', 'hs_terrace_count', COUNT_1_4)}
              {b.range('Terrace area (m²)', 'hs_terrace_area', BALCONY_AREA)}
            </div>
          )}
          {b.check('Air Conditioning', 'hs_ac')}
          {b.check('Pool', 'hs_pool')}
          {b.check('Garden', 'hs_garden')}
          {b.check('Garage', 'hs_garage')}
        </SectionCol>
      </div>

      <ParkingSection prefix="hs" draft={draft} onSet={onSet} />
    </>
  );
}

/* ── LAND ──────────────────────────────────────────────────────────────── */
function LandAnyPanel({ b }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <SectionCol>
        <SectionHeading icon="home_work">Planning</SectionHeading>
        {b.sel('Land use destination', 'ld_any_dest', SELECTS.ld_any_dest)}
        {b.sel('Road access', 'ld_any_road', SELECTS.ld_any_road)}
        {b.sel('Height regime', 'ld_any_regime', SELECTS.ld_any_regime)}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="analytics">Price &amp; Dimensions</SectionHeading>
        {b.range('Total Price (€)', 'ld_any_price', PRICE_K, true)}
        {b.range('Lot Size (m²)', 'ld_any_lot', LOT_LAND_ANY)}
        {b.sel('Within / Outside Town', 'ld_any_intra', SELECTS.ld_any_intra)}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="water_drop">Utilities</SectionHeading>
        {b.sel('Utility connection', 'ld_any_util', SELECTS.ld_any_util)}
        {b.check('Paved road access', 'ld_any_paved')}
        {b.check('All utilities connected', 'ld_any_allutil')}
        {b.check('CF clean title', 'ld_any_cf')}
        {b.check('No litigation / encumbrances', 'ld_any_nolit')}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="tune">Specific Filters</SectionHeading>
        <p className="text-xs text-gray-400 dark:text-gray-500 italic">
          Pick one or more land subtypes above — Residential, Agricultural, Industrial, Forest / Silvic — to add detailed filters for each.
        </p>
      </SectionCol>
    </div>
  );
}

function LandSubPanel({ subtype, b }) {
  if (subtype === 'residential_land') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SectionCol>
          <SectionHeading icon="home_work">Residential Land</SectionHeading>
          {b.sel('Within / Outside Town', 'ld_intra', SELECTS.ld_any_intra)}
          {b.sel('Functional zone (PUG)', 'ld_zone', SELECTS.ld_zone)}
          {b.sel('Height regime', 'ld_regime_r', SELECTS.ld_regime_r)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="analytics">Price &amp; Dimensions</SectionHeading>
          {b.range('Total Price (€)', 'ld_price', PRICE_K, true)}
          {b.range('Price per m² (€)', 'ld_ppm', PPM_LAND, true)}
          {b.range('Lot Size (m²)', 'ld_lot', LOT_LAND)}
          {b.range('Street Frontage (m)', 'ld_front', FRONTAGE_M)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="water_drop">Utilities</SectionHeading>
          {b.sel('Utility connection', 'ld_util_r', SELECTS.ld_util_r)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="architecture">Urbanism</SectionHeading>
          {b.range('POT (%)', 'ld_pot_r', POT_PCT)}
          {b.range('CUT', 'ld_cut_r', CUT_RATIO)}
        </SectionCol>
      </div>
    );
  }

  if (subtype === 'agricultural') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SectionCol>
          <SectionHeading icon="agriculture">Agricultural Land</SectionHeading>
          {b.sel('Within / Outside Town', 'ld_intra_a', SELECTS.ld_intra_a)}
          {b.sel('Land use category', 'ld_cat_a', SELECTS.ld_cat_a)}
          {b.sel('Soil quality class (ANCPI)', 'ld_soil', SELECTS.ld_soil)}
          {b.sel('Irrigation', 'ld_irrig', SELECTS.ld_irrig)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="analytics">Price &amp; Dimensions</SectionHeading>
          {b.range('Total Price (€)', 'ldagr_price', PRICE_K, true)}
          {b.range('Price per m² (€)', 'ldagr_ppm', PPM_LAND, true)}
          {b.range('Lot Size (m²)', 'ldagr_lot', LOT_LAND)}
          {b.range('Street Frontage (m)', 'ldagr_front', FRONTAGE_M)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="route">Access</SectionHeading>
          {b.sel('Road access', 'ld_road_a', SELECTS.ld_road_a)}
        </SectionCol>
      </div>
    );
  }

  if (subtype === 'industrial_land') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SectionCol>
          <SectionHeading icon="factory">Industrial Land</SectionHeading>
          {b.sel('Within / Outside Town', 'ld_intra_i', SELECTS.ld_intra_i)}
          {b.sel('Functional zone', 'ld_zone_i', SELECTS.ld_zone_i)}
          {b.sel('Road access type', 'ld_road_i', SELECTS.ld_road_i)}
          {b.sel('Height regime', 'ldi_regime', SELECTS.ldi_regime)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="analytics">Price &amp; Dimensions</SectionHeading>
          {b.range('Total Price (€)', 'ldi_price', PRICE_K, true)}
          {b.range('Price per m² (€)', 'ldi_ppm', PPM_IND, true)}
          {b.range('Lot Size (m²)', 'ldi_lot', LOT_LAND)}
          {b.range('Street Frontage (m)', 'ldi_front', FRONTAGE_M)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="architecture">Urbanism</SectionHeading>
          {b.range('POT (%)', 'ldi_pot', POT_PCT)}
          {b.range('CUT', 'ldi_cut', CUT_RATIO)}
        </SectionCol>
      </div>
    );
  }

  /* forest */
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <SectionCol>
        <SectionHeading icon="forest">Forest / Silvic</SectionHeading>
        {b.sel('Forest type', 'ld_forest_type', SELECTS.ld_forest_type)}
        {b.sel('Species composition', 'ld_species', SELECTS.ld_species)}
        {b.sel('Forest age class', 'ld_age', SELECTS.ld_age)}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="analytics">Dimensions &amp; Price</SectionHeading>
        {b.range('Lot Size (ha)', 'ldf_ha', FOREST_HA)}
        {b.range('Total Price (€)', 'ldf_price', PRICE_K, true)}
        {b.range('Price per ha (€)', 'ldf_pha', PHA_FOREST, true)}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="gavel">Rights &amp; Access</SectionHeading>
        {b.sel('Exploitation rights', 'ld_exploit', SELECTS.ld_exploit)}
        {b.sel('Forest management plan', 'ld_amenaj', SELECTS.ld_amenaj)}
        {b.sel('Road access', 'ld_road_f', SELECTS.ld_road_f)}
      </SectionCol>
      <SectionCol>
        <SectionHeading icon="nature">Environment</SectionHeading>
        {b.sel('Protected area (Natura 2000)', 'ldf_n2k', SELECTS.ldf_n2k)}
        {b.sel('Hunting district', 'ldf_hunt', SELECTS.ldf_hunt)}
        {b.sel('Water body on plot', 'ldf_water', SELECTS.ldf_water)}
      </SectionCol>
    </div>
  );
}

function LandBody({ draft, onSet, subtypes }) {
  const b = bind(draft, onSet);
  const active = (subtypes || []).filter(Boolean);
  return (
    <div className="space-y-8">
      <LandAnyPanel b={b} />
      {active.map(st => (
        <div key={st} className="pt-6 border-t border-gray-200 dark:border-gray-800">
          <LandSubPanel subtype={st} b={b} />
        </div>
      ))}
    </div>
  );
}

/* ── COMMERCIAL ────────────────────────────────────────────────────────── */
function CommercialSubPanel({ subtype, b }) {
  if (subtype === 'industrial_cm') {
    return (
      <>
        <SectionCol>
          <SectionHeading icon="bolt">Industrial · Power &amp; Heating</SectionHeading>
          {b.range('Electrical power (kW)', 'cm_kw_ind', KW_IND)}
          {b.sel('Heating type', 'cm_heating', SELECTS.cm_heating)}
          {b.sel('Column grid', 'cm_grid', SELECTS.cm_grid)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="straighten">Industrial · Dimensions</SectionHeading>
          {b.range('Clear height / H-util (m)', 'cm_hutil', H_UTIL_M)}
          {b.range('Floor load (t/m²)', 'cm_sarcina', FLOOR_LOAD)}
          {b.range('Loading docks (no.)', 'cm_docks', DOCKS)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="local_shipping">Industrial · Access</SectionHeading>
          {b.sel('Road load access', 'cm_road_load', SELECTS.cm_road_load)}
          {b.sel('Power supply type', 'cm_power', SELECTS.cm_power)}
        </SectionCol>
      </>
    );
  }
  if (subtype === 'commercial_dev') {
    return (
      <>
        <SectionCol>
          <SectionHeading icon="home_work">Commercial Land · Planning</SectionHeading>
          {b.sel('Within / Outside Town', 'cm_ld_intra', SELECTS.cm_ld_intra)}
          {b.sel('Functional zone', 'cm_ld_zone', SELECTS.cm_ld_zone)}
          {b.sel('Height regime', 'cm_ld_regime', SELECTS.cm_ld_regime)}
          {b.sel('Street type', 'cm_ld_street', SELECTS.cm_ld_street)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="analytics">Commercial Land · Dimensions</SectionHeading>
          {b.range('Price (€)', 'cm_ld_price', PRICE_K, true)}
          {b.range('Lot Size (m²)', 'cm_ld_lot', LOT_LAND)}
          {b.range('Price / m² (€)', 'cm_ld_ppm', PPM_COMM, true)}
          {b.range('Street Frontage (m)', 'cm_ld_front', FRONTAGE_M)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="architecture">Commercial Land · Urbanism</SectionHeading>
          {b.range('POT (%)', 'cm_ld_pot', POT_PCT)}
          {b.range('CUT', 'cm_ld_cut', CUT_RATIO)}
        </SectionCol>
      </>
    );
  }
  if (subtype === 'retail') {
    return (
      <SectionCol>
        <SectionHeading icon="storefront">Retail</SectionHeading>
        {b.sel('Shop window (vitrină)', 'cm_vitrina', SELECTS.cm_vitrina)}
        {b.sel('Pedestrian flow', 'cm_flux', SELECTS.cm_flux)}
        {b.sel('Street type', 'cm_artera', SELECTS.cm_artera)}
        {b.sel('Access level', 'cm_access', SELECTS.cm_access)}
      </SectionCol>
    );
  }
  if (subtype === 'office') {
    return (
      <SectionCol>
        <SectionHeading icon="business_center">Offices</SectionHeading>
        {b.sel('Building class', 'cm_cls', SELECTS.cm_cls)}
        {b.sel('Layout', 'cm_config', SELECTS.cm_config)}
        {b.sel('HVAC system', 'cm_hvac', SELECTS.cm_hvac)}
        {b.sel('Green certification', 'cm_cert', SELECTS.cm_cert)}
      </SectionCol>
    );
  }
  if (subtype === 'horeca') {
    return (
      <SectionCol>
        <SectionHeading icon="restaurant">HoReCa</SectionHeading>
        {b.range('Electrical power (kW)', 'cm_kw', KW_HORECA)}
        {b.range('Terrace area (m²)', 'cm_terasa', TERRACE_M2)}
        {b.sel('Natural gas', 'cm_gaze', SELECTS.cm_gaze)}
        {b.sel('Extraction / hood flue', 'cm_hota', SELECTS.cm_hota)}
      </SectionCol>
    );
  }
  if (subtype === 'medical') {
    return (
      <SectionCol>
        <SectionHeading icon="local_hospital">Medical</SectionHeading>
        {b.sel('Nr. water points (sinks)', 'cm_lavoare', SELECTS.cm_lavoare)}
        {b.sel('Floor type', 'cm_pardoseala', SELECTS.cm_pardoseala)}
        {b.sel('Disabled access', 'cm_dizab', SELECTS.cm_dizab)}
        {b.sel('Ventilation / A/C', 'cm_vent', SELECTS.cm_vent)}
      </SectionCol>
    );
  }
  return null;
}

function CommercialBody({ draft, onSet, subtypes }) {
  const b = bind(draft, onSet);
  const active = (subtypes || []).filter(Boolean);
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SectionCol>
          <SectionHeading icon="description">Legal</SectionHeading>
          {b.sel('Title / Land Registry', 'cm_cf', SELECTS.cm_cf)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="analytics">Price &amp; Dimensions</SectionHeading>
          {b.range('Rent €/m²/month', 'cm_any_rent', RENT_SQM, true)}
          {b.range('Price (€)', 'cm_any_price', PRICE_K, true)}
          {b.range('Usable area (m²)', 'cm_any_area', COMM_AREA)}
        </SectionCol>
        <SectionCol>
          <SectionHeading icon="local_parking">Condition &amp; Parking</SectionHeading>
          {b.sel('Space condition', 'cm_any_state', SELECTS.cm_state)}
          {b.sel('Parking type', 'cm_any_park', SELECTS.cm_park)}
          {b.range('Min. parking spots', 'cm_any_spots', SPOTS_COMM)}
        </SectionCol>
      </div>
      {active.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-gray-200 dark:border-gray-800">
          {active.map(st => <CommercialSubPanel key={st} subtype={st} b={b} />)}
        </div>
      )}
    </div>
  );
}

/* ── parking section (apartment + house) ───────────────────────────────── */
function ParkingSection({ prefix, draft, onSet }) {
  const types = draft[`${prefix}_park_types`] || [];
  const typeBtn = (id, icon, label) => {
    const active = types.includes(id);
    return (
      <button
        key={id}
        type="button"
        onClick={() => onSet(`${prefix}_park_types`, arrToggle(types, id))}
        className={`w-28 rounded-[12px] border transition flex flex-col items-center justify-center gap-2 py-4 group ${
          active ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark text-gray-400 hover:text-primary hover:border-primary'
        }`}
      >
        <span className="material-symbols-outlined text-3xl">{icon}</span>
        <span className="text-xs font-semibold">{label}</span>
      </button>
    );
  };
  return (
    <div className="pt-5 border-t border-gray-200 dark:border-gray-800 mt-4">
      <SectionHeading icon="local_parking">Parking</SectionHeading>
      <div className="flex flex-col md:flex-row gap-6 items-stretch">
        <div className="flex gap-3">
          {typeBtn('garage', 'garage_home', 'Garage')}
          {typeBtn('underground', 'vertical_align_bottom', 'Underground')}
          {typeBtn('street', 'local_parking', 'Street')}
        </div>
        <div className="flex-1 flex flex-col gap-2 w-full">
          <div className="flex gap-2 flex-wrap">
            <Stepper title="Garage" subtitle="Inside garage" value={draft[`${prefix}_garage_spots`]} onChange={v => onSet(`${prefix}_garage_spots`, v)} />
            <Stepper title="Underground" subtitle="Below ground" value={draft[`${prefix}_ug_spots`]} onChange={v => onSet(`${prefix}_ug_spots`, v)} />
            <Stepper title="Total Spots" subtitle="Incl. street parking" value={draft[`${prefix}_total_spots`]} onChange={v => onSet(`${prefix}_total_spots`, v)} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── smart-filters row ─────────────────────────────────────────────────── */
function SmartFiltersRow({ draft, onSet }) {
  const trust = draft.trust || [];
  const pill = (key, active, onClick, children) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
      }`}
    >
      {children}
    </button>
  );
  return (
    <div className="rounded-[10px] border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-surface-dark/40 p-4 mt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Listing</span>
          {LISTING_KIND.map(o =>
            pill(o.value, (draft.listing || 'any') === o.value, () => onSet('listing', o.value), (
              <>{o.icon && <span className="material-symbols-outlined" style={{ fontSize: 15 }}>{o.icon}</span>}{o.label}</>
            )),
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Listed</span>
          {LISTED_WITHIN.map(o =>
            pill(o.value, (draft.listedWithin || '0') === o.value, () => onSet('listedWithin', o.value), o.label),
          )}
        </div>
        <CheckRow label="Pet-friendly" checked={draft.petFriendly} onChange={v => onSet('petFriendly', v)} />
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1 mr-1">
          <span className="material-symbols-outlined" style={{ fontSize: 15 }}>verified_user</span>Trust
        </span>
        {TRUST_PILLS.map(o =>
          pill(o.value, trust.includes(o.value), () => onSet('trust', arrToggle(trust, o.value)), (
            <><span className="material-symbols-outlined" style={{ fontSize: 15 }}>{o.icon}</span>{o.label}</>
          )),
        )}
      </div>
    </div>
  );
}

/* ── main panel ───────────────────────────────────────────────────────── */
export default function FilterPanel({
  draft, onSet, onClose, onApply, onReset,
  type, onType, subtypes = [], onSubtypes, resultCount,
}) {
  const realSubs = (SUBTYPES[type] || []).filter(s => s.value).map(s => s.value);

  /* subtypes are multi-select; the "Any" pill (value '') is the cleared state.
   * Selecting every subtype is the same as "Any", so collapse back to []. */
  const toggleSubtype = (v) => {
    if (v === '') { onSubtypes([]); return; }
    const set = new Set(subtypes.filter(Boolean));
    set.has(v) ? set.delete(v) : set.add(v);
    if (realSubs.length > 0 && realSubs.every(x => set.has(x))) { onSubtypes([]); return; }
    onSubtypes([...set]);
  };
  const [resetOpen, setResetOpen] = useState(false);
  const resetRef = useRef(null);
  useEffect(() => {
    const h = e => { if (resetRef.current && !resetRef.current.contains(e.target)) setResetOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const mode = draft.mode || 'sale';
  const detail = draft.detail || 'advanced';
  const subs = SUBTYPES[type] || [];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black text-gray-900 dark:text-white rounded-[12px]">
      {/* header */}
      <div className="px-5 py-3.5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-start shrink-0 gap-4">
        <div className="flex-1 min-w-0">
          <div className="relative inline-block">
            <select
              value={type}
              onChange={e => onType(e.target.value)}
              style={{ fontSize: 17, fontWeight: 800 }}
              className="bg-transparent border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-[10px] focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer transition-colors h-[52px] pl-4 pr-10 min-w-[300px]"
            >
              {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
              <span className="material-symbols-outlined text-sm">expand_more</span>
            </div>
          </div>

          {subs.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mt-2">
              {subs.map(st => (
                <SubtypePill
                  key={st.value || 'any'}
                  active={st.value === '' ? subtypes.filter(Boolean).length === 0 : subtypes.includes(st.value)}
                  icon={st.icon}
                  label={st.label}
                  onClick={() => toggleSubtype(st.value)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-start gap-3 flex-shrink-0">
          {type === 'commercial' && (
            <div className="flex items-center bg-gray-100 dark:bg-surface-dark rounded-lg px-3 border border-gray-200 dark:border-gray-800 h-[36px] gap-1">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">Contract:</span>
              <select
                value={draft.contract || ''}
                onChange={e => onSet('contract', e.target.value)}
                className="bg-transparent border-none text-gray-900 dark:text-white text-sm font-bold focus:ring-0 h-[34px] pl-1 pr-6 appearance-none cursor-pointer"
              >
                {CONTRACT_TYPES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          )}

          <div className="flex flex-col items-stretch gap-1.5">
            <div className="flex bg-gray-100 dark:bg-surface-dark rounded-lg p-1 border border-gray-200 dark:border-gray-800">
              <button
                onClick={() => onSet('mode', 'sale')}
                className={`flex-1 px-5 py-1.5 rounded-md text-sm font-bold transition ${
                  mode !== 'rent' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => onSet('mode', 'rent')}
                className={`flex-1 px-5 py-1.5 rounded-md text-sm font-bold transition ${
                  mode === 'rent' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Rent
              </button>
            </div>
            {type !== 'any' && (
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-0.5 bg-gray-50 dark:bg-surface-dark flex" title="Simple shows the essentials · Advanced shows every filter">
                <button
                  type="button"
                  onClick={() => onSet('detail', 'simple')}
                  className={`flex-1 px-3 py-1 text-xs font-bold rounded-md transition ${detail === 'simple' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => onSet('detail', 'advanced')}
                  className={`flex-1 px-3 py-1 text-xs font-bold rounded-md transition ${detail === 'advanced' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                  Advanced
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-surface-dark rounded-full p-2 transition"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      {/* body */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {type === 'any' && <AnyBody draft={draft} onSet={onSet} />}
        {type === 'apartment' && <ApartmentBody draft={draft} onSet={onSet} />}
        {type === 'house' && <HouseBody draft={draft} onSet={onSet} />}
        {type === 'land' && <LandBody draft={draft} onSet={onSet} subtypes={subtypes} />}
        {type === 'commercial' && <CommercialBody draft={draft} onSet={onSet} subtypes={subtypes} />}
        {type !== 'any' && detail === 'advanced' && <SmartFiltersRow draft={draft} onSet={onSet} />}
      </div>

      {/* footer */}
      <div className="shrink-0 bg-white dark:bg-black px-6 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between rounded-b-[12px]">
        <div className="relative" ref={resetRef}>
          <button
            onClick={() => setResetOpen(o => !o)}
            className="text-xs font-semibold text-gray-500 hover:text-primary transition flex items-center gap-1"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>restart_alt</span>
            Reset All Filters
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>expand_more</span>
          </button>
          {resetOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-52 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl py-1 flex flex-col">
              <button
                onClick={() => { onReset(false); setResetOpen(false); }}
                className="text-xs font-semibold text-left px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 transition"
              >
                Reset filters only
              </button>
              <button
                onClick={() => { onReset(true); setResetOpen(false); }}
                className="text-xs font-semibold text-left px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 transition"
              >
                Reset filters + features
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-gray-600 dark:text-gray-500 text-sm font-medium">
            {resultCount == null ? '—' : resultCount.toLocaleString()} properties found
          </span>
          <button
            onClick={onApply}
            className="px-8 py-3 rounded-lg text-sm font-bold bg-primary hover:bg-primary-dark text-white transition"
          >
            Show {resultCount == null ? '—' : resultCount.toLocaleString()} Results
          </button>
        </div>
      </div>
    </div>
  );
}
