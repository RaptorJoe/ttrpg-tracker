/**
 * Evaluates a structured prerequisite object against the current character state.
 * Supports descriptors (class, race, level), attribute scores/modifiers,
 * skill proficiencies, and required prerequisite IDs/names.
 *
 * @param {Object} prereqs - Prerequisite rules on a catalog ability or spell.
 * @param {Object} characterData - Active character save state.
 * @param {Object} systemConfig - Active TTRPG system configuration.
 * @returns {{ met: boolean, reasons: string[] }} Qualification status and unmet descriptions.
 */
export const evaluatePrerequisites = (prereqs = null, characterData = {}, systemConfig = {}) => {
  if (!prereqs || typeof prereqs !== 'object') {
    return { met: true, reasons: [] };
  }

  const reasons = [];
  const descriptors = characterData.descriptors || characterData.header || {};
  const baseStats = characterData.baseStats || characterData.attributes || {};
  const skills = characterData.skills || {};
  const skillProfs = characterData.skillProficiencies || {};
  const ownedAbilities = characterData.abilities || [];

  // 1. Minimum Level
  if (prereqs.minLevel !== undefined && prereqs.minLevel !== null) {
    const charLevel = Number(descriptors.level) || 1;
    if (charLevel < Number(prereqs.minLevel)) {
      reasons.push(`Level ${prereqs.minLevel}+`);
    }
  }

  // 2. Descriptor Match (e.g., { class: ["Fighter", "Paladin"], race: "Elf" })
  if (prereqs.descriptors && typeof prereqs.descriptors === 'object') {
    Object.entries(prereqs.descriptors).forEach(([key, allowed]) => {
      if (key === 'alignmentByClass' && allowed && typeof allowed === 'object') {
        const currentClass = String(descriptors.class || '').trim();
        const matchedClassKey = Object.keys(allowed).find(
          (cls) => cls.toLowerCase() === currentClass.toLowerCase(),
        );
        if (matchedClassKey) {
          const allowedAligns = Array.isArray(allowed[matchedClassKey])
            ? allowed[matchedClassKey]
            : [allowed[matchedClassKey]];
          const charAlign = String(descriptors.alignment || '')
            .trim()
            .toLowerCase();
          const alignOk = allowedAligns.some((a) => String(a).trim().toLowerCase() === charAlign);
          if (!alignOk) {
            reasons.push(`${matchedClassKey} Alignment: ${allowedAligns.join(' or ')}`);
          }
        }
        return;
      }

      const charVal = String(descriptors[key] || '')
        .trim()
        .toLowerCase();
      const allowedList = Array.isArray(allowed) ? allowed : [allowed];
      const matches = allowedList.some((opt) => String(opt).trim().toLowerCase() === charVal);
      if (!matches) {
        const label = systemConfig?.descriptorFields?.find((f) => f.id === key)?.label || key;
        reasons.push(`${label}: ${allowedList.join(' or ')}`);
      }
    });
  }

  // 3. Minimum Attribute Scores (e.g., { str: 13, dex: 13 })
  if (prereqs.minStats && typeof prereqs.minStats === 'object') {
    Object.entries(prereqs.minStats).forEach(([statId, minVal]) => {
      const raw = baseStats[statId];
      const score = typeof raw === 'object' ? Number(raw.score ?? raw.value) : Number(raw);
      if ((isNaN(score) ? 0 : score) < Number(minVal)) {
        const attrName =
          systemConfig?.attributes?.find((a) => a.id === statId)?.abbreviation ||
          statId.toUpperCase();
        reasons.push(`${attrName} ${minVal}+`);
      }
    });
  }

  // 4. Minimum Attribute Modifiers (e.g., { int: 2 })
  if (prereqs.minModifiers && typeof prereqs.minModifiers === 'object') {
    Object.entries(prereqs.minModifiers).forEach(([statId, minMod]) => {
      const raw = baseStats[statId];
      const mod =
        typeof raw === 'object' && raw.modifier !== undefined
          ? Number(raw.modifier)
          : Math.floor(((Number(raw) || 10) - 10) / 2);

      if (mod < Number(minMod)) {
        const attrName =
          systemConfig?.attributes?.find((a) => a.id === statId)?.abbreviation ||
          statId.toUpperCase();
        const sign = minMod >= 0 ? '+' : '';
        reasons.push(`${attrName} Mod ${sign}${minMod}+`);
      }
    });
  }

  // 5. Required Skill Proficiencies (e.g., ["stealth", "athletics"])
  if (Array.isArray(prereqs.skills)) {
    prereqs.skills.forEach((skillId) => {
      const skillObj = skills[skillId];
      const isTrained =
        Boolean(skillProfs[skillId]) ||
        Boolean(skillObj?.proficient) ||
        (Number(skillObj?.profLevel) || 0) > 0;

      if (!isTrained) {
        const skillLabel =
          systemConfig?.skills?.find((s) => s.id === skillId)?.name || skillObj?.name || skillId;
        reasons.push(`Trained in ${skillLabel}`);
      }
    });
  }

  // 6. Required Abilities / Feats (e.g., ["feat_shield_master"])
  if (Array.isArray(prereqs.abilities)) {
    prereqs.abilities.forEach((reqId) => {
      const hasAbility = ownedAbilities.some(
        (ab) =>
          ab.id === reqId ||
          ab.catalogId === reqId ||
          ab.name?.toLowerCase() === String(reqId).toLowerCase(),
      );
      if (!hasAbility) {
        reasons.push(`Requires: ${reqId}`);
      }
    });
  }

  // 7. Freeform / Special System Prerequisite Text (displayed as advisory)
  if (prereqs.customText) {
    reasons.push(prereqs.customText);
  }

  return {
    met: reasons.length === 0,
    reasons,
  };
};

/**
 * Formats a prerequisite object into a concise human-readable summary tag.
 */
export const formatPrerequisiteSummary = (prereqs) => {
  if (!prereqs || typeof prereqs !== 'object') return '';
  const parts = [];

  if (prereqs.minLevel) parts.push(`Lvl ${prereqs.minLevel}+`);

  if (prereqs.descriptors && typeof prereqs.descriptors === 'object') {
    Object.entries(prereqs.descriptors).forEach(([key, val]) => {
      if (key === 'alignmentByClass' && val && typeof val === 'object') {
        const alignParts = Object.entries(val).map(([cls, aligns]) => {
          const list = Array.isArray(aligns) ? aligns.join('/') : aligns;
          return `${cls}: ${list}`;
        });
        if (alignParts.length > 0) parts.push(alignParts.join(', '));
      } else {
        parts.push(Array.isArray(val) ? val.join('/') : val);
      }
    });
  }

  if (prereqs.minStats) {
    Object.entries(prereqs.minStats).forEach(([k, v]) => parts.push(`${k.toUpperCase()} ${v}+`));
  }
  if (prereqs.minModifiers) {
    Object.entries(prereqs.minModifiers).forEach(([k, v]) =>
      parts.push(`${k.toUpperCase()} ${v >= 0 ? `+${v}` : v}+`),
    );
  }
  if (Array.isArray(prereqs.skills) && prereqs.skills.length > 0) {
    parts.push(`Prof: ${prereqs.skills.join(', ')}`);
  }
  if (prereqs.customText) parts.push(prereqs.customText);

  return parts.join(' • ');
};
