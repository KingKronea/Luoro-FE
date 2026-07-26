import { useEffect, useRef } from 'react';

const CLUSTER_THRESHOLD_PX = 60; // screen pixels — markers closer than this cluster together

function formatPrice(property) {
  if (property.price) return property.price;
  if (property.priceNum) {
    const n = property.priceNum;
    return n >= 1_000_000 ? `€${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `€${Math.round(n / 1000)}k` : `€${n}`;
  }
  return '—';
}

function buildPopupHTML(property, price) {
  const photo = property.photo || property.photos?.[0] || '';
  const rooms = property.rooms ?? property.bedrooms ?? '—';
  const surface = property.surface || (property.area ? `${property.area} m²` : '—');
  const address = property.address || property.city || '';
  const title = property.title || '';

  return `
    <div style="font-family:Inter,sans-serif;width:210px;margin:-12px -16px -15px;overflow:hidden;border-radius:8px">
      ${photo
        ? `<div style="height:100px;overflow:hidden"><img src="${photo}" style="width:100%;height:100%;object-fit:cover;display:block" alt=""/></div>`
        : `<div style="height:60px;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-size:28px">🏠</div>`
      }
      <div style="padding:10px 12px 12px">
        <div style="font-size:16px;font-weight:800;color:#2563EB;margin-bottom:3px">${price}</div>
        <div style="font-weight:600;font-size:12px;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${title}</div>
        <div style="font-size:10px;margin-bottom:6px;display:flex;align-items:center;gap:3px;color:#6b7280">
          <span class="material-symbols-outlined" style="font-size:11px">location_on</span> ${address}
        </div>
        <div style="display:flex;gap:8px;font-size:10px;color:#6b7280;margin-bottom:10px">
          <span style="display:flex;align-items:center;gap:2px">
            <span class="material-symbols-outlined" style="font-size:11px">bed</span> ${rooms} rooms
          </span>
          <span style="display:flex;align-items:center;gap:2px">
            <span class="material-symbols-outlined" style="font-size:11px">square_foot</span> ${surface}
          </span>
        </div>
        <a href="/property/${property.id}" style="display:block;background:#2563EB;color:white;text-align:center;padding:7px;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none">
          View Listing →
        </a>
      </div>
    </div>`;
}

export function useMapMarkers(map, properties, { onVisibleCountChange } = {}) {
  // Store marker wrappers with their coordinates for clustering
  const pinDataRef = useRef([]); // [{ id, lng, lat, wrapper, marker }]
  const clusterMarkersRef = useRef([]);
  const rebuildingRef = useRef(false);

  // ── Build / replace all individual pins when map or properties change ──
  useEffect(() => {
    if (!map || !window.maptilersdk) return;

    // Remove old pins and clusters
    pinDataRef.current.forEach(({ marker }) => marker.remove());
    clusterMarkersRef.current.forEach(m => m.remove());
    pinDataRef.current = [];
    clusterMarkersRef.current = [];

    properties.forEach(property => {
      const lng = parseFloat(property.lng ?? property.longitude);
      const lat = parseFloat(property.lat ?? property.latitude);
      if (!lng || !lat || isNaN(lng) || isNaN(lat)) return;

      const price = formatPrice(property);

      // Pill wrapper
      const wrapper = document.createElement('div');
      wrapper.className = 'mp-wrap';

      const pill = document.createElement('div');
      pill.className = 'mp-pill';
      pill.textContent = price;
      wrapper.appendChild(pill);

      // Popup
      const popup = new window.maptilersdk.Popup({
        offset: 0,
        closeButton: true,
        maxWidth: '252px',
        className: 'property-popup',
      }).setHTML(buildPopupHTML(property, price));

      popup.on('open',  () => wrapper.classList.add('popup-open'));
      popup.on('close', () => wrapper.classList.remove('popup-open'));

      const marker = new window.maptilersdk.Marker({ element: wrapper, anchor: 'bottom' })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map);

      pinDataRef.current.push({ id: property.id, lng, lat, wrapper, marker });
    });

    // Run clustering once pins are placed
    rebuildClusters();

    function rebuildClusters() {
      if (rebuildingRef.current || !map) return;
      rebuildingRef.current = true;

      // Remove old clusters
      clusterMarkersRef.current.forEach(m => m.remove());
      clusterMarkersRef.current = [];

      const bounds = map.getBounds();
      if (!bounds) { rebuildingRef.current = false; return; }

      // Restore all individual pins first
      pinDataRef.current.forEach(({ wrapper }) => { wrapper.style.display = ''; });

      // Only cluster pins currently in the viewport
      const inView = pinDataRef.current.filter(({ lng, lat }) =>
        bounds.contains([lng, lat])
      );

      // Update visible count
      onVisibleCountChange?.(inView.length);

      // Greedy pixel-distance clustering
      const processed = new Array(inView.length).fill(false);

      for (let i = 0; i < inView.length; i++) {
        if (processed[i]) continue;
        const piA = map.project([inView[i].lng, inView[i].lat]);
        if (!piA) continue;

        const group = [i];

        for (let j = i + 1; j < inView.length; j++) {
          if (processed[j]) continue;
          const piB = map.project([inView[j].lng, inView[j].lat]);
          if (!piB) continue;
          const dx = piA.x - piB.x;
          const dy = piA.y - piB.y;
          if (Math.sqrt(dx * dx + dy * dy) < CLUSTER_THRESHOLD_PX) {
            group.push(j);
          }
        }

        if (group.length > 1) {
          // Hide individual pins in this cluster
          group.forEach(idx => {
            processed[idx] = true;
            inView[idx].wrapper.style.display = 'none';
          });

          // Centroid
          let cLng = 0, cLat = 0;
          group.forEach(idx => { cLng += inView[idx].lng; cLat += inView[idx].lat; });
          cLng /= group.length;
          cLat /= group.length;

          // Cluster badge element
          const clWrap = document.createElement('div');
          clWrap.className = 'mp-wrap';

          const badge = document.createElement('div');
          badge.className = 'mp-cluster';
          badge.textContent = group.length;
          badge.title = `${group.length} properties — zoom in to see individually`;
          clWrap.appendChild(badge);

          // Click: zoom +2 toward cluster centroid
          clWrap.addEventListener('click', () => {
            map.flyTo({ center: [cLng, cLat], zoom: map.getZoom() + 2, duration: 500 });
          });

          const clMarker = new window.maptilersdk.Marker({ element: clWrap, anchor: 'center' })
            .setLngLat([cLng, cLat])
            .addTo(map);

          clusterMarkersRef.current.push(clMarker);
        }
        // singletons stay visible
      }

      rebuildingRef.current = false;
    }

    // Rebuild clusters on every camera move / zoom
    map.on('moveend', rebuildClusters);
    map.on('zoomend', rebuildClusters);

    return () => {
      map.off('moveend', rebuildClusters);
      map.off('zoomend', rebuildClusters);
    };
  }, [map, properties]);

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      pinDataRef.current.forEach(({ marker }) => marker.remove());
      clusterMarkersRef.current.forEach(m => m.remove());
      pinDataRef.current = [];
      clusterMarkersRef.current = [];
    };
  }, []);
}
