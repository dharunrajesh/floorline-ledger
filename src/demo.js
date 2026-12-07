const id = number => 'fab10000-0000-4000-8000-' + String(number).padStart(12, '0');

export function newDemoRecords() {
  return [
    [1, 'properties', { name: 'Cobalt Business Park', market: 'Bengaluru', submarket: 'Outer Ring Road', type: 'Office', grade: 'Grade A', area: 148000, available: 46000, asking: 108 }],
    [2, 'properties', { name: 'Monsoon Exchange', market: 'Mumbai', submarket: 'Bandra Kurla Complex', type: 'Office', grade: 'Grade A', area: 96000, available: 28000, asking: 285 }],
    [3, 'properties', { name: 'Deccan One', market: 'Hyderabad', submarket: 'HITEC City', type: 'Office', grade: 'Grade A', area: 112000, available: 37000, asking: 82 }],
    [4, 'properties', { name: 'Aravalli Commons', market: 'Delhi NCR', submarket: 'Golf Course Extension', type: 'Mixed-use', grade: 'Grade A', area: 73500, available: 22000, asking: 119 }],
    [5, 'properties', { name: 'Foundry Logistics Park', market: 'Pune', submarket: 'Chakan', type: 'Industrial', grade: 'Grade A', area: 124000, available: 52000, asking: 34 }],
    [6, 'properties', { name: 'Coromandel Plaza', market: 'Chennai', submarket: 'OMR', type: 'Office', grade: 'Grade A', area: 64500, available: 20000, asking: 73 }],
    [7, 'properties', { name: 'Indigo Yard', market: 'Bengaluru', submarket: 'Whitefield', type: 'Office', grade: 'Grade A', area: 88000, available: 31000, asking: 95 }],
    [10, 'contacts', { name: 'Riya Menon', company: 'Northstar Systems', market: 'Bengaluru', role: 'Tenant', email: 'riya@example.com' }],
    [11, 'contacts', { name: 'Arjun Sethi', company: 'Meridian Capital', market: 'Mumbai', role: 'Investor', email: 'arjun@example.com' }],
    [12, 'contacts', { name: 'Kavya Rao', company: 'Alder Logistics', market: 'Pune', role: 'Tenant', email: 'kavya@example.com' }],
    [13, 'contacts', { name: 'Anika Desai', company: 'Atlas Finserv', market: 'Hyderabad', role: 'Tenant', email: 'anika@example.com' }],
    [20, 'deals', { name: 'Northstar GCC expansion', market: 'Bengaluru', propertyId: id(1), contactId: id(10), area: 32000, budget: 125, value: 48000000, stage: 'Negotiation' }],
    [21, 'deals', { name: 'Meridian BKC mandate', market: 'Mumbai', propertyId: id(2), contactId: id(11), area: 18000, budget: 300, value: 32000000, stage: 'Proposal' }],
    [22, 'deals', { name: 'Atlas Finserv office search', market: 'Hyderabad', propertyId: id(3), contactId: id(13), area: 14000, budget: 90, value: 18500000, stage: 'Tour' }],
    [23, 'deals', { name: 'Alder distribution hub', market: 'Pune', contactId: id(12), area: 39000, budget: 40, value: 17400000, stage: 'Lead' }],
    [24, 'deals', { name: 'Coromandel floor 3 renewal', market: 'Chennai', propertyId: id(6), area: 16000, budget: 77, value: 8400000, stage: 'Won' }],
    [30, 'leasing', { name: 'Northstar Systems · Floor 8', propertyId: id(1), contactId: id(10), area: 24000, rate: 102, cam: 14, escalation: 5, deposit: 6, starts: '2024-03-01', ends: '2027-02-28', status: 'Renewal' }],
    [31, 'leasing', { name: 'Atlas Finserv · Floor 4', propertyId: id(3), contactId: id(13), area: 12000, rate: 79, cam: 12, escalation: 5, deposit: 6, starts: '2026-10-01', ends: '2029-09-30', status: 'Active' }],
    [32, 'leasing', { name: 'Alder · Chakan Warehouse', propertyId: id(5), contactId: id(12), area: 39000, rate: 34, cam: 4, escalation: 5, deposit: 4, starts: '2027-01-01', ends: '2030-12-31', status: 'Draft' }],
    [40, 'assignments', { name: 'Send Northstar revised LOI', dealId: id(20), contactId: id(10), assignee: 'Aditi Shah', due: '2026-12-10', priority: 'High', status: 'In progress' }],
    [41, 'assignments', { name: 'Confirm BKC site tour', dealId: id(21), contactId: id(11), assignee: 'Kabir Mehta', due: '2026-12-14', priority: 'Normal', status: 'To do' }],
    [42, 'assignments', { name: 'Review Alder shortlist', dealId: id(23), contactId: id(12), assignee: 'Aditi Shah', due: '2026-12-15', priority: 'Normal', status: 'To do' }],
    [50, 'underwriting', { name: 'Cobalt Business Park · Stabilised', propertyId: id(1), rent: 172800000, vacancy: 7, expenses: 24500000, price: 1720000000 }],
  ].map(([number, kind, data]) => ({ id: id(number), kind, data }));
}
