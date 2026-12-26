import fs from 'node:fs';
import path from 'node:path';

const VALID_STORES = new Set(['Lidl', 'Aldi', 'SPAR', 'Tesco', 'Penny', 'Auchan']);

const fallbackDeals = [
  { id: 'd1', store: 'Lidl', itemName: 'Friss csirkemell filé', matchKey: 'csirkemell', oldPriceFt: 2399, newPriceFt: 1799, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd2', store: 'Aldi', itemName: 'M-es méretű tojás', matchKey: 'tojás', oldPriceFt: 999, newPriceFt: 749, unit: '10 db', validUntil: 'Szerda' },
  { id: 'd3', store: 'SPAR', itemName: 'Jázmin rizs', matchKey: 'rizs', oldPriceFt: 899, newPriceFt: 649, unit: '1 kg', validUntil: 'Szerda' },
  { id: 'd4', store: 'Tesco', itemName: 'Trappista sajt', matchKey: 'sajt', oldPriceFt: 3290, newPriceFt: 2490, unit: 'kg', validUntil: 'Keddi nap' },
  { id: 'd5', store: 'Penny', itemName: 'Norvég lazacfilé', matchKey: 'lazac', oldPriceFt: 6990, newPriceFt: 5490, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd9', store: 'Auchan', itemName: 'Friss csirkemell filé', matchKey: 'csirkemell', oldPriceFt: 2299, newPriceFt: 1699, unit: 'kg', validUntil: 'Szerda' },
];

fs.mkdirSync(path.resolve('public'), { recursive: true });
fs.writeFileSync(
  path.resolve('public/deals.json'),
  JSON.stringify({ updatedAt: new Date().toISOString(), deals: fallbackDeals }, null, 2),
  'utf8'
);
console.log(`Generated public/deals.json with ${fallbackDeals.length} deals.`);
