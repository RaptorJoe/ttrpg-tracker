const config = {
    hasModifiers: false,
    headerFields: [
        { id: 'ancestry', label: 'Ancestry', enabled: true, isImportant: true },
        { id: 'class1', label: 'Class 1', enabled: true, isImportant: true },
        { id: 'class2', label: 'Class 2', enabled: true, isImportant: true },
        { id: 'class3', label: 'Class 3', enabled: true, isImportant: false },
        { id: 'gender', label: 'Gender', enabled: true, isImportant: false },
        { id: 'level', label: 'Level', enabled: true, isImportant: false }
    ],
    attributes: [
        { id: 'atk', name: 'Attack', shortName: 'ATK', value: 1 },
        { id: 'def', name: 'Defense', shortName: 'DEF',  value: 1  },
        { id: 'init', name: 'Initiative', shortName: 'INIT',  value: 2  },
        { id: 'skl', name: 'Skills', shortName: 'SKL',  value: 5  },
    ],
    saves: {
      allowProficiency: false,
      saveList: [
    { id: 'ref', name: 'Reflex Save', shortName: 'REF', value: 2 },
    { id: 'fort', name: 'Fortitude Save', shortName: 'FORT', value: 2 },
    { id: 'wil', name: 'Will Save', shortName: 'WIL', value: 2 },
      ]
    },
    resources: {
        primaryResources: [
            { id: 'hp', label: 'HP', max: '', color: '#E74C3C', value: 20 },
            { id: 'chg', label: 'CHARGES', max: 9, color: '#3498DB', value: 3 },
            { id: 'gland', label: 'GLANDS', max: 4, color: '#5e21c0ff', value: 1 },
            //{ id: 'study', label: 'STUDIED', color: '#21c02eff', value: 0 }
        ],
         secondaryStats: [
             { id: 'reaction', label: 'Reactions', value: 0 },
        //     { id: 'spd', label: 'Speed', value: 30 },
        //     { id: 'fatigue', label: 'Fatigue', value: 0 }
         ]
    },
    skills: {
        allowProficiency: false,
        allowSkillRanks: true,
    skillList: [
            // Physical Skills
            { id: 'agility', name: 'Agility' },
            { id: 'dexterity', name: 'Dexterity' },
            { id: 'strength', name: 'Strength' },
            { id: 'zeroG', name: 'Zero-G' },
            { id: 'stealth', name: 'Stealth' },
            { id: 'endurance', name: 'Endurance' },
            { id: 'squirm', name: 'Squirm' },
            
            // Knowledge Skills
            { id: 'biotech', name: 'Biotech' },
            { id: 'history', name: 'History' },
            { id: 'people', name: 'People' },
            { id: 'places', name: 'Places' },
            { id: 'engineering', name: 'Engineering' },
            { id: 'computers', name: 'Computers' },
            { id: 'medical', name: 'Medical' },

            // Social Skills
            { id: 'soothe', name: 'Soothe' },
            { id: 'entertain', name: 'Entertain' },
            { id: 'deceive', name: 'Deceive' },
            { id: 'manipulate', name: 'Manipulate' },
            { id: 'persuade', name: 'Persuade' },
            { id: 'command', name: 'Command' },
            { id: 'peopleReading', name: 'People Reading' },

            // Practical Skills
            { id: 'perception', name: 'Perception' },
            { id: 'survival', name: 'Survival' },
            { id: 'research', name: 'Research' },
            { id: 'craft', name: 'Craft' },
            { id: 'piloting', name: 'Piloting' },

            // Special Class Skills
            { id: 'intuition', name: 'Intuition' }, // Homunculi
            { id: 'contacts', name: 'Contacts' }, // Liaison
            { id: 'swarm', name: 'Swarm' }, // Swarm Master
            { id: 'gardening', name: 'Gardening' } // Hearthoak Seed
        ]
    },

    inventory: {
            trackWealth: true,
    trackEncumbrance: false,
        currencies: [
            { id: 'cr', name: 'Credits', isBase: true, exchange: 1, color: '#6c7681ff' },
            //{ id: 'sp', name: 'Silver', exchange: 100, color: '#6b7070ff' }, // 1sp = 100cp
]
    },
    nanotechAbilities: {
        abilityTraits: [
            { id: 'chargeCost', label: 'Charge Cost', isImportant: true },
            { id: 'activation', label: 'Activation', isImportant: true } // e.g., "2 beats"
        ]
    },
    biotechAbilities: {
        abilityTraits: [
            { id: 'prepTime', label: 'Prep Time', isImportant: true },
            { id: 'delivery', label: 'Delivery', isImportant: false } // e.g., "touch"
        ]
    },
    abilities: {
        abilityTraits: [
           { id: 'req', label: 'Prereq', isImportant: false }
        ]
    },
    combat: {
        weaponsUseDescription: false,
        armorUseDescription: false,
       weaponTraits: [
            { id: 'damage', label: 'Damage', isImportant: true },
            { id: 'critRange', label: 'Crits', isImportant: true },
            { id: 'critMod', label: 'Crit Mod', isImportant: true },
            { id: 'range', label: 'Range', isImportant: true },
            { id: 'specials', label: 'Specials', isImportant: true }
        ],
        armorTraits: [
            { id: 'reduction', label: 'Dmg. Reduction', isImportant: true },
            { id: 'type', label: 'vs. Type', isImportant: true }
        ]
    },
    rest: [
        {
            id: 'overnight', 
            label: 'Overnight Rest', 
            desc: 'Biologicals regain 2d4 HP. Robots regain 2d4 HP (if power is available). Nanotech charges replenish. Biotech glands can prep overnight abilities.'
        }
    ],
    tabs: [
        { id: 'skills', label: 'Skills', isVisible: true },
        { id: 'combat', label: 'Combat', isVisible: true },
        { id: 'inventory', label: 'Inventory', isVisible: true },
        { id: 'nanotechAbilities', label: 'Nanotech', isVisible: 'calculateNanotechTab' },
        { id: 'biotechAbilities', label: 'Biotech', isVisible: 'calculateBiotechTab' },
        { id: 'abilities', label: 'Feats', isVisible: true },
        { id: 'ship', label: 'Ship', isVisible: true }, // Added for ship rules
        { id: 'notes', label: 'Notes', isVisible: true },
    ],
    tabExtras: {
        nanotechAbilities: [ 
            { id: 'totalCharges', label: 'Total Charges', type: 'infoBox' }
        ],
        biotechAbilities: [
            { id: 'totalGlands', label: 'Total Glands', type: 'infoBox' }
        ],
        skills: [
            { id: 'skillsPerLevel', label: 'Skills/Level', type: 'infoBox' }
        ],
        ship: [
            { id: 'shipName', label: 'Ship Name', type: 'infoBox' },
            { id: 'shipRange', label: 'Ship Range', type: 'infoBox' }
        ]
    },
    
  referenceData: {
      // Races
      race: {
        label: 'Race',
        type: 'list',
        isVisible: false,
        items: [
          { name: 'Human - Skyborn', desc: 'Merchants, smugglers, miners and pirates born amongst the stars.', abilities: [/* ... */] },
          { name: 'Human - Streetborn', desc: 'Streetborn grow up rough and quick, learning what they have to to survive.', abilities: [/* ... */] },
          { name: 'Human - Aristocrat', desc: 'Inheritors of wealth and power. Children of politicians, CEO\'s and kings.', abilities: [/* ... */] },
          { name: 'Human - Academic', desc: 'Highly trained super-specialists, both scientific and military.', abilities: [/* ... */] },
          { name: 'Jotunn', desc: 'Gigantic ship-builders. Sturdy, strong, reliable.', abilities: [/* ... */] },
          { name: 'Nix', desc: 'An amphibious race, devoted to terraforming, community, and service.', abilities: [/* ... */] },
          { name: 'Vesp', desc: 'Genetically enhanced super-scientists. Focused, perceptive, and fragile.', abilities: [/* ... */] },
          { name: 'Fae', desc: 'Nomadic whimsical beings, charismatic, hedonistic, short-lived and beautiful.', abilities: [/* ... */] },
          { name: 'Half-Fae', desc: 'The bastard off-spring of human and Fae, out of place in either society.', abilities: [/* ... */] },
          { name: 'Archon', desc: 'Robo-paladins of a dead god. Driven by duty, idealism and regret.', abilities: [/* ... */] },
          { name: 'Tsuku', desc: 'Former worker drones, now sentient and free. Precise, nimble and socially awkward.', abilities: [/* ... */] },
          { name: 'Homunculi', desc: 'Friendly and enthusiastic little robots, inquisitive, intelligent, and bat-shit-insane.', abilities: [/* ... */] }
        ]
      },
      // Classes. This is just one example, as there are ~40.
      class: {
        label: 'Class',
        type: 'list',
        isVisible: false,
        items: [
          {
            name: 'Engineer',
            desc: 'Maintain and improve your raft, keeping her in the sky using wits and duct tape.',
            // Stats, skills, and equipment provided by the class sheet
            stats: { hp: 2, atk: 0, def: 1, spl: 2, init: 0, will: 0, ref: 1, fort: 1 },
            skills: { engineering: 4, strength: 2, dexterity: 2, persuade: 2, craft: 2, zeroG: 2 },
            equipment: ['Repair assistance drone'],
            abilities: [/* ... Feat list for Engineer ... */]
          },
          // ... Other 39+ classes would go here
        ]
      },
      // Feats, mapped to 'perks' from vagabond.js
      perks: {
        label: 'Feats',
        type: 'list',
        isVisible: false,
        items: [
          // Example feats for Engineer class
          { name: 'Grease Monkey', desc: 'Gain a +2 bonus on any and all practical and physical skill checks made to repair or optimise a electrical or mechanical system.', req: {} },
          { name: 'Persistence', desc: 'Unlike other players, who must stop rolling engineering checks after their first failure each turn, you need not stop until your second failure.', req: {} },
          { name: 'Lateral Thinking', desc: 'If you do not like your \'Plan A\' for making a repair, you may roll to find a \'Plan B\' using a DC 15 engineering check (as opposed to DC 20).', req: { text: '1 Engineer feat' } }
          // ... All other feats for all classes
        ]
      },
      // Nanotech Abilities, mapped to 'spells'
      nanotechAbilities: {
        label: 'Nanotech Abilities',
        type: 'list',
        isVisible: false,
        items: [
          { name: 'Interference Pattern', desc: 'At any time you may spend one charge and one reaction to re-roll the dice for any attack, defense, skill check etc for yourself or any character within line of sight.', chargeCost: 1, activation: '1 Reaction' },
          { name: 'Blink', desc: 'You may spend one beat and one charge to teleport up to 5 meters in any direction (including through walls).', chargeCost: 1, activation: '1 Beat' }
          // ... All other nanotech abilities
        ]
      },
      // Biotech Abilities, mapped to 'alchemy'
      biotechAbilities: {
        label: 'Biotech Abilities',
        type: 'list',
        isVisible: false,
        items: [
          { name: 'Mood Snare', desc: 'As you touch someone you my expend a use of this ability: they roll a DC 15 Will save. Those who fail have their mood "pushed" in any of the following directions...', prepTime: '15 mins', delivery: 'Touch' },
          { name: 'Sleep', desc: 'Expend two beats and this ability to force everyone in a 5m radius to roll a DC 15 will save. Those who fail... are now asleep.', prepTime: '2hr', delivery: '5m Radius' }
          // ... All other biotech abilities
        ]
      },
      // Example weapons
      weapons: {
        label: 'Weapons',
        type: 'table',
        isVisible: false,
        headers: ['Weapon', 'Damage', 'Crits', 'Crit Mod', 'Range', 'Specials'],
        rows: [
          { Weapon: 'Lorentz Ultimatum Rifle', Damage: '2d6', Crits: '20+', 'Crit Mod': 'x4', Range: '500m', Specials: '+2 ATK in zero-atmosphere. Attacking prompts AoO.' },
          { Weapon: 'Talgo\'s Deliverance', Damage: '2d6', Crits: '19+', 'Crit Mod': 'x2', Range: '25m', Specials: 'May attack even when surprised.' },
          { Weapon: 'Riot Horn Shotgun', Damage: '2d12', Crits: '20+', 'Crit Mod': 'x2', Range: '2m', Specials: 'Deafens target for 1 round. Prompts AoO.' },
          { Weapon: 'Greeniron Shiv', Damage: '1d8', Crits: '20+', 'Crit Mod': 'x3', Range: 'N/A', Specials: '+1 critical defence range vs. chimera, etc.' },
          { Weapon: 'Baldrick Hammer', Damage: '3d8', Crits: '20+', 'Crit Mod': 'x1', Range: 'N/A', Specials: 'Requires +10 strength. -2 ATK (unwieldy).' }
        ]
      },
      // Example armor
      armor: {
        label: 'Armor',
        type: 'table',
        isVisible: false,
        headers: ['Armor', 'Dmg. Reduction', 'vs. Type', 'Specials'],
        rows: [
          { Armor: 'Polaris jacket', 'Dmg. Reduction': '+4', 'vs. Type': 'Ice', Specials: '+4 on endurance/saves vs cold.' },
          { Armor: 'Leather Longcoat', 'Dmg. Reduction': '+2', 'vs. Type': 'Blades & Blunt', Specials: '' }
        ]
      },
      // New section for NPCH's abstract wealth system
      wealthLevels: {
        label: 'Wealth Levels',
        type: 'list',
        isVisible: true,
        items: [
          { name: 'Destitute', desc: 'Living on the street. Food and lodgings are a problem.' },
          { name: 'Poor', desc: 'Getting by... just. Can pay for basic meals and roof.' },
          { name: 'Standard', desc: 'Everything is covered. Money is not a problem, but can\'t throw it around.' },
          { name: 'Wealthy', desc: 'Can start paying for better equipment. Renovations and ship upgrades are within reach.' },
          { name: 'Opulent', desc: 'No longer make decisions in terms of money, but power. Can purchase ships, mercenary teams, etc.' }
        ]
      },
      // Using Salvage List as item list
      itemsList: {
        label: 'Salvage Items',
        type: 'list',
        isVisible: false,
        items: [
            { name: 'Repair Patch', desc: 'Target robot gains 2d6 hp. Takes 5 mins to apply.', cost: '', slots: 1 },
            { name: 'Scrambler Circuit', desc: 'For one round, all electronics within 10m gains +2 crit fumble range.', cost: '', slots: 1 },
            { name: 'Tesseract Crystal', desc: 'Duplicate any basic item. Duplicate lasts for 2d6 minutes.', cost: '', slots: 1 },
            { name: 'Warp Singularity', desc: 'Spend a reaction, teleport yourself 2m in a random direction, +20 DEF for one roll.', cost: '', slots: 1 },
            // ... and so on for all salvage items
        ]
      },
      // Conditions
      conditions: {
        label: 'Conditions',
        type: 'table',
        isVisible: true,
        headers: ['Condition', 'Effect'],
        rows: [
            { Condition: 'Prone', Effect: 'Lying on the floor. Move 1m/beat, -3 melee ATK/DEF. +3 DEF vs ranged. Standing costs 1 beat & prompts AoO.' },
            { Condition: 'Grappled', Effect: 'Can\'t move or fight. Escape with Squirm or Strength check vs. grappler\'s Strength.' },
            { Condition: 'Dazzled', Effect: '-1 all melee ATK/DEF, -2 all ranged attacks.' },
            { Condition: 'On fire', Effect: 'Take 1d6 damage at start of each turn. Spend turn to roll DC 10 Squirm/Survival to put out.' },
            { Condition: 'Poisoned', Effect: 'Details vary by poison.' },
            { Condition: 'Surprised', Effect: 'Skip your turn for the first round of combat.' },
            { Condition: 'Bleeding [X]', Effect: 'Take X damage per turn. Removed by DC 15 Medical check or any healing ability.' },
            { Condition: 'Flanked', Effect: 'Enemies on both sides. Both enemies get +2 attack bonus against you.' },
            { Condition: 'Behind Cover', Effect: 'Gain bonus to defense rolls (+1 to +4, or more).' },
            { Condition: 'Naked', Effect: '...We don\'t know why or how this happened to you in combat.' }
        ]
      },
      // Character creation checklist
      characterCreation: {
        label: 'Character Creation Checklist',
        type: 'list',
        isVisible: true,
        items: [
            { name: '1. Pick Race and 3 Classes', desc: 'Print these out (double sided) and stack them.' },
            { name: '2. Calculate Stats', desc: 'Add up all the symbols from your race and class sheets and put the totals on your main character sheet.' },
            { name: '3. Add Skills', desc: 'Look at the "Starting bonuses" section for each class. Add up all skill bonuses and put them in your skill table.' },
            { name: '4. Note Other Bonuses', desc: 'Note down starting equipment, unique skills, and miscellaneous bonuses.' },
            { name: '5. Choose Feats', desc: 'Turn your class sheets over. Choose one feat from each of your three classes to unlock.' },
            { name: '6. Who are you?', desc: 'Answer character development questions. Give your character a name.' }
        ]
      },
      // Ship creation rules
      shipCreation: {
        label: 'Building Your Ship',
        type: 'list',
        isVisible: true,
        items: [
            { name: '1. Determine Range', desc: 'GM tells you the Vessel\'s range (Hopper, Orbital, Interplanetary, etc).' },
            { name: '2. Name Features & Liabilities', desc: 'Each player (in turn) names one feature of the craft... and a corresponding problem or liability.' }
        ]
      }
    }
};

