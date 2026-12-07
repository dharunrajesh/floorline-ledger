import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, LogIn, Search, X } from 'lucide-react';
import { capRateSensitivity, definitions, insightMetrics, linkedRecord, ofKind, suitableProperties, validateRecord, cash, compactCash, count } from './domain.js';
import { navigation, secondary } from './Workspace.jsx';
import { supabase } from './store.js';

export function Layer({ children, onClose, sheet = false, title }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={sheet ? 'sheet' : 'modal'} aria-label={title}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    } }}>
    <div className="layer-top"><span>{title}</span><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
    {children}
  </dialog>;
}

export function Finder({ records, open, close, go }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = term ? records.filter(record =>
    [record.data.name, secondary(record, records), definitions[record.kind]?.title].join(' ').toLowerCase().includes(term)
  ).slice(0, 8) : [];
  return <Layer title="Search workspace" onClose={close}>
    <div className="layer-content">
      <label className="search-box"><Search size={18} /><input autoFocus aria-label="Search workspace" placeholder="Find a property, deal, or relationship…" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className="finder-results">
        {term ? matches.map(record => <button className="action-row" key={record.id} onClick={() => open(record)}><span><strong>{record.data.name}</strong><small>{definitions[record.kind].title}</small></span><ChevronRight size={16} /></button>)
          : navigation.map(([kind, label, Icon]) => <button className="action-row" key={kind} onClick={() => go(kind)}><Icon size={17} /><span>{label}</span><ChevronRight size={16} /></button>)}
        {term && !matches.length && <p className="empty">No matching records.</p>}
      </div>
    </div>
  </Layer>;
}

function Input({ field, data, records, update }) {
  const { name, label, type, min, max, step, linked, options, optional } = field;
  const value = data[name] ?? '';
  return <label className="form-field">{label}
    {linked || options ? <select aria-label={label} name={name} value={value} required={!optional} onChange={event => update(name, event.target.value)}>
      <option value="">{optional ? 'None' : 'Select…'}</option>
      {options?.map(option => <option key={option}>{option}</option>)}
      {linked && ofKind(records, linked).map(record => <option key={record.id} value={record.id}>{record.data.name}</option>)}
      {linked && value && !linkedRecord(records, value) && <option value={value}>Unavailable linked record</option>}
    </select> : <input aria-label={label} name={name} type={type} min={min} max={max} step={step} maxLength={180} required={!optional} value={value} onChange={event => update(name, type === 'number' && event.target.value !== '' ? event.target.valueAsNumber : event.target.value)} />}
  </label>;
}

function Sensitivity({ data }) {
  const { priceCases, rows } = capRateSensitivity(data);
  return <section className="insight"><h3>Cap rate sensitivity</h3>
    <p>Compare the base case with a 10% change in price and a 5-point change in vacancy.</p>
    <div className="sensitivity-table"><table>
      <thead><tr><th scope="col">Vacancy</th>{priceCases.map(price => <th scope="col" key={price}>{compactCash(price)}</th>)}</tr></thead>
      <tbody>{rows.map(({ vacancy, rates }) => <tr key={vacancy}><th scope="row">{vacancy}%</th>{rates.map((rate, index) => <td key={priceCases[index]} className={vacancy === data.vacancy && index === 1 ? 'base-case' : ''}>{rate?.toFixed(2) ?? '—'}%</td>)}</tr>)}</tbody>
    </table></div>
  </section>;
}

