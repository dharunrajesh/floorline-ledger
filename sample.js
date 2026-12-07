export function sampleRecords() {
  return [
    ['properties', { name:'Junction Works', market:'Pune', type:'Industrial', area:44000 }],
    ['properties', { name:'Cedar Exchange', market:'Bengaluru', type:'Office', area:28500 }],
    ['properties', { name:'Harbor Arcade', market:'Chennai', type:'Retail', area:12200 }],
    ['deals', { name:'Junction Works expansion', contact:'Kavya at Alder Logistics', stage:'Proposal', value:4200000 }],
    ['deals', { name:'Cedar Exchange suite 420', contact:'Rohan at Northstar Studio', stage:'Tour', value:2600000 }],
    ['deals', { name:'Harbor Arcade anchor space', contact:'Meera at Finch Retail', stage:'Lead', value:3100000 }],
    ['contacts', { name:'Kavya Rao', company:'Alder Logistics', email:'kavya@example.com', role:'Tenant' }],
    ['contacts', { name:'Rohan Shah', company:'Northstar Studio', email:'rohan@example.com', role:'Tenant' }],
  ].map(([kind,data]) => ({ id:crypto.randomUUID(),kind,data }));
}
