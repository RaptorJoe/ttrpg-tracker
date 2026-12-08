const sortAlphabetically = (list = []) =>
  Array.from(new Set(list)).sort((a, b) =>
    String(a).localeCompare(String(b), undefined, { sensitivity: 'base', numeric: true }),
  );

const extractStrings = (entry) => {
  if (!entry) return [];
  if (Array.isArray(entry)) {
    return entry
      .map((item) => (typeof item === 'string' ? item : item?.name || item?.text || item?.label))
      .filter(Boolean);
  }
  if (typeof entry === 'object') {
    if (Array.isArray(entry.items)) return extractStrings(entry.items);
    return Object.values(entry).flatMap(extractStrings);
  }
  return [];
};

/**
 * Resolves selectable options for any descriptor field from field.options
 * or systemConfig.referenceData (using rerollOnChange parent scoping if keyed).
 */
export const getDescriptorFieldOptions = (field, systemConfig = {}, descriptors = {}) => {
  if (!field) return [];
  if (Array.isArray(field.options)) {
    return sortAlphabetically(
      field.options
        .map((opt) => (typeof opt === 'string' ? opt : opt?.name || opt?.label))
        .filter(Boolean),
    );
  }

  const refData = systemConfig?.referenceData || {};

  const candidateKeys = getCandidateReferenceKeys(field);

  for (const key of candidateKeys) {
    const entry = refData[key];
    if (!entry) continue;

    if (!Array.isArray(entry) && typeof entry === 'object' && !Array.isArray(entry.items)) {
      const parentField = (systemConfig?.descriptorFields || []).find(
        (f) => Array.isArray(f.rerollOnChange) && f.rerollOnChange.includes(field.id),
      );
      const parentVal = parentField
        ? String(descriptors?.[parentField.id] || '')
            .trim()
            .toLowerCase()
        : '';
      const matchedKey = parentVal
        ? Object.keys(entry).find((k) => k.toLowerCase() === parentVal)
        : null;
      const scoped = matchedKey ? entry[matchedKey] : Object.values(entry);
      const list = extractStrings(scoped);
      if (list.length > 0) return sortAlphabetically(list);
    } else {
      const list = extractStrings(entry);
      if (list.length > 0) return sortAlphabetically(list);
    }
  }

  return [];
};

const getCandidateReferenceKeys = (field) =>
  [
    field.referenceKey,
    `${field.id}s`,
    `${field.id}es`,
    field.id.endsWith('y') ? `${field.id.slice(0, -1)}ies` : null,
    field.id,
  ].filter(Boolean);

const resolveRawEntriesForField = (field, systemConfig = {}, descriptors = {}) => {
  if (!field) return [];
  if (Array.isArray(field.options)) return field.options;

  const refData = systemConfig?.referenceData || {};
  const candidateKeys = getCandidateReferenceKeys(field);

  for (const key of candidateKeys) {
    const entry = refData[key];
    if (!entry) continue;

    if (!Array.isArray(entry) && typeof entry === 'object' && !Array.isArray(entry.items)) {
      const parentField = (systemConfig?.descriptorFields || []).find(
        (f) => Array.isArray(f.rerollOnChange) && f.rerollOnChange.includes(field.id),
      );
      const parentVal = parentField
        ? String(descriptors?.[parentField.id] || '')
            .trim()
            .toLowerCase()
        : '';
      const matchedKey = parentVal
        ? Object.keys(entry).find((k) => k.toLowerCase() === parentVal)
        : null;

      if (matchedKey && Array.isArray(entry[matchedKey])) {
        return entry[matchedKey];
      }
      return Object.values(entry).flat();
    }

    if (Array.isArray(entry)) return entry;
    if (Array.isArray(entry?.items)) return entry.items;
  }

  return [];
};

