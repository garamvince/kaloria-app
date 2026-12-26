export type StoreName = 'Lidl' | 'Aldi' | 'SPAR' | 'Tesco' | 'Penny' | 'Auchan';

export type StoreDeal = {
  id: string;
  store: StoreName;
  itemName: string;
  matchKey: string;
  oldPriceFt: number;
  newPriceFt: number;
  unit: string;
  validUntil: string;
};

// Cseréld le a saját publikus deals.json URL-edre (pl. GitHub Releases / Pages / Worker)
export const REMOTE_DEALS_URL =
  'https://example.com/kaloria-app/deals.json';

export const WEEKLY_DEALS: StoreDeal[] = [
  { id: 'd1', store: 'Lidl', itemName: 'Friss csirkemell filé', matchKey: 'csirkemell', oldPriceFt: 2399, newPriceFt: 1799, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd2', store: 'Aldi', itemName: 'M-es méretű tojás', matchKey: 'tojás', oldPriceFt: 999, newPriceFt: 749, unit: '10 db', validUntil: 'Szerda' },
  { id: 'd3', store: 'SPAR', itemName: 'Jázmin rizs', matchKey: 'rizs', oldPriceFt: 899, newPriceFt: 649, unit: '1 kg', validUntil: 'Szerda' },
  { id: 'd4', store: 'Tesco', itemName: 'Trappista sajt', matchKey: 'sajt', oldPriceFt: 3290, newPriceFt: 2490, unit: 'kg', validUntil: 'Keddi nap' },
  { id: 'd5', store: 'Penny', itemName: 'Norvég lazacfilé', matchKey: 'lazac', oldPriceFt: 6990, newPriceFt: 5490, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd6', store: 'Lidl', itemName: 'Durum tészta', matchKey: 'tészta', oldPriceFt: 649, newPriceFt: 429, unit: '500 g', validUntil: 'Szerda' },
  { id: 'd7', store: 'Aldi', itemName: 'Görög joghurt', matchKey: 'joghurt', oldPriceFt: 699, newPriceFt: 499, unit: '500 g', validUntil: 'Szerda' },
  { id: 'd8', store: 'SPAR', itemName: 'Marha darálthús', matchKey: 'marhahús', oldPriceFt: 3499, newPriceFt: 2799, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd9', store: 'Auchan', itemName: 'Friss csirkemell filé', matchKey: 'csirkemell', oldPriceFt: 2299, newPriceFt: 1699, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd10', store: 'Auchan', itemName: 'Sertéskaraj csont nélkül', matchKey: 'sertéshús', oldPriceFt: 2499, newPriceFt: 1899, unit: 'kg', validUntil: 'Szerda' },
  { id: 'd11', store: 'Auchan', itemName: 'Cheddar szeletelt sajt', matchKey: 'sajt', oldPriceFt: 1199, newPriceFt: 849, unit: '200 g', validUntil: 'Szerda' },
];

const VALID_STORES: StoreName[] = ['Lidl', 'Aldi', 'SPAR', 'Tesco', 'Penny', 'Auchan'];

function isValidDeal(item: unknown): item is StoreDeal {
  if (!item || typeof item !== 'object') return false;
  const d = item as Record<string, unknown>;
  return (
    typeof d.id === 'string' &&
    typeof d.store === 'string' &&
    VALID_STORES.includes(d.store as StoreName) &&
    typeof d.itemName === 'string' &&
    typeof d.matchKey === 'string' &&
    typeof d.oldPriceFt === 'number' &&
    typeof d.newPriceFt === 'number' &&
    typeof d.unit === 'string' &&
    typeof d.validUntil === 'string'
  );
}

export async function fetchRemoteDeals(
  url: string = REMOTE_DEALS_URL,
  timeoutMs = 7000
): Promise<{ deals: StoreDeal[]; fromRemote: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${url}?t=${Date.now()}`, { signal: controller.signal });
    if (!res.ok) {
      return { deals: WEEKLY_DEALS, fromRemote: false, error: `HTTP ${res.status}` };
    }

    const json: unknown = await res.json();
    const rawList = Array.isArray(json)
      ? json
      : json && typeof json === 'object' && Array.isArray((json as { deals?: unknown }).deals)
      ? (json as { deals: unknown[] }).deals
      : null;

    if (!rawList) {
      return { deals: WEEKLY_DEALS, fromRemote: false, error: 'Érvénytelen JSON séma' };
    }

    const validDeals = rawList.filter(isValidDeal);
    if (validDeals.length === 0) {
      return { deals: WEEKLY_DEALS, fromRemote: false, error: 'Üres akciólista' };
    }

    return { deals: validDeals, fromRemote: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Hálózati hiba';
    return { deals: WEEKLY_DEALS, fromRemote: false, error: message };
  } finally {
    clearTimeout(timer);
  }
}