const _roll = (max) => Math.floor(Math.random() * max) + 1;
const _rollD12 = () => _roll(12);
const _rollD66 = () => {
    const d1 = _roll(6);
    const d2 = _roll(6);
    return parseInt(`${d1}${d2}`); // e.g., 1 and 2 becomes 12
};
// Function to find from a roll table (handles "1-6" and "11-12")
const _findInRollTable = (table, roll) => {
    const rollStr = String(roll);
    return table.rows.find(row => {
        const key = row.d12 || row.d66; // Get the roll column
        if (key.includes('-')) {
            const [min, max] = key.split('-').map(Number);
            return roll >= min && roll <= max;
        }
        return key === rollStr;
    });
};
const _buildAllItemsMap = (systemConfig) => {
  const map = new Map();
  const { itemsList, weapons, armor } = systemConfig.referenceData;

  // 1. Add all items from itemsList
  itemsList?.items.forEach(table => {
    table.rows.forEach(row => {
      map.set(row.Item.toLowerCase(), {
        name: row.Item,
        cost: row.Cost,
        slots: _parseSlots(row.Slots), // Use new parser
        type: 'item'
      });
    });
  });

  // 2. Add all weapons
  weapons?.rows.forEach(row => {
    map.set(row.Weapon.toLowerCase(), {
      name: row.Weapon,
      cost: row.Value,
      slots: _parseSlots(row.Slots), // Use new parser
      type: 'weapon',
      data: row
    });
  });

  // 3. Add all armor
  armor?.rows.forEach(row => {
    const name = row.Type;
    const lowerName = name.toLowerCase();
    const armorData = {
      name: name,
      cost: row.Value,
      slots: _parseSlots(row.Slots), // Use new parser
      type: 'armor',
      data: row
    };
    map.set(lowerName, armorData);
    if (lowerName === 'light') map.set('l. armor', armorData);
    if (lowerName === 'medium') map.set('m. armor', armorData);
    if (lowerName === 'heavy') map.set('h. armor', armorData);
  });
  return map;
};
const _parseCurrency = (valueString) => {
    if (!valueString || typeof valueString !== 'string') return 0;

    let totalSilver = 0;
    const gMatch = valueString.match(/(\d+)g/);
    const sMatch = valueString.match(/(\d+)s/);
    const cMatch = valueString.match(/(\d+)c/);

    if (gMatch) totalSilver += parseInt(gMatch[1], 10) * 100;
    if (sMatch) totalSilver += parseInt(sMatch[1], 10);
    if (cMatch) totalSilver += parseInt(cMatch[1], 10) * 0.01;

    return totalSilver;
};
const _parseCurrencyToCopper = (valueString, currencies) => {
    if (!valueString || typeof valueString !== 'string') return 0;

    // Get exchange rates from config, default to 0
    const goldRate = currencies.find(c => c.id === 'gp')?.exchange || 0;
    const silverRate = currencies.find(c => c.id === 'sp')?.exchange || 0;
    const copperRate = currencies.find(c => c.id === 'cp')?.exchange || 1;

    let totalCopper = 0;
    const gMatch = valueString.match(/(\d+)g/);
    const sMatch = valueString.match(/(\d+)s/);
    const cMatch = valueString.match(/(\d+)c/);

    if (gMatch && goldRate) totalCopper += parseInt(gMatch[1], 10) * goldRate;
    if (sMatch && silverRate) totalCopper += parseInt(sMatch[1], 10) * silverRate;
    if (cMatch && copperRate) totalCopper += parseInt(cMatch[1], 10) * copperRate;
    
    // Handle plain numbers, assume they are silver (e.g., "50" -> 50s)
    if (!gMatch && !sMatch && !cMatch && !isNaN(parseFloat(valueString))) {
        totalCopper += parseFloat(valueString) * silverRate;
    }

    return totalCopper;
};
const _parseSlots = (slotsValue) => {
  // Case 1: Handle "(0 worn)" for Backpack
  if (typeof slotsValue === 'string' && slotsValue.includes('worn')) {
    const match = slotsValue.match(/\((\d+)\s+worn\)/);
    if (match) return parseFloat(match[1]); // Returns 0
  }

  // Case 2: Handle fractions like "1/3"
  if (typeof slotsValue === 'string' && slotsValue.includes('/')) {
    const parts = slotsValue.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    }
  }
  
  // Case 3: Handle plain numbers or "N/A"
  const parsed = parseFloat(slotsValue);
  
  // If it's not a number (e.g., "N/A", ""), default to 1.
  // If it's a number (including 0 from config), use it.
  return isNaN(parsed) ? 1 : parsed; 
};


