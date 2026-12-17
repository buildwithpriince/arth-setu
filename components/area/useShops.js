'use client';

import { useEffect, useState } from 'react';
import { shopCounts } from './shopCounts';

// The map and the chat ask for the same shops, so they share one request.
const requests = new Map();

async function askServer(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Shops request failed: ${response.status}`);
  return response.json();
}

function loadShops(url) {
  if (!requests.has(url)) {
    requests.set(url, askServer(url).catch((error) => {
      console.warn('The shops could not be loaded.', error);
      // Forgotten, so opening the page again tries again.
      requests.delete(url);
      return null;
    }));
  }
  return requests.get(url);
}

function shopsUrl(answers) {
  if (!answers?.village || !answers.category) return null;
  const { village: { code, lat, lon }, category } = answers;
  return `/api/shops?${new URLSearchParams({ lat, lon, category, village_code: code })}`;
}

// Sends the place of the chosen village, never the place of the phone.
export function useShops(answers) {
  const url = shopsUrl(answers);
  const [result, setResult] = useState({ url: null, geoData: null });

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    loadShops(url).then((geoData) => active && setResult({ url, geoData }));
    return () => { active = false; };
  }, [url]);

  const geoData = result.url === url ? result.geoData : null;
  return { geoData, loading: result.url !== url, counts: shopCounts(geoData, answers?.category) };
}
