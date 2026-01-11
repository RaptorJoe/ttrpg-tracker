// This function reads a system config and builds a default character data object.
export function generateNewCharacter(systemConfig, calculations, randomizationData = null) {
    const character = {};

    // Generate Header data
    character.header = { name: 'New Character', level: 1,
        ancestry: randomizationData?.ancestry || '',
        class: randomizationData?.className || '', size: randomizationData?.size || '',
        beingType: randomizationData?.beingType || '', };
    systemConfig.headerFields.forEach(field => {
        if (field.id === 'level' && !character.header.level) {
            character.header.level = 1;
        } else if (!character.header[field.id]) { // Avoid overwriting pre-filled data
            character.header[field.id] = field.value || '';
        }
    });

    // Generate Attributes
    character.attributes = {};
    if (randomizationData?.attributes) {
        character.attributes = randomizationData.attributes;
    } else {
        // Fallback to default values
        systemConfig.attributes.forEach(attr => {
            character.attributes[attr.id] = attr.value || 10;
        });
    }

    // Generate Saves
    character.saves = {};
    if (systemConfig.saves && systemConfig.saves.saveList) {
        systemConfig.saves.saveList.forEach(save => {
            character.saves[save.id] = { 
                value: save.value || 0,
                proficient: save.isProficient || false 
            };
        });
    }

    // Generate Secondary Stats
    character.secondaryStats = {};
    systemConfig.resources.secondaryStats.forEach(stat => {
        character.secondaryStats[stat.id] = stat.value || 0;
    });

    // Generate Skills
    character.skills = {};
    systemConfig.skills.skillList.forEach(skill => {
        character.skills[skill.id] = { proficient: skill.isProficient || false, ranks: skill.rank || 0 };
    });

    // --- NEW: Set mandated class skills ---
    if (character.header.class) {
        const mandatedSkillIds = calculations.getMandatedSkillIds(character.header.class, systemConfig);
        for (const skillId of mandatedSkillIds) {
            if (character.skills[skillId]) {
                character.skills[skillId].proficient = true;
            }
        }
    }
    // wealth
    character.wealth = {};
    if (systemConfig.inventory.currencies) {
        systemConfig.inventory.currencies.forEach(currency => {
            character.wealth[currency.id] = 0;
        });
    }

    // Initialize other sections
    character.items = [];
    character.spells = [];
    character.abilities = [];
    character.weapons = [];
    character.armor = [];
    character.alchemy = [];
    character.conditions = [];
    character.companion = {};
    character.notes = [{ id: Date.now(), content: '' }];
    character.settings = { showSpells: null, showCompanion: null };

    character.maxBulk = calculations.calculateSecondaryStat('maxBulk', character) || 10;

    // Generate innate abilities
    character.abilities = calculations.calculateCharacterAbilities(character, systemConfig);

    // Generate Resources
    character.resources = {};
    systemConfig.resources.primaryResources.forEach(res => {
        // Temporarily create the character object to pass to the calculation
        const tempCharForCalc = { attributes: character.attributes, header: character.header };
        const calculatedMax = calculations.calculateMaxResource(res.id, tempCharForCalc, systemConfig);
        
        let max = calculatedMax !== null ? calculatedMax : (res.max ?? null);
        let current = (max !== null) ? max : (res.value ?? 0);

        if (res.id === 'b_hp') {
            max = null;
            current = 0;
        }
        
        character.resources[res.id] = { 
            current: current,
            max: max
        };
    });

    return character;
}
export function sanitizeObjectForFirestore(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj; // Return primitives/null directly
  }

  if (Array.isArray(obj)) {
    // Sanitize each element in the array
    return obj.map(item => sanitizeObjectForFirestore(item)).filter(item => item !== undefined);
  }

  // Sanitize object properties
  const sanitized = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      if (value !== undefined) {
        sanitized[key] = sanitizeObjectForFirestore(value); // Recurse
      }
      // Implicitly skips keys where value is undefined
    }
  }
  return sanitized;
}