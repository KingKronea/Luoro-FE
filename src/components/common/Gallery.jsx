import React, { useState, useEffect, useCallback } from 'react';

// Grid layout: main photo + thumbnails. Click any photo to open full-screen overlay.
// carousel prop: swipeable single-photo mode with dot indicators (for cards/compare).
export default function Gallery({ photos = [], carousel = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [carouselIdx, setCarouselIdx] = useState(0);

  const prev = useCallback((e) => {
    e?.stopPropagation();
    setIdx(i => (i - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const next = useCallback((e) => {
    e?.stopPropagation();
    setIdx(i => (i + 1) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, prev, next]);

  if (!photos.length) return null;

  // Carousel mode (used in Compare, Agency cards)
  if (carousel) {
    return (
      <div className={`relative overflow-hidden rounded-xl ${className}`}>
        <img
          src={photos[carouselIdx]}
          alt=""
          className="w-full h-full object-cover cursor-pointer"
          onClick={() => { setIdx(carouselIdx); setOpen(true); }}
        />
        {photos.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); setCarouselIdx(i => (i - 1 + photos.length) % photos.length); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setCarouselIdx(i => (i + 1) % photos.length); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {photos.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCarouselIdx(i); }}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${i === carouselIdx ? 'bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
        {open && <Overlay photos={photos} idx={idx} setIdx={setIdx} onClose={() => setOpen(false)} prev={prev} next={next} />}
      </div>
    );
  }

  // Grid mode: main photo + up to 4 thumbnails
  const thumbs = photos.slice(1, 5);
  return (
    <div className={className}>
      <div className="grid grid-cols-4 grid-rows-2 gap-1.5 h-[420px] sm:h-[480px]">
        <div className="col-span-2 row-span-2 rounded-xl overflow-hidden cursor-pointer" onClick={() => { setIdx(0); setOpen(true); }}>
          <img src={photos[0]} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
        </div>
        {thumbs.map((src, i) => (
          <div key={i} className="relative rounded-xl overflow-hidden cursor-pointer" onClick={() => { setIdx(i + 1); setOpen(true); }}>
            <img src={src} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            {i === 3 && photos.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-lg">
                +{photos.length - 5}
              </div>
            )}
          </div>
        ))}
      </div>
      {open && <Overlay photos={photos} idx={idx} setIdx={setIdx} onClose={() => setOpen(false)} prev={prev} next={next} />}
    </div>
  );
}

function Overlay({ photos, idx, setIdx, onClose, prev, next }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col" onClick={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" onClick={e => e.stopPropagation()}>
        <span className="text-white/70 text-sm">{idx + 1} / {photos.length}</span>
        <button onClick={onClose} className="text-white/70 hover:text-white">
          <span className="material-symbols-outlined" style={{ fontSize: 24 }}>close</span>
        </button>
      </div>

      {/* Main image */}
      <div className="flex-1 flex items-center justify-center relative px-12" onClick={e => e.stopPropagation()}>
        <button onClick={prev} className="absolute left-2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center">
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <img src={photos[idx]} alt="" className="max-w-full max-h-full object-contain" />
        <button onClick={next} className="absolute right-2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center">
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      {/* Thumbnail strip */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto" onClick={e => e.stopPropagation()}>
        {photos.map((src, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === idx ? 'border-primary' : 'border-transparent'}`}
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
