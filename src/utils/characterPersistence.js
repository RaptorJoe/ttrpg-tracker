import { getSystemEngine } from '../engines';

/**
 * Recursively strips `undefined` properties and array entries so Firestore
 * writes never throw invalid-data exceptions.
 *
 * @param {*} value - Any nested value inside characterData.
 * @returns {*} Sanitized Firestore-safe value.
 */
export const sanitizeForFirestore = (value) => {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item)).filter((item) => item !== undefined);
  }

  const sanitized = {};
  for (const key of Object.keys(value)) {
    const propVal = value[key];
    if (propVal !== undefined) {
      sanitized[key] = sanitizeForFirestore(propVal);
    }
  }
  return sanitized;
};

/**
 * Generates a fresh character save object dynamically from a system config JSON.
 *
 * @param {Object} systemConfig - Selected TTRPG system configuration.
 * @param {string} [characterName=''] - Optional player-chosen name for the new character.
 * @param {Object|null} [randomizedData=null] - Optional pre-rolled character state from engine.randomizeNewCharacter.
 * @returns {Object} Initial thin-state character save object.
 */
export const createCharacterFromSystem = (
  systemConfig,
  characterName = '',
  randomizedData = null,
) => {
  const systemId = systemConfig?.systemMetadata?.id || 'generic5e_v2';
  const charId = `char_${Date.now()}`;
  const engine = getSystemEngine(systemConfig);

  const trimmedName = (characterName || '').trim();
  const resolvedName =
    trimmedName && trimmedName !== 'New Adventurer'
      ? trimmedName
      : randomizedData?.characterName ||
        (engine.generateRandomName
          ? engine.generateRandomName(systemConfig, randomizedData?.descriptors)
          : 'Unnamed Adventurer');

  const descriptors = {};
  (systemConfig?.descriptorFields || []).forEach((field) => {
    descriptors[field.id] =
      randomizedData?.descriptors?.[field.id] !== undefined
        ? randomizedData.descriptors[field.id]
        : field.id === 'level'
          ? 1
          : '';
  });

  const baseStats = {};
  const saves = {};
  (systemConfig?.attributes || []).forEach((attr) => {
    baseStats[attr.id] = randomizedData?.baseStats?.[attr.id] ?? 10;
    saves[attr.id] = { isProficient: false };
  });

  const resources = {};
  (systemConfig?.resources || []).forEach((res) => {
    const rOverride = randomizedData?.resources?.[res.id];
    resources[res.id] = {
      current: rOverride?.current ?? (res.hasMax ? 10 : 0),
      max: res.hasMax ? (rOverride?.max ?? 10) : null,
      temp: res.hasTemp ? (rOverride?.temp ?? 0) : null,
    };
  });

  (systemConfig?.pipTrackers || []).forEach((pip) => {
    const pOverride = randomizedData?.resources?.[pip.id];
    resources[pip.id] = {
      current: pOverride?.current ?? 0,
      max: pip.maxPips ?? 3,
    };
  });

  const wealth = {};
  const currencies = systemConfig?.wealth?.currencies || systemConfig?.inventory?.currencies || [];
  currencies.forEach((curr) => {
    wealth[curr.id] = randomizedData?.wealth?.[curr.id] ?? 0;
  });

  const skills = {};
  (systemConfig?.skills || []).forEach((skill) => {
    skills[skill.id] = {
      name: skill.name,
      attribute: skill.linkedAttribute || '',
      bonus: 0,
      profLevel: 0,
    };
  });

  const initialDraft = {
    characterId: charId,
    systemId,
    identity: {
      characterName: resolvedName,
      portraitUrl: '',
    },
    descriptors,
    baseStats,
    saves,
    hpRolls: randomizedData?.hpRolls || {},
    resources,
    skills,
    wealth,
    bankWealth: {},
    inventory: randomizedData?.inventory || [],
    bank: [],
    sessionLoot: {
      wealth: {},
      inventory: [],
    },
    abilities: randomizedData?.abilities || [],
    spells: randomizedData?.spells || [],
    companions: randomizedData?.companions || [],
    actions: [],
    conditions: {},
    notes: [],
    advancement: [],
    overrides: {},
    activeBuffs: [],
  };

  if (engine.syncForcedAbilities) {
    initialDraft.abilities = engine.syncForcedAbilities(initialDraft, systemConfig);
  }

  if (engine.syncForcedSpells) {
    initialDraft.spells = engine.syncForcedSpells(initialDraft, systemConfig);
  }

  return initialDraft;
};
