export const stages = ['Lead', 'Tour', 'Proposal', 'Won', 'Lost'];

export function evaluate({ rent, vacancy, expenses, price }) {
  const potential = Number(rent);
  const collected = potential * (1 - Number(vacancy) / 100);
  const noi = collected - Number(expenses);
  return { collected, noi, capRate: Number(price) > 0 ? noi / Number(price) * 100 : null };
}

export function summarize(records) {
  const properties = records.filter(({ kind }) => kind === 'properties');
  const pipeline = records.filter(({ kind, data }) => kind === 'deals' && !['Won', 'Lost'].includes(data.stage));
  return {
    properties: properties.length,
    area: properties.reduce((sum, { data }) => sum + Number(data.area), 0),
    pipeline: pipeline.reduce((sum, { data }) => sum + Number(data.value), 0),
  };
}
