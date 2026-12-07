import { newDemoRecords } from './demo.js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env;
const storageKey = 'floorline-ledger.demo.v2';

export function readBrowserRecords() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function withLegacyRecords(records) {
  try {
    const previous = JSON.parse(localStorage.getItem('floorline-ledger.demo.v1'));
    if (!Array.isArray(previous)) return records;
    const names = new Set(records.map(record => record.kind + ':' + record.data.name));
    return [...records, ...previous.filter(record => !names.has(record.kind + ':' + record.data.name))];
  } catch {
    return records;
  }
}

export function initialRecords() {
  return readBrowserRecords() ?? withLegacyRecords(newDemoRecords());
}

export function saveBrowserRecords(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
}

export async function loadPublicRecords(signal) {
  if (!url || !key || readBrowserRecords()) return null;

  const endpoint = new URL('/rest/v1/floorline_public_snapshot', url);
  endpoint.search = 'select=records&id=eq.default&limit=1';
  const response = await fetch(endpoint, { headers: { apikey: key }, signal });
  if (!response.ok) return null;

  const [snapshot] = await response.json();
  return Array.isArray(snapshot?.records) && !readBrowserRecords() ? withLegacyRecords(snapshot.records) : null;
}
