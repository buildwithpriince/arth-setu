'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';

// Shop names come from other people, so they go in as text. As HTML, a name could run code.
function popup(title, ...lines) {
  const box = document.createElement('div');
  const name = document.createElement('strong');
  name.textContent = title ?? '';
  box.append(name, ...lines.map((line) => {
    const row = document.createElement('div');
    row.textContent = line;
    return row;
  }));
  return box;
}

const kmText = ({ distance_km }) => `${distance_km.toFixed(1)} km`;
const SOURCE = 'Overture Maps & Foursquare';
// In a city every shop has another one nearby, so one "hub" would cover the whole city.
const BIGGEST_HUB_M = 2000;
// With more dots than this, big dots would hide the map.
const MANY_DOTS = 300;

export default function VillageMap({ village, geoData }) {
  const [radiusKm, setRadiusKm] = useState(10);
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  const lat = Number(village?.lat) || 22.3;
  const lon = Number(village?.lon) || 73.18;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Reset any stale Leaflet id left by React Strict Mode remounts.
    if (el._leaflet_id) {
      el._leaflet_id = null;
    }

    // One canvas for all dots. A city can have thousands, too many separate shapes for a cheap phone.
    const zoom = radiusKm === 5 ? 12 : 11;
    const map = L.map(el, { scrollWheelZoom: false, preferCanvas: true }).setView([lat, lon], zoom);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    // 10 km dashed Ochre ring
    const circle10 = L.circle([lat, lon], {
      radius: 10000,
      color: '#B45309',
      weight: 2,
      dashArray: '8 6',
      fillColor: '#B45309',
      fillOpacity: 0.04,
    }).addTo(map);

    // 5 km solid Banyan Green ring
    const circle5 = L.circle([lat, lon], {
      radius: 5000,
      color: '#14532D',
      weight: 2.5,
      fillColor: '#14532D',
      fillOpacity: 0.06,
    }).addTo(map);

    const activeCircle = radiusKm === 5 ? circle5 : circle10;
    if (map._loaded && map.getContainer()?.isConnected) {
      map.fitBounds(activeCircle.getBounds(), { padding: [20, 20] });
    }

    // DBSCAN cluster overlays
    const hubs = (geoData?.clusters || []).filter(({ radius_m }) => radius_m <= BIGGEST_HUB_M);
    for (const cluster of hubs) {
      L.circle([cluster.center_lat, cluster.center_lon], {
        radius: cluster.radius_m,
        color: '#B45309',
        weight: 1.5,
        fillColor: '#F59E0B',
        fillOpacity: 0.18,
      })
        .bindPopup(`<strong>Market hub (${cluster.count} shops)</strong>`)
        .addTo(map);
    }

    const shops = geoData?.competitors_10km || [];
    const anchors = geoData?.demand_anchors_10km || [];
    const smaller = shops.length + anchors.length > MANY_DOTS ? 2 : 0;

    // Demand anchors
    for (const anchor of anchors) {
      L.circleMarker([anchor.lat, anchor.lon], {
        radius: 5 - smaller,
        color: '#1D4ED8',
        fillColor: '#3B82F6',
        fillOpacity: 0.85,
        weight: 1.5,
      })
        .bindPopup(popup(anchor.name, anchor.kind, kmText(anchor), SOURCE))
        .addTo(map);
    }

    // Competitor markers
    for (const shop of shops) {
      L.circleMarker([shop.lat, shop.lon], {
        radius: 6 - smaller,
        color: '#14532D',
        fillColor: '#16A34A',
        fillOpacity: 0.9,
        weight: 1.5,
      })
        .bindPopup(popup(shop.name, kmText(shop), SOURCE))
        .addTo(map);
    }

    // Selected village center pin
    const subtitle = [village?.block, village?.district].filter(Boolean).join(', ');
    L.circleMarker([lat, lon], {
      radius: 8,
      color: '#FFFDF9',
      fillColor: '#DC2626',
      fillOpacity: 1,
      weight: 2.5,
    })
      .bindPopup(popup(village?.name, subtitle))
      .addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      if (el._leaflet_id) {
        el._leaflet_id = null;
      }
    };
  }, [lat, lon, radiusKm, village?.name, village?.block, village?.district, geoData]);

  return (
    <div style={{ position: 'relative', zIndex: 0, isolation: 'isolate', borderRadius: 12, overflow: 'hidden', border: '1px solid #d6d0c4', background: '#f5f2eb' }}>
      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000, display: 'flex', gap: 6 }}>
        <button
          type="button"
          onClick={() => setRadiusKm(5)}
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid #14532D',
            background: radiusKm === 5 ? '#14532D' : '#FFFDF9',
            color: radiusKm === 5 ? '#FFFDF9' : '#14532D',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          5 km
        </button>
        <button
          type="button"
          onClick={() => setRadiusKm(10)}
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid #B45309',
            background: radiusKm === 10 ? '#B45309' : '#FFFDF9',
            color: radiusKm === 10 ? '#FFFDF9' : '#B45309',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          10 km
        </button>
      </div>
      <div ref={containerRef} style={{ height: 380, width: '100%' }} />
    </div>
  );
}
