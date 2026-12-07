import { newDemoRecords } from './demo.js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env;
export const syncConfigured = Boolean(url && key);
const storageKey = 'floorline-ledger.workspace.v3';

function readWorkspace() {
  return JSON.parse(localStorage.getItem(storageKey));
}

export function readBrowserRecords() {
  try {
    const stored = readWorkspace()?.records ?? JSON.parse(localStorage.getItem('floorline-ledger.demo.v2'));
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

function withStorageLock(action) {
  return navigator.locks ? navigator.locks.request(storageKey, action) : Promise.resolve().then(action);
}

export function hasPendingChanges() {
  try {
    return Boolean(readWorkspace()?.pending.length);
  } catch {
    return false;
  }
}

export async function saveBrowserRecord(record, remove, fallback) {
  return withStorageLock(() => {
    const previous = readWorkspace();
    const current = readBrowserRecords() ?? fallback;
    const records = remove ? current.filter(item => item.id !== record.id)
      : current.some(item => item.id === record.id)
        ? current.map(item => item.id === record.id ? record : item) : [record, ...current];
    const visitorId = previous?.visitorId ?? crypto.randomUUID();
    const pending = previous?.pending ?? [];
    if (syncConfigured) {
      pending.push({
        id: crypto.randomUUID(), visitorId, recordId: record.id,
        kind: record.kind, action: remove ? 'delete' : 'save', data: record.data,
      });
    }
    localStorage.setItem(storageKey, JSON.stringify({ records, visitorId, pending }));
    return records;
  });
}

export async function sendPendingChanges() {
  if (!syncConfigured) return;
  const endpoint = new URL('/rest/v1/rpc/submit_floorline_change', url);

  while (true) {
    const submission = readWorkspace()?.pending[0];
    if (!submission) return;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ submission }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('The server did not accept the submission.');

    await withStorageLock(() => {
      const latest = readWorkspace();
      if (!latest) return;
      const pending = latest.pending.filter(item => item.id !== submission.id);
      localStorage.setItem(storageKey, JSON.stringify({ ...latest, pending }));
    });
  }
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
