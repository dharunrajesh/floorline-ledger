export function evaluate({ rent, vacancy, expenses, price }) {
  const potential = Number(rent);
  const collected = potential * (1 - Number(vacancy) / 100);
  const noi = collected - Number(expenses);
  return { collected, noi, capRate: Number(price) > 0 ? noi * 100 / Number(price) : null };
}
