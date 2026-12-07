import test from 'node:test';
import assert from 'node:assert/strict';
import { capRateSensitivity, leaseTerms, marketOf, portfolio, renewalWindow, suitableProperties, validateRecord } from './src/domain.js';
import { newDemoRecords } from './src/demo.js';

test('lease economics bill CAM separately from deposit and escalation', () => {
  assert.deepEqual(leaseTerms({area:24000, rate:102, cam:14, deposit:6, escalation:5}),
    {monthly:2784000, deposit:14688000, yearTwo:2906400});
});

test('portfolio weights open deals and excludes closed opportunities', () => {
  const data = portfolio(newDemoRecords());
  assert.equal(data.available, 236000);
  assert.equal(data.pipeline, 115900000);
  assert.equal(data.weighted, 61760000);
});

test('shortlist checks available area, linked geography and rent budget', () => {
  const items = newDemoRecords();
  const deal = items.find(record => record.data.name === 'Northstar GCC expansion');
  const assignment = items.find(record => record.data.name === 'Send Northstar revised LOI');
  assert.equal(marketOf(assignment.data, items), 'Bengaluru');
  assert.deepEqual(suitableProperties(items, deal.data).map(({ data }) => data.name), ['Cobalt Business Park']);
  assert.equal(suitableProperties(items, {...deal.data, budget:0}).length, 0);
  assert.match(validateRecord('properties', { area:50, available:51 }), /cannot exceed/);
  assert.match(validateRecord('leasing', { starts:'2027-01-01', ends:'2026-12-31' }), /Expiry date/);
});


test('sensitivity retains the base case and clips vacancy to valid bounds', () => {
  const matrix = capRateSensitivity({vacancy:0, rent:1200, expenses:200, price:10000});
  assert.deepEqual(matrix.rows.map(row => row.vacancy), [0, 5]);
  assert.equal(matrix.rows[0].rates[1], 10);
  assert.ok(matrix.rows[1].rates[1] < matrix.rows[0].rates[1]);
});

test('renewal window includes active leases within 90 days and omits later leases', () => {
  const leases = newDemoRecords().filter(record => record.kind === 'leasing');
  assert.deepEqual(renewalWindow(leases, '2026-12-07').map(({data}) => data.name.split(' ')[0]), ['Northstar']);
});
