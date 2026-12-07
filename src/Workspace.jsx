import React, { useState } from 'react';
import {
  ArrowDownToLine, ArrowUpRight, Building2, Calculator, ChevronRight, ClipboardList,
  FileKey2, LayoutDashboard, ListFilter, MapPin, Plus, Search, Target, UsersRound,
} from 'lucide-react';
import { cash, compactCash, count, definitions, displayName, insightMetrics, renewalWindow, stages } from './domain.js';

export const navigation = [
  ['overview', 'Overview', LayoutDashboard],
  ['properties', 'Properties', Building2],
  ['leasing', 'Leasing', FileKey2],
  ['deals', 'Deal pipeline', Target],
  ['contacts', 'Relationships', UsersRound],
  ['assignments', 'Assignments', ClipboardList],
  ['underwriting', 'Underwriting', Calculator],
];

const filters = {
  properties: ['type', 'Asset class'], deals: ['stage', 'Stage'], contacts: ['role', 'Relationship type'],
  leasing: ['status', 'Lease status'], assignments: ['status', 'Status'],
};

const headers = {
  properties: ['Property', 'Asset class', 'Available area', 'Asking rent'],
  leasing: ['Lease', 'Status', 'Expiry', 'Monthly incl. CAM'],
  contacts: ['Relationship', 'Type', 'Organisation', 'Email'],
  assignments: ['Assignment', 'Status', 'Due date', 'Priority'],
  underwriting: ['Scenario', 'Property', 'Annual NOI', 'Cap rate'],
  deals: ['Opportunity', 'Stage', 'Required area', 'Deal value'],
};

const dash = '—';
const sqft = value => value === undefined || value === '' ? dash : count(value) + ' sq ft';

export function secondary(record, records) {
  const { data, kind } = record;
  if (kind === 'properties') return [data.submarket, data.market].filter(Boolean).join(' · ');
  if (kind === 'deals') return [displayName(records, data.contactId) || data.contact, data.market].filter(Boolean).join(' · ');
  if (kind === 'leasing') return displayName(records, data.propertyId);
  if (kind === 'contacts') return data.market;
  return data.assignee || displayName(records, data.propertyId);
}

function cells({ data, kind }, records) {
  switch (kind) {
    case 'properties': return [data.type, sqft(data.available), data.asking === undefined ? dash : cash(data.asking) + '/sf/mo'];
    case 'deals': return [data.stage, sqft(data.area), cash(data.value)];
    case 'leasing': return [data.status, data.ends, insightMetrics(kind, data)[0][1]];
    case 'contacts': return [data.role, data.company, data.email];
    case 'assignments': return [data.status, data.due, data.priority];
    default: {
      const metrics = insightMetrics(kind, data);
      return [displayName(records, data.propertyId) || dash, metrics[1][1], metrics[2][1]];
    }
  }
}

