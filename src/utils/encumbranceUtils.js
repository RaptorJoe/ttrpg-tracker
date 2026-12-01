/**
 * Calculates the encumbrance footprint (in slots or weight units) for a single item stack.
 *
 * Slot rules:
 * - Default is 1 slot per item when `slots` and `perSlot` are omitted.
 * - `perSlot` (e.g., 10) or fractional `slots` (e.g., 0.1) bundles multiple items into 1 slot via Math.ceil.
 * - `slots: 0` explicitly takes 0 slots.
 *
 * @param {Object} item - Inventory item object.
 * @param {'slots'|'weight'} mode - Active encumbrance mode from systemConfig.
 * @returns {number} Encumbrance consumed by this item stack.
 */
export const calculateItemEncumbrance = (item, mode = 'slots') => {
  const qty = Math.max(0, Number(item.quantity) || 0);
  if (qty === 0) return 0;

  if (mode === 'weight') {
    const unitWeight = parseFloat(item.weight ?? item.bulk) || 0;
    return qty * unitWeight;
  }

  // Mode: 'slots'
  if (item.perSlot && Number(item.perSlot) > 1) {
    return Math.ceil(qty / Number(item.perSlot));
  }

  const unitSlots =
    item.slots !== undefined && item.slots !== null
      ? parseFloat(item.slots)
      : item.bulk !== undefined && item.bulk !== null
        ? parseFloat(item.bulk)
        : 1; // Default: 1 slot per item

  if (isNaN(unitSlots) || unitSlots <= 0) return 0;

  return Math.ceil(qty * unitSlots);
};

/**
 * Sums total carried encumbrance across all active backpack items.
 * Items stored in the Vault/Bank are excluded automatically.
 *
 * @param {Array} items - Active carried inventory array.
 * @param {'slots'|'weight'} mode - Active encumbrance mode.
 * @returns {number} Total used slots or total carried weight.
 */
export const calculateTotalEncumbrance = (items = [], mode = 'slots') => {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + calculateItemEncumbrance(item, mode), 0);
};

/**
 * Calculates total carried coins and the gear slots they occupy.
 * Default Shadowdark rule: first 100 coins are free (0 slots);
 * every additional 100 coins (or fraction thereof) occupies 1 slot.
 */
export const calculateCoinEncumbrance = (wealthData = {}, currencies = [], invConfig = {}) => {
  if (!invConfig?.trackCoinEncumbrance || invConfig?.encumbranceMode === 'weight') {
    return { totalCoins: 0, freeCoins: 0, chargeableCoins: 0, slots: 0 };
  }

  const freeCoins = Math.max(0, Number(invConfig.freeCoins ?? 100));
  const coinsPerSlot = Math.max(1, Number(invConfig.coinsPerSlot ?? 100));

  let totalCoins = 0;
  if (Array.isArray(wealthData)) {
    totalCoins = wealthData.reduce((sum, entry) => sum + Math.max(0, Number(entry?.value) || 0), 0);
  } else if (wealthData && typeof wealthData === 'object') {
    const validIds = new Set(currencies.map((c) => c.id));
    Object.entries(wealthData).forEach(([key, val]) => {
      if (validIds.size === 0 || validIds.has(key)) {
        totalCoins += Math.max(0, Number(val) || 0);
      }
    });
  }

  const chargeableCoins = Math.max(0, totalCoins - freeCoins);
  const slots = chargeableCoins > 0 ? Math.ceil(chargeableCoins / coinsPerSlot) : 0;

  return {
    totalCoins,
    freeCoins,
    chargeableCoins,
    slots,
  };
};