const filterByAvailableMetadata = (fieldId, entries = [], systemConfig = {}) => {
  const meta = systemConfig?.systemMetadata || {};
  const allowedList =
    fieldId === 'class'
      ? meta.availableClasses
      : fieldId === 'ancestry'
        ? meta.availableAncestries
        : null;

  if (!Array.isArray(allowedList) || allowedList.length === 0) {
    return entries;
  }

  const allowedSet = new Set(
    allowedList
      .map((name) =>
        String(name || '')
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean),
  );
  const filtered = entries.filter((item) =>
    allowedSet.has(getEntryLabel(item).trim().toLowerCase()),
  );
  return filtered.length > 0 ? filtered : entries;
};

/**
 * Picks a random option string for a descriptor field using entry `weighting`
 * (defaulting to 1), respecting `availableClasses` / `availableAncestries`
 * when defined and excluding the current value when alternatives exist.
 */
export const rollRandomDescriptorOption = (fieldOrId, systemConfig = {}, descriptors = {}) => {
  if (!fieldOrId) return '';
  const field =
    typeof fieldOrId === 'string'
      ? (systemConfig?.descriptorFields || []).find((f) => f.id === fieldOrId) || { id: fieldOrId }
      : fieldOrId;

  const rawEntries = resolveRawEntriesForField(field, systemConfig, descriptors);
  const rollableEntries = filterByAvailableMetadata(field.id, rawEntries, systemConfig);
  const currentVal = descriptors?.[field.id] ?? '';
  return pickWeightedOption(rollableEntries, currentVal);
};

/**
 * Applies `rerollOnChange` rules for any changed descriptor fields:
 * - Fields backed by reference options reroll a new value (excluding the prior value).
 * - Computed fields without static options reset to '' (unless explicitly changed in the same update).
 */
export const applyDependentDescriptorRerolls = (
  prevDescriptors = {},
  nextDescriptors = {},
  systemConfig = {},
) => {
  const fields = systemConfig?.descriptorFields || [];
  const result = { ...nextDescriptors };

  fields.forEach((field) => {
    if (!Array.isArray(field.rerollOnChange) || field.rerollOnChange.length === 0) return;

    const prevVal = String(prevDescriptors?.[field.id] ?? '')
      .trim()
      .toLowerCase();
    const nextVal = String(result?.[field.id] ?? '')
      .trim()
      .toLowerCase();
    if (prevVal === nextVal) return;

    field.rerollOnChange.forEach((targetId) => {
      const targetField = fields.find((f) => f.id === targetId);
      if (!targetField) return;

      const options = getDescriptorFieldOptions(targetField, systemConfig, result);
      if (options.length > 0) {
        result[targetId] = rollRandomDescriptorOption(targetField, systemConfig, result);
      } else {
        const prevTarget = String(prevDescriptors?.[targetId] ?? '').trim();
        const incomingTarget = String(result?.[targetId] ?? '').trim();
        if (!incomingTarget || incomingTarget === prevTarget) {
          result[targetId] = '';
        }
      }
    });
  });

  return result;
};

const getEntryLabel = (item) => {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item?.name || item?.text || item?.label || '';
};

const getEntryWeight = (item) => {
  if (!item || typeof item !== 'object') return 1;
  const raw = item.weighting ?? item.weight;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 1;
};

/**
 * Picks a random option string from a list of string/object entries using each
 * entry's `weighting` (defaulting to 1). Excludes `excludeValue` when other
 * options are available.
 */
export const pickWeightedOption = (entries = [], excludeValue = '') => {
  const list = Array.isArray(entries) ? entries : [];
  const normalized = list
    .map((item) => ({
      label: getEntryLabel(item),
      weight: getEntryWeight(item),
    }))
    .filter((entry) => Boolean(entry.label));

  if (normalized.length === 0) return '';

  const excluded = String(excludeValue ?? '')
    .trim()
    .toLowerCase();
  const filtered = excluded
    ? normalized.filter((entry) => entry.label.trim().toLowerCase() !== excluded)
    : normalized;

  const pool = filtered.length > 0 ? filtered : normalized;
  const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);

  if (totalWeight <= 0) {
    return pool[Math.floor(Math.random() * pool.length)].label;
  }

  let roll = Math.random() * totalWeight;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.label;
  }

  return pool[pool.length - 1].label;
};
