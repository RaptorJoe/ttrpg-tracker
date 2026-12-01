/**
 * System-agnostic TTRPG dice roller & formula evaluator.
 * Supports multi-term formulas (e.g., "1d20+2", "2d6+1d4-1", "4d6kh3"),
 * Advantage / Disadvantage overrides, and detailed die breakdowns.
 */

/**
 * Rolls a single die with `sides` faces (1..sides).
 *
 * @param {number} sides - Number of sides on the die.
 * @returns {number} Integer result between 1 and sides.
 */
export const rollDie = (sides) => {
  const safeSides = Math.max(1, Math.floor(Number(sides) || 1));
  return Math.floor(Math.random() * safeSides) + 1;
};

/**
 * Rolls `count` dice of `sides` faces and returns both individual rolls and total.
 *
 * @param {number} count - Number of dice to roll.
 * @param {number} sides - Sides per die.
 * @returns {{ rolls: number[], total: number }}
 */
export const rollDice = (count, sides) => {
  const safeCount = Math.max(0, Math.floor(Number(count) || 0));
  const rolls = [];
  let total = 0;

  for (let i = 0; i < safeCount; i += 1) {
    const val = rollDie(sides);
    rolls.push(val);
    total += val;
  }

  return { rolls, total };
};

/**
 * Evaluates a dice formula string (e.g., "1d20+3", "2d6+1d4-2", "4d6kh3").
 *
 * @param {string|number} formula - Dice notation or numeric modifier.
 * @param {Object} [options={}]
 * @param {'normal'|'advantage'|'disadvantage'} [options.rollMode='normal'] - Applies 2d20kh1 / 2d20kl1 to the primary d20 term.
 * @returns {{
 *   formula: string,
 *   effectiveFormula: string,
 *   total: number,
 *   terms: Array<{
 *     raw: string,
 *     type: 'dice'|'flat',
 *     sign: number,
 *     count?: number,
 *     sides?: number,
 *     rolls?: number[],
 *     kept?: number[],
 *     dropped?: number[],
 *     subtotal: number
 *   }>,
 *   isCritSuccess: boolean,
 *   isCritFailure: boolean
 * }}
 */
export const rollFormula = (formula, options = {}) => {
  const { rollMode = 'normal' } = options;

  let normalized = String(formula ?? '1d20').trim();
  // Bare signed modifier (e.g. "+3" or "-1") implies a d20 check
  if (/^[+-]\d+$/.test(normalized)) {
    normalized = `1d20${normalized}`;
  } else if (/^\d+$/.test(normalized)) {
    // Plain integer (e.g. "15") rolls flat
    const flatVal = Number(normalized);
    return {
      formula: normalized,
      effectiveFormula: normalized,
      total: flatVal,
      terms: [{ raw: normalized, type: 'flat', sign: 1, subtotal: flatVal }],
      isCritSuccess: false,
      isCritFailure: false,
    };
  }

  // Apply Advantage / Disadvantage to the first 1d20 term if not already using kh/kl
  let effectiveFormula = normalized;
  if (rollMode === 'advantage') {
    effectiveFormula = effectiveFormula.replace(/\b1?d20(?!k[hl]\d+)\b/i, '2d20kh1');
  } else if (rollMode === 'disadvantage') {
    effectiveFormula = effectiveFormula.replace(/\b1?d20(?!k[hl]\d+)\b/i, '2d20kl1');
  }

  const compact = effectiveFormula.replace(/\s+/g, '');
  const tokenRegex = /([+-]?)(\d*d\d+(?:k[hl]\d+)?|\d+)/gi;

  const terms = [];
  let total = 0;
  let isCritSuccess = false;
  let isCritFailure = false;
  let match;

  while ((match = tokenRegex.exec(compact)) !== null) {
    const sign = match[1] === '-' ? -1 : 1;
    const body = match[2];
    const diceMatch = body.match(/^(\d*)d(\d+)(?:k([hl])(\d+))?$/i);

    if (diceMatch) {
      const count = diceMatch[1] ? Number(diceMatch[1]) : 1;
      const sides = Number(diceMatch[2]);
      const keepMode = diceMatch[3]?.toLowerCase() || null;
      const keepCount = diceMatch[4] ? Number(diceMatch[4]) : count;

      const { rolls } = rollDice(count, sides);
      let kept = [...rolls];
      let dropped = [];

      if (keepMode && keepCount < rolls.length) {
        const indexed = rolls.map((val, idx) => ({ val, idx }));
        indexed.sort((a, b) => (keepMode === 'h' ? b.val - a.val : a.val - b.val));
        const keptSet = new Set(indexed.slice(0, keepCount).map((item) => item.idx));
        kept = rolls.filter((_, idx) => keptSet.has(idx));
        dropped = rolls.filter((_, idx) => !keptSet.has(idx));
      }

      const rawSum = kept.reduce((acc, v) => acc + v, 0);
      const subtotal = sign * rawSum;
      total += subtotal;

      // Detect natural 20 / natural 1 on primary positive d20 rolls
      if (sign === 1 && sides === 20 && kept.length === 1) {
        if (kept[0] === 20) isCritSuccess = true;
        if (kept[0] === 1) isCritFailure = true;
      }

      terms.push({
        raw: `${match[1] || ''}${body}`,
        type: 'dice',
        sign,
        count,
        sides,
        rolls,
        kept,
        dropped,
        subtotal,
      });
    } else {
      const num = Number(body);
      const subtotal = sign * num;
      total += subtotal;
      terms.push({
        raw: `${match[1] || ''}${body}`,
        type: 'flat',
        sign,
        subtotal,
      });
    }
  }

  return {
    formula: normalized,
    effectiveFormula,
    total,
    terms,
    isCritSuccess,
    isCritFailure,
  };
};

/**
 * Resolves a numeric roll against a range-based table
 * (supports [min, max] tuples, "min-max" strings, or exact numbers).
 *
 * @param {Array<Object>} rows - Table rows to search.
 * @param {number} roll - Rolled integer value.
 * @param {string} rangeKey - Property key holding the range (e.g., "d12Range", "roll").
 * @returns {Object|undefined} Matching table entry.
 */
export const lookupRangeTable = (rows = [], roll, rangeKey) =>
  rows.find((row) => {
    const range = row?.[rangeKey];
    if (Array.isArray(range)) return roll >= range[0] && roll <= range[1];
    if (typeof range === 'string' && range.includes('-')) {
      const [min, max] = range.split('-').map(Number);
      return roll >= min && roll <= max;
    }
    return Number(range) === roll;
  });
