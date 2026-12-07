import React from 'react';
import {
  ArrowDownToLine, ArrowRight, ArrowUpRight, Building2, ChartNoAxesColumnIncreasing,
  ChevronRight, IndianRupee, Layers3, ListChecks, MapPin, Plus, ScanLine, Target,
} from 'lucide-react';
import { cities, compactCash, count, isOpen, marketOf, ofKind, portfolio, stages } from './domain.js';

const accents = ['blue', 'violet', 'aqua', 'amber'];
const motionPreference = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function trackBackground({ currentTarget, clientX, clientY, pointerType }) {
  if (pointerType !== 'mouse' || !window.matchMedia(motionPreference).matches) return;

  const bounds = currentTarget.getBoundingClientRect();
  const x = (clientX - bounds.left) / bounds.width;
  const y = (clientY - bounds.top) / bounds.height;
  currentTarget.style.setProperty('--pointer-x', (x * 100) + '%');
  currentTarget.style.setProperty('--pointer-y', (y * 100) + '%');
  currentTarget.style.setProperty('--parallax-x', ((.5 - x) * 24) + 'px');
  currentTarget.style.setProperty('--parallax-y', ((.5 - y) * 16) + 'px');
  currentTarget.dataset.tracking = 'true';
}

function resetBackground({ currentTarget }) {
  delete currentTarget.dataset.tracking;
  for (const variable of ['--pointer-x', '--pointer-y', '--parallax-x', '--parallax-y']) {
    currentTarget.style.removeProperty(variable);
  }
}

export function Dashboard({ records, allRecords, market, setMarket, open, add }) {
  const rollup = portfolio(records);
  const deals = ofKind(records, 'deals').filter(isOpen);
  const tasks = ofKind(records, 'assignments').filter(({ data }) => data.status !== 'Done')
    .sort((a, b) => a.data.due.localeCompare(b.data.due)).slice(0, 4);
  const markets = cities.map(city => ({
    city, ...portfolio(allRecords.filter(({ data }) => marketOf(data, allRecords) === city)),
  }));
  const maxSpace = Math.max(1, ...markets.map(({ inventory }) => inventory));

  return <>
    <section className="hero" aria-labelledby="hero-title" onPointerMove={trackBackground}
      onPointerLeave={resetBackground} onPointerCancel={resetBackground}>
      <div className="hero-image" aria-hidden="true" />
      <div className="hero-motion" aria-hidden="true" />
      <div className="hero-copy">
        <div className="hero-kicker"><span /> INDIA BROKERAGE DESK</div>
        <h1 id="hero-title">Portfolio<br /><em>command centre.</em></h1>
        <p>Inventory, occupier demand, and deal execution across India’s commercial markets.</p>
        <div className="hero-actions">
          <a className="button primary" href="#properties">Explore properties <ArrowRight size={17} /></a>
          <button className="button glass" onClick={() => add('deals')}><Plus size={17} /> New deal</button>
        </div>
      </div>
      <div className="hero-widgets">
        <button className="float-card market-float" aria-pressed={market === 'Mumbai'} aria-label="Filter to Mumbai market" onClick={() => setMarket(market === 'Mumbai' ? '' : 'Mumbai')}>
          <span className="float-icon"><MapPin size={17} /></span>
          <span><small>EXPLORE MARKET</small><strong>Mumbai</strong></span>
          <ArrowUpRight size={15} className="float-arrow" />
        </button>
        <a href="#deals" className="float-card deal-float">
          <span className="float-icon"><ChartNoAxesColumnIncreasing size={17} /></span>
          <span><small>WEIGHTED PIPELINE</small><strong>{compactCash(rollup.weighted)}</strong></span>
          <ArrowUpRight size={15} className="float-arrow" />
        </a>
      </div>
      <span className="photo-caption">PRABHADEVI, MUMBAI</span>
    </section>

    <div className="kpis">
      {[
        [Building2, 'Tracked properties', count(rollup.assets), market || 'All Indian markets'],
        [ScanLine, 'Available space', count(rollup.available), 'Sq ft across tracked assets'],
        [IndianRupee, 'Open pipeline', compactCash(rollup.pipeline), count(rollup.active) + ' active opportunities'],
        [Target, 'Weighted pipeline', compactCash(rollup.weighted), 'Adjusted by deal stage'],
      ].map(([Icon, label, value, detail], index) => <article key={label} className="kpi">
        <div className={'kpi-icon ' + accents[index]}><Icon size={18} /></div>
        <div><div className="kpi-label">{label}</div><strong>{value}</strong><div className="kpi-detail">{detail}</div></div>
      </article>)}
    </div>

    <div className="dashboard-grid">
      <section className="panel market-panel">
        <div className="panel-heading"><div><h2>Market footprint</h2><p>Tracked area by city</p></div>
          {market && <button className="text-button" onClick={() => setMarket('')}>Clear city</button>}
        </div>
        <div className="market-chart">
          {markets.map(({ city, inventory }) => <button key={city} className={'market-row ' + (city === market ? 'selected' : '')} aria-pressed={city === market} onClick={() => setMarket(city === market ? '' : city)}>
            <span>{city}</span><span className="chart-track"><span style={{ width: (inventory / maxSpace * 100) + '%' }} /></span><strong>{count(inventory)}</strong>
          </button>)}
        </div>
      </section>

      <section className="panel pipeline-panel">
        <div className="panel-heading"><div><h2>Deal momentum</h2><p>Open opportunities by stage</p></div>
          <a className="text-button" href="#deals">Pipeline <ArrowUpRight size={15} /></a>
        </div>
        {stages.slice(0, 4).map((stage, index) => {
          const matching = deals.filter(({ data }) => data.stage === stage);
          const value = matching.reduce((sum, { data }) => sum + Number(data.value), 0);
          return <div key={stage} className="momentum-row"><i className={'stage-dot ' + accents[index]} /><span>{stage}</span><small>{matching.length}</small><strong>{compactCash(value)}</strong></div>;
        })}
      </section>
    </div>
    <div className="dashboard-grid">
      <section className="panel">
        <div className="panel-heading"><div><h2>Next actions</h2><p>Open assignments by due date</p></div><a className="text-button" href="#assignments">Assignments <ArrowUpRight size={15} /></a></div>
        {tasks.length ? tasks.map(record => <button className="action-row" key={record.id} onClick={() => open(record)}>
          <ListChecks size={17} /><span><strong>{record.data.name}</strong><small>{record.data.assignee} · {record.data.due}</small></span><ChevronRight size={16} />
        </button>) : <p className="empty">No open assignments in this view.</p>}
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Market research</h2><p>Dated reports for Indian office markets</p></div><Layers3 size={20} /></div>
        <a className="action-row" href="https://www.jll.com/en-in/insights/market-dynamics/india-office" target="_blank" rel="noreferrer"><ArrowDownToLine size={17} /><span><strong>India Office Market Dynamics</strong><small>JLL India · Q2 2026</small></span><ArrowUpRight size={16} /></a>
        <a className="action-row" href="https://www.cbre.co.in/insights/figures/india-office-figures-q4-2025" target="_blank" rel="noreferrer"><ArrowDownToLine size={17} /><span><strong>India Office Figures</strong><small>CBRE India · Q4 2025</small></span><ArrowUpRight size={16} /></a>
      </section>
    </div>
  </>;
}
