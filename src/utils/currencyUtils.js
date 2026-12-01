/**
 * Normalizes wealth into an { [currencyId]: number } map regardless of whether
 * save data is stored as an object dictionary or legacy array.
 */
export const normalizeWealthMap = (wealthData, currencies = []) => {
  const map = {};
  currencies.forEach((c) => {
    map[c.id] = 0;
  });

  if (Array.isArray(wealthData)) {
    wealthData.forEach((entry) => {
      const match = currencies.find(
        (c) =>
          c.id === entry.id ||
          c.symbol?.toLowerCase() === entry.symbol?.toLowerCase() ||
          c.name?.toLowerCase() === entry.label?.toLowerCase(),
      );
      if (match) {
        map[match.id] = Number(entry.value) || 0;
      }
    });
  } else if (wealthData && typeof wealthData === 'object') {
    Object.entries(wealthData).forEach(([key, val]) => {
      map[key] = Number(val) || 0;
    });
  }

  return map;
};

/**
 * Converts a wealth map (e.g., { gp: 2, sp: 5 }) into total base currency units.
 */
export const calculateTotalBaseValue = (wealthMap, currencies = []) => {
  return currencies.reduce((total, curr) => {
    const count = Number(wealthMap[curr.id]) || 0;
    const mult = Number(curr.exchange) || 1;
    return total + count * mult;
  }, 0);
};

/**
 * Converts a total number of base units into the fewest possible coins
 * from highest exchange multiplier down to the base currency.
 */
export const simplifyBaseToCoins = (totalBase, currencies = []) => {
  const sorted = [...currencies].sort((a, b) => b.exchange - a.exchange);
  let remaining = Math.max(0, Math.round(totalBase));
  const result = {};

  sorted.forEach((curr, idx) => {
    const mult = Number(curr.exchange) || 1;
    if (idx === sorted.length - 1) {
      result[curr.id] = Math.floor(remaining / mult);
    } else {
      const count = Math.floor(remaining / mult);
      result[curr.id] = count;
      remaining -= count * mult;
    }
  });

  return result;
};

/**
 * Optimizes a character's existing coin pouch into the highest denominations.
 */
export const simplifyWealth = (wealthData, currencies = []) => {
  const map = normalizeWealthMap(wealthData, currencies);
  const totalBase = calculateTotalBaseValue(map, currencies);
  return simplifyBaseToCoins(totalBase, currencies);
};

/**
 * Adds ('earn') or deducts ('lose' / purchase) currency adjustments.
 * When spending/losing, deducts matching denominations first; if a specific coin
 * is short but total wealth covers the cost, automatically makes change.
 * Returns null if the character lacks sufficient total funds.
 */
export const adjustCharacterWealth = (
  wealthData,
  adjustments = {},
  operation = 'earn',
  currencies = [],
) => {
  const currentMap = normalizeWealthMap(wealthData, currencies);

  if (operation === 'earn') {
    const nextMap = { ...currentMap };
    currencies.forEach((curr) => {
      const delta = Math.max(0, parseInt(adjustments[curr.id], 10) || 0);
      nextMap[curr.id] = (nextMap[curr.id] || 0) + delta;
    });
    return nextMap;
  }

  // Operation: 'lose' or purchase
  const currentTotalBase = calculateTotalBaseValue(currentMap, currencies);
  const costTotalBase = calculateTotalBaseValue(adjustments, currencies);

  if (costTotalBase <= 0) return currentMap;
  if (currentTotalBase < costTotalBase) return null; // Insufficient funds

  // Check if we can pay directly without breaking larger coins
  let canPayExact = true;
  const exactAttempt = { ...currentMap };

  currencies.forEach((curr) => {
    const needed = Math.max(0, parseInt(adjustments[curr.id], 10) || 0);
    if ((exactAttempt[curr.id] || 0) >= needed) {
      exactAttempt[curr.id] -= needed;
    } else {
      canPayExact = false;
    }
  });

  if (canPayExact) return exactAttempt;

  // Otherwise, deduct from total base value and re-distribute optimal change
  return simplifyBaseToCoins(currentTotalBase - costTotalBase, currencies);
};

/**
 * Parses a cost string (e.g., "15 gp", "50s", "25 cp") or raw number
 * into total base currency units using systemConfig currencies.
 */
export const parseCostToBase = (costInput, currencies = []) => {
  if (costInput === null || costInput === undefined || costInput === '') return 0;
  if (typeof costInput === 'number') return Math.max(0, Math.round(costInput));

  const str = String(costInput).trim().toLowerCase();
  if (!str) return 0;

  // Match patterns like "15 gp", "15gp", "50s", "10 gold"
  const regex = /([\d.]+)\s*([a-z]+)/g;
  let match;
  let totalBase = 0;
  let matchedAny = false;

  while ((match = regex.exec(str)) !== null) {
    const amount = parseFloat(match[1]);
    const unit = match[2];
    if (isNaN(amount)) continue;

    const currency = currencies.find(
      (c) =>
        c.id?.toLowerCase() === unit ||
        c.symbol?.toLowerCase() === unit ||
        c.name?.toLowerCase() === unit ||
        c.id?.toLowerCase().startsWith(unit),
    );

    const multiplier = currency ? Number(currency.exchange) || 1 : 1;
    totalBase += amount * multiplier;
    matchedAny = true;
  }

  if (!matchedAny) {
    const fallbackNum = parseFloat(str);
    return isNaN(fallbackNum) ? 0 : Math.max(0, Math.round(fallbackNum));
  }

  return Math.round(totalBase);
};

/**
 * Formats a total number of base currency units into a human-readable coin string
 * (e.g., 750 base cp -> "7 gp, 5 sp").
 */
export const formatBaseToCoins = (totalBase, currencies = []) => {
  if (!currencies.length) return String(totalBase);

  const sorted = [...currencies].sort((a, b) => (b.exchange || 1) - (a.exchange || 1));
  const baseCurrency = sorted.find((c) => c.isBase) || sorted[sorted.length - 1];
  const rounded = Math.max(0, Math.round(totalBase));

  if (rounded === 0) {
    return `0 ${baseCurrency.symbol || baseCurrency.id}`;
  }

  const breakdown = simplifyBaseToCoins(rounded, currencies);
  const parts = sorted
    .filter((c) => (breakdown[c.id] || 0) > 0)
    .map((c) => `${breakdown[c.id]} ${c.symbol || c.id}`);

  return parts.join(', ');
};
