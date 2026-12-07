import { createClient } from '@supabase/supabase-js';
import { newDemoRecords } from './demo.js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env;
export const supabase = url && key ? createClient(url, key) : null;
const storageKey = 'floorline-ledger.demo.v2';

export function getDemo() {
  const stored = localStorage.getItem(storageKey);
  if (stored) return JSON.parse(stored);

  const old = JSON.parse(localStorage.getItem('floorline-ledger.demo.v1') || '[]');
  const demo = newDemoRecords();
  const names = new Set(demo.map(record => record.kind + ':' + record.data.name));
  const records = [...demo, ...old.filter(record => !names.has(record.kind + ':' + record.data.name))];
  saveDemo(records);
  return records;
}

export function saveDemo(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
}

export async function getPrivateRecords() {
  const { data, error } = await supabase.from('floorline_records').select('id,kind,data').order('updated_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function putPrivateRecord(record, user, remove) {
  const table = supabase.from('floorline_records');
  const response = remove
    ? await table.delete().eq('id', record.id).select('id').single()
    : await table.upsert({ ...record, owner: user.id, updated_at: new Date().toISOString() }).select('id').single();
  if (response.error) throw response.error;
}
