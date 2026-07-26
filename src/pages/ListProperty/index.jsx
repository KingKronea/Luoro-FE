import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Button from '@/components/ui/Button';
import * as api from '@/api/index.js';

const STEPS = ['Property Type', 'Location & Details', 'Description', 'Photos & Media', 'Pricing', 'Review & Submit'];

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">{label}</label>
      {children}
    </div>
  );
}

function TextInput({ placeholder, type = 'text', value, onChange, ...rest }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value ?? ''}
      onChange={onChange}
      className="w-full h-[42px] border border-gray-200 dark:border-gray-700 rounded-lg px-3 text-sm bg-white dark:bg-surface-dark dark:text-white focus:outline-none focus:border-primary"
      {...rest}
    />
  );
}

function PillSelect({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.value ?? o}
          type="button"
          onClick={() => onChange(o.value ?? o)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
            value === (o.value ?? o)
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary'
          }`}
        >{o.label ?? o}</button>
      ))}
    </div>
  );
}

const INIT = {
  propType: '', listingType: '', condition: '', parking: false, balcony: false, energyClass: '',
  county: '', city: '', address: '', rooms: '', bathrooms: '', area: '', floor: '',
  totalFloors: '', yearBuilt: '', title: '', description: '', features: '', price: '',
  deposit: '', negotiable: false,
};

export default function ListProperty() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INIT);
  const [photos, setPhotos] = useState([]);   // File[]
  const [previews, setPreviews] = useState([]); // object URLs
  const [floorPlan, setFloorPlan] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');

  const photoInputRef = useRef();
  const floorPlanInputRef = useRef();

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setVal = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const addFiles = useCallback((files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/') && f.size <= 10 * 1024 * 1024);
    const remaining = 30 - photos.length;
    const toAdd = valid.slice(0, remaining);
    setPhotos(p => [...p, ...toAdd]);
    setPreviews(p => [...p, ...toAdd.map(f => URL.createObjectURL(f))]);
  }, [photos.length]);

  const removePhoto = (i) => {
    URL.revokeObjectURL(previews[i]);
    setPhotos(p => p.filter((_, idx) => idx !== i));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handlePublish = async (asDraft = false) => {
    setPublishing(true);
    setPublishError('');
    try {
      const payload = {
        type: form.propType,
        mode: form.listingType === 'For Sale' ? 'sale' : 'rent',
        status: asDraft ? 'draft' : 'active',
        county: form.county,
        city: form.city,
        address: form.address,
        rooms: Number(form.rooms) || undefined,
        bathrooms: Number(form.bathrooms) || undefined,
        area: Number(form.area) || undefined,
        floor: Number(form.floor) || undefined,
        totalFloors: Number(form.totalFloors) || undefined,
        yearBuilt: Number(form.yearBuilt) || undefined,
        condition: form.condition,
        energyClass: form.energyClass,
        parking: form.parking,
        balcony: form.balcony,
        title: form.title,
        description: form.description,
        features: form.features,
        price: Number(form.price) || undefined,
        deposit: Number(form.deposit) || undefined,
        negotiable: form.negotiable,
      };
      const property = await api.createProperty(payload);
      if (photos.length > 0) {
        await api.uploadPropertyPhotos(property.id, photos);
      }
      navigate(`/property/${property.id}`);
    } catch (err) {
      setPublishError(err.message || 'Failed to publish. Please try again.');
      setPublishing(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">List Your Property</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Reach thousands of potential buyers and renters</p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-0 mb-8 overflow-x-auto pb-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div
                className={`flex items-center gap-2 shrink-0 cursor-pointer ${i <= step ? 'text-primary' : 'text-gray-400 dark:text-gray-600'}`}
                onClick={() => i < step && setStep(i)}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 transition ${i < step ? 'bg-primary border-primary text-white' : i === step ? 'border-primary text-primary bg-primary/5' : 'border-gray-300 dark:border-gray-700 text-gray-400'}`}>
                  {i < step ? <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span> : i + 1}
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap ${i === step ? 'text-gray-900 dark:text-white' : ''}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`h-px flex-1 mx-2 shrink-0 min-w-[12px] ${i < step ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">

          {/* Step 0: Property Type */}
          {step === 0 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-4">What type of property are you listing?</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: 'apartment',  label: 'Apartment', value: 'apartment' },
                  { icon: 'house',      label: 'House',     value: 'house' },
                  { icon: 'terrain',    label: 'Land',      value: 'land' },
                  { icon: 'storefront', label: 'Commercial',value: 'commercial' },
                ].map(({ icon, label, value }) => (
                  <button
                    key={value}
                    onClick={() => setVal('propType')(value)}
                    className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 transition text-center ${form.propType === value ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 dark:border-gray-700 hover:border-primary hover:bg-primary/5'}`}
                  >
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 36 }}>{icon}</span>
                    <span className="font-semibold text-sm">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 1: Location & Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-2">Location & Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <Field label="County"><TextInput placeholder="e.g. București" value={form.county} onChange={set('county')} /></Field>
                <Field label="City"><TextInput placeholder="City" value={form.city} onChange={set('city')} /></Field>
                <div className="col-span-2"><Field label="Address"><TextInput placeholder="Street address" value={form.address} onChange={set('address')} /></Field></div>
                <Field label="Rooms"><TextInput type="number" placeholder="e.g. 3" value={form.rooms} onChange={set('rooms')} /></Field>
                <Field label="Bathrooms"><TextInput type="number" placeholder="e.g. 1" value={form.bathrooms} onChange={set('bathrooms')} /></Field>
                <Field label="Area (m²)"><TextInput type="number" placeholder="e.g. 75" value={form.area} onChange={set('area')} /></Field>
                <Field label="Floor"><TextInput type="number" placeholder="e.g. 2" value={form.floor} onChange={set('floor')} /></Field>
                <Field label="Total Floors"><TextInput type="number" placeholder="e.g. 8" value={form.totalFloors} onChange={set('totalFloors')} /></Field>
                <Field label="Year Built"><TextInput type="number" placeholder="e.g. 2010" value={form.yearBuilt} onChange={set('yearBuilt')} /></Field>
              </div>
              <Field label="Condition">
                <div className="mt-1">
                  <PillSelect
                    options={[{ value: 'new', label: 'New build' }, { value: 'good', label: 'Good' }, { value: 'renovation', label: 'Needs renovation' }]}
                    value={form.condition} onChange={setVal('condition')}
                  />
                </div>
              </Field>
              <Field label="Energy Class">
                <div className="mt-1">
                  <PillSelect
                    options={['A+','A','B','C','D','E','F','G'].map(v => ({ value: v, label: v }))}
                    value={form.energyClass} onChange={setVal('energyClass')}
                  />
                </div>
              </Field>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.parking} onChange={set('parking')} style={{ accentColor: '#2563EB' }} />
                  Parking included
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                  <input type="checkbox" checked={form.balcony} onChange={set('balcony')} style={{ accentColor: '#2563EB' }} />
                  Has balcony / terrace
                </label>
              </div>
            </div>
          )}

          {/* Step 2: Description */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-2">Description</h2>
              <Field label="Listing Title">
                <TextInput placeholder="e.g. Bright 3-room apartment near Floreasca Park" value={form.title} onChange={set('title')} />
              </Field>
              <Field label="Description">
                <textarea
                  rows={8}
                  placeholder="Describe the property — layout, condition, neighbourhood, nearby amenities…"
                  value={form.description}
                  onChange={set('description')}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-surface-dark dark:text-white focus:outline-none focus:border-primary resize-none"
                />
              </Field>
              <Field label="Key Features (optional)">
                <TextInput placeholder="e.g. Recently renovated, panoramic view, quiet street" value={form.features} onChange={set('features')} />
              </Field>
            </div>
          )}

          {/* Step 3: Photos & Media */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-2">Photos & Media</h2>

              {/* Hidden file inputs */}
              <input
                ref={photoInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
              <input
                ref={floorPlanInputRef}
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files[0] && setFloorPlan(e.target.files[0])}
              />

              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-xl p-10 text-center transition ${dragging ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-700'}`}
              >
                <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 48 }}>add_photo_alternate</span>
                <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium">Drop photos here or click to upload</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — max 10MB each · Up to 30 photos · {photos.length}/30 added</p>
                <button
                  type="button"
                  onClick={() => photoInputRef.current.click()}
                  className="mt-4 px-5 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary transition"
                >
                  Select Photos
                </button>
              </div>

              {/* Previews */}
              {previews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {previews.map((url, i) => (
                    <div key={url} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      {i === 0 && (
                        <span className="absolute top-1 left-1 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">Cover</span>
                      )}
                      <button
                        type="button"
                        onClick={() => removePhoto(i)}
                        className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Floor plan */}
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Floor Plan (optional)</p>
                <div
                  className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-primary transition"
                  onClick={() => floorPlanInputRef.current.click()}
                >
                  <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 32 }}>architecture</span>
                  {floorPlan
                    ? <p className="text-sm text-primary font-medium mt-2">{floorPlan.name}</p>
                    : <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Upload floor plan (PDF, JPG, PNG)</p>
                  }
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Pricing */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-2">Pricing</h2>
              <Field label="Listing type">
                <div className="flex gap-3 mt-1">
                  {['For Sale', 'For Rent'].map(t => (
                    <button
                      key={t}
                      onClick={() => setVal('listingType')(t)}
                      className={`px-5 py-2 rounded-lg border-2 text-sm font-semibold transition ${form.listingType === t ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary'}`}
                    >{t}</button>
                  ))}
                </div>
              </Field>
              <Field label="Price (EUR)">
                <TextInput type="number" placeholder="e.g. 150000" value={form.price} onChange={set('price')} max={2147483647} />
              </Field>
              {form.listingType === 'For Rent' && (
                <Field label="Deposit (EUR)">
                  <TextInput type="number" placeholder="e.g. 550 (1 month)" value={form.deposit} onChange={set('deposit')} />
                </Field>
              )}
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                <input type="checkbox" checked={form.negotiable} onChange={set('negotiable')} style={{ accentColor: '#2563EB' }} /> Negotiable — open to offers
              </label>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {step === 5 && (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 56 }}>check_circle</span>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-4">Ready to publish!</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">
                {form.title || 'Your listing'} · {photos.length} photo{photos.length !== 1 ? 's' : ''}
              </p>
              {publishError && (
                <p className="text-sm text-red-500 mb-4">{publishError}</p>
              )}
              <div className="flex justify-center gap-3 flex-wrap">
                <button
                  onClick={() => handlePublish(true)}
                  disabled={publishing}
                  className="border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 px-5 py-2.5 rounded-lg text-sm font-bold hover:border-primary hover:text-primary transition flex items-center gap-2 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span> Save as Draft
                </button>
                <Button size="lg" icon="publish" loading={publishing} onClick={() => handlePublish(false)}>
                  Publish Listing
                </Button>
              </div>
            </div>
          )}

        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button variant="ghost" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>← Back</Button>
          {step < STEPS.length - 1 && <Button onClick={() => setStep(s => s + 1)}>Next →</Button>}
        </div>
      </div>
    </Layout>
  );
}
