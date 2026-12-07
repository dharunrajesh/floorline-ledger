import { evaluate } from '../model.js';

export const cities = ['Bengaluru', 'Mumbai', 'Hyderabad', 'Delhi NCR', 'Pune', 'Chennai'];
export const types = ['Office', 'Industrial', 'Retail', 'Mixed-use'];
export const stages = ['Lead', 'Tour', 'Proposal', 'Negotiation', 'Won', 'Lost'];
export const probabilities = { Lead: .15, Tour: .3, Proposal: .55, Negotiation: .75, Won: 1, Lost: 0 };

const number = (name, label, min = 0, step = '.01', max) => ({ name, label, type: 'number', min, step, max });
const text = (name, label, type = 'text') => ({ name, label, type });
const choice = (name, label, options) => ({ name, label, options });
const link = (name, label, linked) => ({ name, label, linked, optional: true });
const market = choice('market', 'City', cities);
const name = label => text('name', label);
const area = number('area', 'Area (sq ft)', 1, '1');
const rent = (name, label) => number(name, label);
const property = link('propertyId', 'Linked property', 'properties');
const company = link('contactId', 'Linked relationship', 'contacts');
const deal = link('dealId', 'Linked opportunity', 'deals');

export const definitions = {
  properties: { title: 'Properties', singular: 'property', subtitle: 'Commercial inventory across Indian cities and micro-markets.', fields: [
    name('Property name'), market, text('submarket', 'Micro-market'), choice('type', 'Asset class', types), area,
    number('available', 'Available space (sq ft)', 0, '1'), rent('asking', 'Asking rent (₹ / sq ft / month)'),
    choice('grade', 'Building grade', ['Grade A', 'Grade B', 'Grade C']),
  ] },
  leasing: { title: 'Leasing', singular: 'lease', subtitle: 'Track rent, CAM, escalation, deposits, and renewal dates.', fields: [
    name('Tenant or lease name'), property, company, area, rent('rate', 'Base rent (₹ / sq ft / month)'),
    rent('cam', 'CAM (₹ / sq ft / month)'), number('escalation', 'Annual rent escalation (%)', 0, '.01', 100),
    number('deposit', 'Security deposit (months)', 0, '1'), text('starts', 'Start date', 'date'), text('ends', 'Expiry date', 'date'),
    choice('status', 'Lease status', ['Draft', 'Active', 'Renewal', 'Expired']),
  ] },
  deals: { title: 'Deal pipeline', singular: 'deal', subtitle: 'Qualify requirements, shortlist space, and track negotiations.', fields: [
    name('Opportunity name'), market, property, company, { ...text('contact', 'Counterparty'), optional: true }, area,
    number('budget', 'Rent budget (₹ / sq ft / month)'), number('value', 'Opportunity value (₹)'), choice('stage', 'Stage', stages),
  ] },
  contacts: { title: 'Relationships', singular: 'relationship', subtitle: 'Manage occupiers, landlords, brokers, and investors.', fields: [
    name('Contact name'), text('company', 'Organisation'), market, choice('role', 'Relationship type', ['Tenant', 'Owner', 'Broker', 'Investor', 'Other']),
    text('email', 'Work email', 'email'), { ...text('phone', 'Phone', 'tel'), optional: true },
  ] },
  assignments: { title: 'Assignments', singular: 'assignment', subtitle: 'Own the next action for every mandate and opportunity.', fields: [
    name('Assignment name'), deal, company, text('assignee', 'Assigned to'), text('due', 'Due date', 'date'),
    choice('priority', 'Priority', ['Normal', 'High', 'Urgent']), choice('status', 'Status', ['To do', 'In progress', 'Done']),
  ] },
  underwriting: { title: 'Underwriting', singular: 'scenario', subtitle: 'Model stabilised income and valuation with live scenario outputs.', fields: [
    name('Scenario name'), property, rent('rent', 'Annual potential rent (₹)'), number('vacancy', 'Vacancy (%)', 0, '.01', 100),
    rent('expenses', 'Annual operating expenses (₹)'), number('price', 'Purchase price (₹)', 1),
  ] },
};