function exportRows(kind, items, records) {
  const csvCell = value => {
    const text = String(value ?? '');
    const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [
    headers[kind],
    ...items.map(record => [record.data.name, ...cells(record, records)]),
  ].map(row => row.map(csvCell).join(','));
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' }));
  const anchor = Object.assign(document.createElement('a'), { href: url, download: 'floorline-' + kind + '.csv' });
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function Board({ items, records, open, move }) {
  const [hovered, setHovered] = useState('');
  const [moving, setMoving] = useState('');
  return <div className="board" aria-label="Deal stages">
    {stages.map((stage, index) => {
      const matching = items.filter(record => record.data.stage === stage);
      const total = matching.reduce((sum, { data }) => sum + Number(data.value), 0);
      return <section key={stage} className={'lane ' + (hovered === stage ? 'drop-target' : '')}
        onDragOver={event => {
          if (moving) { event.preventDefault(); setHovered(stage); }
        }}
        onDrop={event => {
          event.preventDefault();
          const record = items.find(item => item.id === moving);
          if (record && record.data.stage !== stage) void move(record, stage);
          setHovered('');
          setMoving('');
        }}>
        <div className="lane-heading"><i className={'stage-dot ' + ['blue', 'violet', 'aqua', 'amber', 'aqua', 'blue'][index]} /><h2>{stage}</h2><span>{matching.length}</span></div>
        <div className="lane-total">{compactCash(total)}</div>
        {matching.map(record => <article key={record.id} className="deal-card" draggable onDragStart={event => {
          event.dataTransfer.setData('text/plain', record.id);
          event.dataTransfer.effectAllowed = 'move';
          setMoving(record.id);
        }} onDragEnd={() => { setMoving(''); setHovered(''); }}>
          <button className="deal-link" onClick={() => open(record)}><strong>{record.data.name}</strong><ArrowUpRight size={14} /></button>
          <div className="deal-meta">{secondary(record, records)}</div>
          <div className="deal-value">{compactCash(record.data.value)}</div>
          <select aria-label={'Stage for ' + record.data.name} value={record.data.stage} onChange={event => void move(record, event.target.value)}>
            {stages.map(option => <option key={option}>{option}</option>)}
          </select>
        </article>)}
        {!matching.length && <div className="empty-lane">No deals</div>}
      </section>;
    })}
  </div>;
}

export function Workspace({ kind, visibleRecords, allRecords, market, open, add, move }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [layout, setLayout] = useState(kind === 'deals' ? 'board' : 'list');
  const definition = definitions[kind];
  const [filterField, filterLabel] = filters[kind] || [];
  const options = definition.fields.find(field => field.name === filterField)?.options || [];
  const items = visibleRecords.filter(record => {
    const data = record.data;
    const search = [...Object.values(data), secondary(record, allRecords)].join(' ').toLowerCase();
    return (!filter || data[filterField] === filter) && search.includes(query.trim().toLowerCase());
  }).sort((a, b) => kind === 'assignments' ? a.data.due.localeCompare(b.data.due) : 0);
  const Icon = navigation.find(([route]) => route === kind)[2];
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const renewals = kind === 'leasing' ? renewalWindow(visibleRecords, today) : [];

  return <>
    <section className="page-heading">
      <div><span className="eyebrow"><Icon size={15} /> BROKERAGE WORKSPACE</span><h1>{definition.title}</h1><p>{definition.subtitle}</p></div>
      <button className="button primary" onClick={() => add(kind)}><Plus size={17} /> Add {definition.singular}</button>
    </section>
    {kind === 'leasing' && <section className="panel renewal-panel">
      <div className="panel-heading"><div><h2>Renewal watch</h2><p>Active leases expiring in the next 90 days · IST</p></div><span className="pill">{renewals.length}</span></div>
      {renewals.map(record => <button className="action-row" key={record.id} onClick={() => open(record)}><FileKey2 size={17} /><span><strong>{record.data.name}</strong><small>{record.data.ends} · {secondary(record, allRecords)}</small></span><ChevronRight size={16} /></button>)}
      {!renewals.length && <p className="empty">No upcoming expiries in this market view.</p>}
    </section>}
    <div className="toolbar">
      <label className="search-box"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} aria-label={'Search ' + definition.title.toLowerCase()} placeholder={'Search ' + definition.title.toLowerCase()} /></label>
      {filterField && <label className="filter-box"><ListFilter size={16} /><select aria-label={filterLabel} value={filter} onChange={event => setFilter(event.target.value)}><option value="">Any {filterLabel.toLowerCase()}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>}
      <span className="toolbar-count">{items.length} {items.length === 1 ? 'record' : 'records'}{market ? ' · ' + market : ''}</span>
      {kind === 'deals' && <div className="segmented" aria-label="Deal layout">{['board', 'list'].map(option => <button key={option} aria-pressed={layout === option} onClick={() => setLayout(option)}>{option}</button>)}</div>}
      <button className="button secondary" disabled={!items.length} onClick={() => exportRows(kind, items, allRecords)}><ArrowDownToLine size={16} /> CSV</button>
    </div>

    {layout === 'board' ? <Board items={items} records={allRecords} open={open} move={move} /> : items.length ? (
      <div className="panel table-wrap"><table>
        <thead><tr>{headers[kind].map(label => <th key={label} scope="col">{label}</th>)}<th scope="col"><span className="sr-only">Details</span></th></tr></thead>
        <tbody>{items.map(record => <tr key={record.id}>
          <th scope="row"><button className="record-link" onClick={() => open(record)}><span className="row-icon"><Icon size={17} /></span><span><strong>{record.data.name}</strong><small>{secondary(record, allRecords) || dash}</small></span></button></th>
          {cells(record, allRecords).map((value, index) => <td key={index}>{index === 0 ? <span className="pill">{value}</span> : value}</td>)}
          <td><button className="icon-button" aria-label={'Open ' + record.data.name} onClick={() => open(record)}><ChevronRight size={17} /></button></td>
        </tr>)}</tbody>
      </table></div>
    ) : <div className="panel empty-state"><Icon size={23} /><h2>No matching records</h2><p>Change your filters or use the add button.</p></div>}
  </>;
}
