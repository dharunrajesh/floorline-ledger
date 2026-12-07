import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, ChevronDown, Layers3, MapPin, Plus, Search, X } from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './style.css';
import { Dashboard } from './Dashboard.jsx';
import { Workspace, navigation } from './Workspace.jsx';
import { Access, Finder, Inspector } from './Layers.jsx';
import { cities, definitions, marketOf } from './domain.js';
import { getDemo, getPrivateRecords, putPrivateRecord, saveDemo, supabase } from './store.js';

const pointerMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

function trackBackground({ currentTarget, clientX, clientY, pointerType }) {
  if (pointerType !== 'mouse' || !pointerMotion.matches) return;

  const bounds = currentTarget.getBoundingClientRect();
  const x = clientX - bounds.left;
  const y = clientY - bounds.top;
  currentTarget.style.setProperty('--pointer-x', x + 'px');
  currentTarget.style.setProperty('--pointer-y', y + 'px');
  currentTarget.style.setProperty('--grid-x', (x / bounds.width - .5) * 30 + 'px');
  currentTarget.style.setProperty('--grid-y', (clientY / window.innerHeight - .5) * 24 + 'px');
  currentTarget.dataset.tracking = 'true';
}

function restBackground({ currentTarget }) {
  delete currentTarget.dataset.tracking;
}

function route() {
  const page = location.hash.slice(1);
  return navigation.some(([key]) => key === page) ? page : 'overview';
}