const calculations = {
    /**
     * Determines if a tab should be visible.
     */
    isTabVisible: (tabId, character, systemConfig) => {
        const tabConfig = systemConfig.tabs.find(t => t.id === tabId);
        if (!tabConfig) return false;

        if (typeof tabConfig.isVisible === 'boolean') {
            return tabConfig.isVisible;
        }

        if (typeof tabConfig.isVisible === 'string') {
            switch (tabConfig.isVisible) {
                case 'calculateNanotechTab': {
                    const maxCharges = character.resources?.nanotechCharges?.max || 0;
                    return maxCharges > 0;
                }
                case 'calculateBiotechTab': {
                    const maxGlands = character.resources?.biotechGlands?.max || 0;
                    // All characters have 1 default gland, so only show if they have more.
                    return maxGlands > 1; 
                }
                default:
                    return false;
            }
        }
        return false;
    },

    /**
     * Calculates the max value for a primary resource.
     * In a real implementation, this would read from the selected class/race data.
     */
    calculateMaxResource: (resourceId, character, systemConfig) => {
        const { header, abilities } = character;
        const selectedClasses = header.classes || []; // e.g., ["Engineer", "Mender", "Predator"]
        const selectedRace = header.race || "";
        
        // This is stubbed. A full implementation would query the referenceData
        // for each selected class/race and sum the appropriate values.
        
        if (resourceId === 'hp') {
            // Stub: return current max or default
            return character.resources.hp.max || 10;
            // Real Logic:
            // 1. Get HP from selectedRace (e.g., Jotunn = 23)
            // 2. Get HP from selectedClass1 (e.g., Engineer = 2)
            // 3. Get HP from selectedClass2 (e.g., Mender = 2)
            // 4. Get HP from selectedClass3 (e.g., Predator = 2)
            // 5. Return sum.
        }
        if (resourceId === 'nanotechCharges') {
            // Logic: 3 per nanotech class
            // Stub: 
            let count = 0;
            const nanotechClasses = ['Chronographer', 'Mender', 'Changeling', 'Maelstrom', 'Conduit'];
            if (selectedClasses.includes('Mender')) count++; // Example
            // ... check for all nanotech classes
            return count * 3;
        }
        if (resourceId === 'biotechGlands') {
            // Logic: 1 + 1 per biotech class
            // Stub:
            let count = 0;
            const biotechClasses = ['Impostor', 'Jinx', 'Predator', 'Macabre', 'Swarmmaster'];
            if (selectedClasses.includes('Predator')) count++; // Example
            // ... check for all biotech classes
            return 1 + count;
        }
        return null; // Let system use default
    },

    /**
     * Calculates secondary stats.
     */
    calculateSecondaryStat: (statId, character, systemConfig) => {
        if (statId === 'skillsPerLevel') {
            // Stub: return current value or default
            return character.secondaryStats.skillsPerLevel || 0;
            // Real Logic: Sum 'book' icon values from race/classes
        }
        if (statId === 'beats') {
            return 3;
        }
        if (statId === 'reactions') {
            let base = 1;
            if (character.header.race === 'Human - Streetborn') {
                base += 1;
            }
            // ... check for other feats/abilities
            return base;
        }
        return null;
    },
    calculateSave: (perk, character, systemConfig) => {
        return true; // Stubbed to show all
    },
    /**
     * Populates the abilities list from selected classes/race.
     * This is a simplified version. NPCH feat selection is manual.
     */
    calculateCharacterAbilities: (character, systemConfig) => {
        const { header, abilities: currentAbilities } = character;
        const { race: raceName, classes, level } = header;
        const { referenceData } = systemConfig;

        const manualAbilities = (currentAbilities || []).filter(
            (ability) => ability.source === 'manual' || !ability.source
        );
        
        // Helper to create a stable ID
        const createId = (prefix, name) => `${prefix}_${name.replace(/\s+/g, '_')}`;

        // 1. Get Race abilities
        const raceData = referenceData.race?.items.find((a) => a.name === raceName);
        const raceAbilities = (raceData?.abilities || []).map((refAbility) => {
            const id = createId('race', refAbility.name);
            const existingAbility = (currentAbilities || []).find(a => a.id === id);
            return {
                ...refAbility,
                ...existingAbility,
                id: id,
                source: 'race',
            };
        });

        // 2. Get Class Feats (Abilities)
        // In NPCH, you choose feats, they aren't auto-granted by level.
        // This function will just list ALL available feats from selected classes.
        const classAbilities = [];
        (classes || []).forEach(className => {
            const classData = referenceData.class?.items.find((c) => c.name === className);
            if (classData?.abilities) {
                (classData.abilities || []).forEach(refAbility => {
                    const id = createId(`class_${className}`, refAbility.name);
                    classAbilities.push({
                        ...refAbility,
                        id: id,
                        source: className, // Group by class name
                    });
                });
            }
        });

        return [...manualAbilities, ...raceAbilities, ...classAbilities];
    },

    /**
     * Checks if a character meets the requirements for a feat.
     */
    checkPerkRequirements: (perk, character, systemConfig) => {
        // NPCH requirements are text-based (e.g., "Requires: 1 Engineer feat")
        // A full implementation would need to parse this text and check
        // the character's other selected feats.
        return true; // Stubbed to show all
    },

    /**
     * Formats the requirement text for display.
     */
    formatPerkRequirements: (perk) => {
        if (!perk.req || !perk.req.text) return "";
        return `Req: ${perk.req.text}`;
    },

    /**
     * Calculates values for the info boxes on tabs.
     */
    calculateTabExtra: (extraId, character, systemConfig) => {
        switch (extraId) {
            case 'totalCharges':
                return character.resources?.nanotechCharges?.max || 0;
            case 'totalGlands':
                return character.resources?.biotechGlands?.max || 0;
            case 'skillsPerLevel':
                return character.secondaryStats?.skillsPerLevel || 0;
            case 'shipName':
                return character.ship?.name || 'N/A';
            case 'shipRange':
                 return character.ship?.range || 'N/A';
            default:
                return null;
        }
    },

    /**
     * Filters primary resources for display (e.g., hide Mana if not a caster).
     */
    getFilteredResources: (character, systemConfig, calculations) => {
        const { primaryResources } = systemConfig.resources;
        
        return primaryResources.filter(res => {
            if (res.id === 'nanotechCharges') {
                return (character.resources?.nanotechCharges?.max || 0) > 0;
            }
            if (res.id === 'biotechGlands') {
                // Always show, as base is 1, but hide if it's 0 or undefined
                return (character.resources?.biotechGlands?.max || 0) > 0;
            }
            if (res.id === 'beats' || res.id === 'reactions') {
                // These are combat-only, so maybe hide outside combat
                // For now, always show.
                return true;
            }
            return true; // Show HP
        });
    },

    /**
     * Gets a list of all purchasable items.
     * In NPCH, items are not bought from a master list, but from shops.
     * This will return the Salvage list as a stand-in.
     */
    getAllPurchasableItems: (systemConfig) => {
        const { itemsList } = systemConfig.referenceData;
        if (!itemsList) return [];

        return (itemsList.items || []).map(item => ({
            id: `item_${item.name.toLowerCase().replace(/\s/g, '_')}`,
            name: item.name,
            value: '', // No prices
            slots: item.slots || 1,
            desc: item.desc,
            type: 'Salvage'
        }));
    },

    /**
     * Performs a rest.
     */
    performRest: (restId, character, systemConfig) => {
        const { resources, secondaryStats } = character;
        let newResources = JSON.parse(JSON.stringify(resources)); // Deep copy

        if (restId === 'overnight') {
            const maxHp = calculations.calculateMaxResource('hp', character, systemConfig) || newResources.hp.max;
            const hpRegen = Math.floor(Math.random() * 4) + 1 + Math.floor(Math.random() * 4) + 1; // 2d4
            newResources.hp.current = Math.min(maxHp, (newResources.hp.current || 0) + hpRegen);
            
            // Replenish charges and glands
            if (newResources.nanotechCharges) {
                newResources.nanotechCharges.current = newResources.nanotechCharges.max;
            }
            if (newResources.biotechGlands) {
                newResources.biotechGlands.current = newResources.biotechGlands.max;
            }
        }
        
        return { ...character, resources: newResources };
    }
};

// We now export a single 'system pack' object containing both parts
export const customSystemPack = {
    config,
    calculations
};