export function Inspector({ selected, records, close, save, open, market }) {
  const { kind, record } = selected;
  const definition = definitions[kind];
  const [data, setData] = useState(() => record?.data ?? {
    name: '', market: market || '', stage: 'Lead',
    ...(kind === 'leasing' ? { status: 'Draft' } : {}),
    ...(kind === 'assignments' ? { status: 'To do', priority: 'Normal' } : {}),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const update = (field, value) => setData(previous => ({ ...previous, [field]: value }));
  const inputs = definition.fields;
  const ready = inputs.filter(field => field.type === 'number').every(field => Number.isFinite(data[field.name]));
  const metrics = ready ? insightMetrics(kind, data) : [];
  const matches = kind === 'deals' ? suitableProperties(records, data) : [];
  const linked = record ? records.filter(item =>
    ['propertyId', 'contactId', 'dealId'].some(key => item.data[key] === record.id)
  ) : [];

  async function submit(event, remove = false) {
    event.preventDefault();
    if (busy) return;
    setError('');
    const cleaned = Object.fromEntries(inputs.map(field => {
      const value = data[field.name];
      return [field.name, typeof value === 'string' ? value.trim() : value ?? ''];
    }));
    if (!remove) {
      const missing = inputs.find(field => !field.optional && cleaned[field.name] === '');
      const invalid = missing ? missing.label + ' is required.' : validateRecord(kind, cleaned);
      if (invalid) { setError(invalid); return; }
    }
    if (remove && linked.length) {
      setError('Remove the links from related records before deleting this record.');
      return;
    }
    setBusy(true);
    try {
      await save({ id: record?.id ?? crypto.randomUUID(), kind, data: cleaned }, remove);
      close();
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return <Layer title={record ? definition.title : 'New ' + definition.singular} sheet onClose={() => { if (!busy) close(); }}>
    <form onSubmit={submit}>
      <div className="layer-content">
        <div className="inspector-heading"><h2>{record?.data.name || 'Add ' + definition.singular}</h2>{record && <p>{secondary(record, records)}</p>}</div>
        <div className="form-grid">{inputs.map(field => <Input key={field.name} field={field} data={data} records={records} update={update} />)}</div>
        {metrics.length > 0 && <section className="insight" aria-live="polite"><h3>{kind === 'leasing' ? 'Lease economics' : 'Scenario output'}</h3><dl>{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>}
        {kind === 'underwriting' && ready && data.price > 0 && data.vacancy >= 0 && data.vacancy <= 100 && <Sensitivity data={data} />}
        {kind === 'deals' && <section className="insight"><h3>Property shortlist</h3><p>Same city, sufficient available area, within the monthly rent budget.</p>
          {matches.length ? matches.map(item => <div className="shortlist-row" key={item.id}><span><strong>{item.data.name}</strong><small>{count(item.data.available)} sq ft · {cash(item.data.asking)}/sf/mo</small></span><button type="button" className="button secondary" onClick={() => update('propertyId', item.id)}>{data.propertyId === item.id ? 'Linked' : 'Link'}</button></div>) : <p className="empty">No properties match this requirement.</p>}
        </section>}
        {linked.length > 0 && <section className="insight"><h3>Related records</h3>{linked.map(item => <button className="action-row" type="button" key={item.id} onClick={() => open(item)}><span><strong>{item.data.name}</strong><small>{definitions[item.kind].title}</small></span><ArrowUpRight size={15} /></button>)}</section>}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <div className="layer-footer">
        {record && <button type="button" disabled={busy} className="danger" onClick={event => confirmDelete ? void submit(event, true) : setConfirmDelete(true)}>{confirmDelete ? 'Confirm deletion' : 'Delete'}</button>}
        <button type="button" disabled={busy} className="button secondary" onClick={close}>Cancel</button>
        <button className="button primary" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save ' + definition.singular}</button>
      </div>
    </form>
  </Layer>;
}

export function Access({ user, demo, close, changeMode, notify }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function authenticate(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const fields = new FormData(event.currentTarget);
    const credentials = { email: fields.get('email'), password: fields.get('password') };
    try {
      const response = event.nativeEvent.submitter?.value === 'signup'
        ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
      if (response.error) throw response.error;
      if (response.data.session) changeMode(false);
      else notify('Check your email to confirm your account, then sign in.');
      close();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <Layer title="Workspace access" onClose={close}>
    <div className="layer-content">
      <h2>{demo ? 'Demo workspace' : 'Private workspace'}</h2>
      <p>{demo ? 'Fictional records and edits are stored in this browser.' : user?.email || 'Sign in to view and edit your private records.'}</p>
      {!supabase && <p className="empty">Supabase is awaiting local connection settings.</p>}
      {supabase && !user && <form className="access-form" onSubmit={authenticate}>
        <label className="form-field">Email<input name="email" required type="email" autoComplete="email" /></label>
        <label className="form-field">Password<input name="password" required type="password" autoComplete="current-password" minLength={8} /></label>
        <div className="access-actions"><button className="button secondary" disabled={busy} value="signup">Create account</button><button className="button primary" disabled={busy} value="signin"><LogIn size={16} /> Sign in</button></div>
      </form>}
      {supabase && user && <div className="access-actions"><button className="button secondary" onClick={() => { changeMode(!demo); close(); }}>{demo ? 'Open private workspace' : 'Open demo'}</button>
        <button className="button secondary" onClick={async () => {
          const { error: failure } = await supabase.auth.signOut();
          if (failure) setError(failure.message); else close();
        }}>Sign out</button></div>}
      {supabase && !user && !demo && <button className="button secondary" onClick={() => { changeMode(true); close(); }}>Open demo</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  </Layer>;
}
