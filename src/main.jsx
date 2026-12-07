import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ChevronDown, Layers3, MapPin, Plus, Search, X } from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './style.css';
import { Dashboard } from './Dashboard.jsx';
import { Workspace, navigation } from './Workspace.jsx';
import { Finder, Inspector } from './Layers.jsx';
import { cities, definitions, marketOf } from './domain.js';
import { hasPendingChanges, initialRecords, loadPublicRecords, readBrowserRecords, saveBrowserRecord, sendPendingChanges, syncConfigured } from './store.js';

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
  const [records, setRecords] = useState(initialRecords);
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState('');
  const [syncStatus, setSyncStatus] = useState('');
  const activeSync = useRef(null);
  const syncRequested = useRef(false);

  const sync = useCallback(function syncChanges() {
    if (!syncConfigured || !hasPendingChanges()) return;
    if (activeSync.current) {
      syncRequested.current = true;
      return;
    }
    setSyncStatus('sending');
    activeSync.current = sendPendingChanges()
      .then(() => setSyncStatus('sent'))
      .catch(() => setSyncStatus('pending'))
      .finally(() => {
        activeSync.current = null;
        if (syncRequested.current) {
          syncRequested.current = false;
          syncChanges();
        }
      });
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('online', sync);
    return () => window.removeEventListener('online', sync);
  }, [sync]);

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
    return () => {
      window.removeEventListener('hashchange', changed);
      window.removeEventListener('keydown', shortcut);
    };
  }, []);

  useEffect(() => {
    const request = new AbortController();
    loadPublicRecords(request.signal).then(items => {
      if (items && !request.signal.aborted && !readBrowserRecords()) setRecords(items);
    }).catch(() => {
      // The bundled examples are available when the public API is unreachable.
    });
    return () => request.abort();
  }, []);

  const close = () => setPanel(null);
  const open = record => setPanel({ type: 'inspector', kind: record.kind, record });
  const add = kind => setPanel({ type: 'inspector', kind });

  async function save(record, remove) {
    setRecords(await saveBrowserRecord(record, remove, records));
    setNotice(remove ? 'Record deleted from this browser.' : 'Saved ' + record.data.name + ' in this browser.');
    sync();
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
        <div className="workspace-badge"><span className="avatar">FL</span><span><strong>Floorline India</strong><small>{syncConfigured ? 'Public demo · submits edits' : 'Public demo · local edits'}</small></span></div>
      </div>
    </aside>
    <div className="main-shell" onPointerMove={trackBackground} onPointerLeave={restBackground} onPointerCancel={restBackground}>
      <div className="workspace-background" aria-hidden="true" />
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>{page === 'overview' ? 'Overview' : definitions[page].title}</strong></div>
        <div className="top-actions">
          <button className="top-search" onClick={() => setPanel({ type: 'finder' })}><Search size={17} /><span>Search anything</span><kbd>Ctrl K</kbd></button>
          <label className="market-picker"><MapPin size={16} /><select aria-label="Workspace market" value={market} onChange={event => setMarket(event.target.value)}><option value="">All markets</option>{cities.map(city => <option key={city}>{city}</option>)}</select><ChevronDown size={14} /></label>
          <button className="button primary quick-add" onClick={() => add(page === 'overview' ? 'deals' : page)}><Plus size={17} /><span>Quick add</span></button>
        </div>
      </header>
      <main className="content">
        {notice && <div className="toast" role="status"><span>{notice}</span><button className="icon-button" onClick={() => setNotice('')} aria-label="Dismiss message"><X size={15} /></button></div>}
        {syncStatus && <div className="sync-status">
          <span role="status" aria-label="Cloud sync">{{
            sending: 'Sending changes to the site owner…',
            sent: 'Changes sent to the site owner.',
            pending: 'Changes saved in this browser and waiting to sync.',
          }[syncStatus]}</span>
          {syncStatus === 'pending' && <button className="text-button" onClick={sync}>Retry sync</button>}
        </div>}
        {page === 'overview' ? (
          <Dashboard records={marketRecords} allRecords={records} market={market} setMarket={setMarket} open={open} add={add} />
        ) : <Workspace key={page} kind={page} visibleRecords={marketRecords.filter(record => record.kind === page)} allRecords={records} market={market} open={open} add={add} move={move} />}
      </main>
    </div>
    {panel?.type === 'inspector' && <Inspector key={panel.record?.id || panel.kind} selected={panel} records={records} close={close} save={save} open={open} market={market} />}
    {panel?.type === 'finder' && <Finder records={records} open={open} close={close} go={kind => { location.hash = kind; close(); }} />}
  </div>;
}

createRoot(document.querySelector('#root')).render(<App />);
