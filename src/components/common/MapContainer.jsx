import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';

const MAPTILER_KEY = 'NpX3aDT6ZEUeVVf0C448';

export default function MapContainer({ center = [26.1025, 44.4268], zoom = 11, onMapReady, className = '', children }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    if (!containerRef.current || !window.maptilersdk) return;

    const maptilersdk = window.maptilersdk;
    maptilersdk.config.apiKey = MAPTILER_KEY;

    const map = new maptilersdk.Map({
      container: containerRef.current,
      style: isDark ? maptilersdk.MapStyle.STREETS.DARK : maptilersdk.MapStyle.STREETS,
      center,
      zoom,
      attributionControl: false,
      navigationControl: false,
    });

    mapRef.current = map;
    map.on('load', () => onMapReady?.(map));

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !window.maptilersdk) return;
    const maptilersdk = window.maptilersdk;
    mapRef.current.setStyle(isDark ? maptilersdk.MapStyle.STREETS.DARK : maptilersdk.MapStyle.STREETS);
  }, [isDark]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={containerRef} className="w-full h-full" />
      {children}
    </div>
  );
}