function App() {
  const [page, setPage] = useState(route);
  const [market, setMarket] = useState('');
  const [demo, setDemo] = useState(!supabase);
  const [user, setUser] = useState(null);
  const [store, setStore] = useState({ scope: null, records: [] });
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const scope = demo ? 'demo' : user?.id ?? 'public';
  const activeScope = useRef(scope);
  activeScope.current = scope;
  const records = scope === store.scope ? store.records : [];
  const ready = !loading && scope === store.scope && !loadError;

  useEffect(() => {
    const changed = () => setPage(route());
    const shortcut = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPanel(previous => previous?.type === 'inspector' ? previous : { type: 'finder' });
      }
    };
    window.addEventListener('hashchange', changed);
    window.addEventListener('keydown', shortcut);
    const subscription = supabase?.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => {
      subscription?.data.subscription.unsubscribe();
      window.removeEventListener('hashchange', changed);
      window.removeEventListener('keydown', shortcut);
    };
  }, []);

  useEffect(() => {
    let stale = false;
    async function load() {
      setLoading(true);
      setLoadError('');
      setStore({ scope, records: [] });
      try {
        const items = demo ? getDemo() : user ? await getPrivateRecords() : [];
        if (!stale) setStore({ scope, records: items });
      } catch (error) {
        if (!stale) setLoadError(error.message);
      } finally {
        if (!stale) setLoading(false);
      }
    }
    void load();
    return () => { stale = true; };
  }, [demo, user?.id, reload]);

  const close = () => setPanel(null);
  const open = record => setPanel({ type: 'inspector', kind: record.kind, record });
  const add = kind => setPanel({ type: 'inspector', kind });
  const changeMarket = value => setMarket(value);
  const canRead = Boolean(demo || user);

  async function save(record, remove) {
    if (demo) {
      const current = getDemo();
      const next = remove ? current.filter(item => item.id !== record.id)
        : current.some(item => item.id === record.id)
          ? current.map(item => item.id === record.id ? record : item) : [record, ...current];
      saveDemo(next);
      setStore({ scope, records: next });
    } else {
      if (!user) throw new Error('Sign in to save records.');
      await putPrivateRecord(record, user, remove);
      if (activeScope.current !== scope) return;
      setStore(current => {
        if (current.scope !== scope) return current;
        const next = remove ? current.records.filter(item => item.id !== record.id)
          : current.records.some(item => item.id === record.id)
            ? current.records.map(item => item.id === record.id ? record : item) : [record, ...current.records];
        return { scope, records: next };
      });
    }
    setNotice(remove ? 'Record deleted.' : 'Saved ' + record.data.name + '.');
  }

  async function move(record, stage) {
    try {
      await save({ ...record, data: { ...record.data, stage } });
    } catch (error) {
      setNotice('Could not move the deal. ' + error.message);
    }
  }

  const marketRecords = market ? records.filter(({ data }) => marketOf(data, records) === market) : records;
  return <div className="app-shell">
    <aside className="sidebar">
      <a href="#overview" className="brand"><span className="brand-icon"><Layers3 size={22} /></span><span>Floorline<small>LEDGER</small></span></a>
      <div className="sidebar-label">WORKSPACE</div>
      <nav aria-label="Workspace">
        {navigation.map(([key, label, Icon]) => <a key={key} href={'#' + key} aria-current={page === key ? 'page' : undefined}><Icon size={19} /><span>{label}</span></a>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="account" onClick={() => setPanel({ type: 'access' })}><span className="avatar">FL</span><span><strong>{user && !demo ? 'Private workspace' : 'Floorline India'}</strong><small>{demo ? 'Fictional demo' : user ? 'Supabase connected' : 'Workspace access'}</small></span><ArrowUpRight size={15} /></button>
      </div>
    </aside>
    <div className="main-shell" onPointerMove={trackBackground} onPointerLeave={restBackground} onPointerCancel={restBackground}>
      <div className="workspace-background" aria-hidden="true" />
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>{page === 'overview' ? 'Overview' : definitions[page].title}</strong></div>
        <div className="top-actions">
          <button className="top-search" onClick={() => setPanel({ type: 'finder' })}><Search size={17} /><span>Search anything</span><kbd>Ctrl K</kbd></button>
          <label className="market-picker"><MapPin size={16} /><select aria-label="Workspace market" value={market} onChange={event => changeMarket(event.target.value)}><option value="">All markets</option>{cities.map(city => <option key={city}>{city}</option>)}</select><ChevronDown size={14} /></label>
          {canRead && ready && <button className="button primary quick-add" onClick={() => add(page === 'overview' ? 'deals' : page)}><Plus size={17} /><span>Quick add</span></button>}
        </div>
      </header>
      <main className="content">
        {notice && <div className="toast" role="status"><span>{notice}</span><button className="icon-button" onClick={() => setNotice('')} aria-label="Dismiss message"><X size={15} /></button></div>}
        {(loading || scope !== store.scope) ? <p role="status" className="panel empty">Loading workspace…</p> : loadError ? (
          <section className="panel empty"><h1>Workspace unavailable</h1><p role="alert">{loadError}</p><button className="button secondary" onClick={() => setReload(value => value + 1)}>Retry</button></section>
        ) : !canRead ? (
          <section className="panel empty"><h1>India brokerage workspace</h1><p>Sign in to open your private workspace or explore the fictional demo.</p><button className="button primary" onClick={() => setPanel({ type: 'access' })}>Workspace access</button></section>
        ) : page === 'overview' ? (
          <Dashboard records={marketRecords} allRecords={records} market={market} setMarket={changeMarket} open={open} add={add} />
        ) : <Workspace key={page} kind={page} visibleRecords={marketRecords.filter(record => record.kind === page)} allRecords={records} market={market} open={open} add={add} move={move} />}
      </main>
    </div>
    {ready && canRead && panel?.type === 'inspector' && <Inspector key={panel.record?.id || panel.kind} selected={panel} records={records} close={close} save={save} open={open} market={market} />}
    {panel?.type === 'finder' && <Finder records={records} open={open} close={close} go={kind => { location.hash = kind; close(); }} />}
    {panel?.type === 'access' && <Access user={user} demo={demo} close={close} changeMode={setDemo} notify={setNotice} />}
  </div>;
}

createRoot(document.querySelector('#root')).render(<App />);