export const count = value => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
export const cash = value => '₹' + count(value);
export function compactCash(value) {
  const size = Math.abs(value);
  if (size < 100000) return cash(value);
  const unit = size >= 10000000 ? 10000000 : 100000;
  return '₹' + (value / unit).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + (unit === 10000000 ? ' Cr' : ' L');
}

export const isOpen = ({ data }) => !['Won', 'Lost'].includes(data.stage);
export const ofKind = (records, kind) => records.filter(record => record.kind === kind);
export const linkedRecord = (records, id) => records.find(record => record.id === id);
export const displayName = (records, id) => linkedRecord(records, id)?.data.name;
export const marketOf = (data, records) => data.market
  || linkedRecord(records, data.propertyId)?.data.market
  || linkedRecord(records, data.dealId)?.data.market
  || linkedRecord(records, data.contactId)?.data.market;

export function leaseTerms({ area, rate, cam, escalation, deposit }) {
  const base = Number(area) * Number(rate);
  const maintenance = Number(area) * Number(cam);
  return { monthly: base + maintenance, deposit: base * Number(deposit), yearTwo: base * (1 + Number(escalation) / 100) + maintenance };
}

export function portfolio(records) {
  const assets = ofKind(records, 'properties');
  const deals = ofKind(records, 'deals').filter(isOpen);
  const inventory = assets.reduce((total, { data }) => total + Number(data.area), 0);
  const available = assets.reduce((total, { data }) => total + Number(data.available || 0), 0);
  return {
    assets: assets.length, inventory, available, active: deals.length,
    pipeline: deals.reduce((total, { data }) => total + Number(data.value), 0),
    weighted: deals.reduce((total, { data }) => total + Number(data.value) * (probabilities[data.stage] ?? 0), 0),
  };
}

export function suitableProperties(records, requirement) {
  const { area, budget } = requirement;
  if (!(area > 0 && budget > 0)) return [];
  return ofKind(records, 'properties').filter(({ data }) =>
    data.market === marketOf(requirement, records) && data.available >= area && data.asking > 0 && data.asking <= budget
  ).sort((a, b) => a.data.asking - b.data.asking || b.data.available - a.data.available);
}

export function validateRecord(kind, data) {
  if (kind === 'properties' && data.available > data.area) return 'Available space cannot exceed total property area.';
  if (kind === 'leasing' && data.ends < data.starts) return 'Expiry date must be on or after the lease start date.';
  return '';
}

export function insightMetrics(kind, data) {
  if (kind === 'leasing') {
    const result = leaseTerms(data);
    return [['Monthly rent + CAM', cash(result.monthly)], ['Security deposit', cash(result.deposit)], ['Year 2 monthly rent + CAM', cash(result.yearTwo)]];
  }
  if (kind === 'underwriting') {
    const result = evaluate(data);
    return [['Collected rent', cash(result.collected)], ['Annual NOI', cash(result.noi)], ['Cap rate', result.capRate === null ? '—' : result.capRate.toFixed(2) + '%']];
  }
  return [];
}

export function capRateSensitivity(data) {
  const vacancyCases = [...new Set([-5, 0, 5].map(delta => Math.min(100, Math.max(0, Number(data.vacancy) + delta))))];
  const priceCases = [.9, 1, 1.1].map(multiplier => Number(data.price) * multiplier);
  return {
    priceCases,
    rows: vacancyCases.map(vacancy => ({
      vacancy,
      rates: priceCases.map(price => evaluate({ ...data, vacancy, price }).capRate),
    })),
  };
}

export function renewalWindow(records, today) {
  const end = new Date(today + 'T00:00:00Z');
  end.setUTCDate(end.getUTCDate() + 90);
  const cutoff = end.toISOString().slice(0, 10);
  return records.filter(({ data }) =>
    ['Active', 'Renewal'].includes(data.status) && data.ends >= today && data.ends <= cutoff
  ).sort((a, b) => a.data.ends.localeCompare(b.data.ends));
}
