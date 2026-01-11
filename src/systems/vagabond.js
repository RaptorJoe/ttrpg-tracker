const config = {
  hasModifiers: false,
  headerFields: [
    { id: 'ancestry', label: 'Ancestry', enabled: true, isImportant: true },
    { id: 'class', label: 'Class', enabled: true, isImportant: true },
    { id: 'level', label: 'Level', enabled: true, isImportant: true },
    { id: 'size', label: 'Size', enabled: true, isImportant: false },
    { id: 'beingType', label: 'Being Type', enabled: true, isImportant: false },
    { id: 'xp', label: 'XP', enabled: true, isImportant: false },
  ],
  attributes: [
    { id: 'mit', name: 'Might', shortName: 'MIT', min: 2, max: 7, value: 4 },
    { id: 'dex', name: 'Dexterity', shortName: 'DEX', min: 2, max: 7, value: 4 },
    { id: 'awr', name: 'Awareness', shortName: 'AWR', min: 2, max: 7, value: 4 },
    { id: 'rsn', name: 'Reason', shortName: 'RSN', min: 2, max: 7, value: 4 },
    { id: 'prs', name: 'Presence', shortName: 'PRS', min: 2, max: 7, value: 4 },
    { id: 'luck', name: 'Luck', shortName: 'LUCK', min: 2, max: 7, value: 4 },
  ],
  saves: {
    allowProficiency: false,
    saveList: [
      {
        id: 'ref',
        name: 'Reflex Save',
        shortName: 'REF',
        min: 6,
        max: 16,
        value: 12,
        isProficient: false,
      },
      {
        id: 'end',
        name: 'Endure Save',
        shortName: 'END',
        min: 6,
        max: 16,
        value: 12,
        isProficient: false,
      },
      {
        id: 'wil',
        name: 'Will Save',
        shortName: 'WIL',
        min: 6,
        max: 16,
        value: 12,
        isProficient: false,
      },
    ],
  },
  resources: {
    primaryResources: [
      { id: 'hp', label: 'HP', max: 10, color: '#E74C3C', value: 10 },
      { id: 'mp', label: 'MANA', max: 4, color: '#3498DB', value: 4 },
      { id: 'luck', label: 'LUCK', max: 4, color: '#5e21c0ff', value: 4 },
      { id: 'study', label: 'STUDIED', color: '#21c02eff', value: 0 },
      { id: 'b_hp', label: 'Beast HP', max: 10, color: '#cc2e9dff', value: 10 },
    ],
    secondaryStats: [
      { id: 'armor', label: 'Armor', value: 0 },
      { id: 'spd', label: 'Speed', value: 30 },
      { id: 'fatigue', label: 'Fatigue', value: 0 },
    ],
  },
  skills: {
    allowProficiency: true,
    allowSkillRanks: true,
    grouping: 'none', // Change to 'attribute' or 'category' to see sections!
    skillList: [
      {
        id: 'arcana',
        name: 'Arcana',
        attribute: 'rsn',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'brawl',
        name: 'Brawl',
        attribute: 'mit',
        isCombatSkill: true,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'craft',
        name: 'Craft',
        attribute: 'rsn',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'detect',
        name: 'Detect',
        attribute: 'awr',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'finesse',
        name: 'Finesse',
        attribute: 'dex',
        isCombatSkill: true,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'influence',
        name: 'Influence',
        attribute: 'prs',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'leadership',
        name: 'Leadership',
        attribute: 'prs',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'medicine',
        name: 'Medicine',
        attribute: 'rsn',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'mysticism',
        name: 'Mysticism',
        attribute: 'awr',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'performance',
        name: 'Performance',
        attribute: 'prs',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'sneak',
        name: 'Sneak',
        attribute: 'dex',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'survival',
        name: 'Survival',
        attribute: 'awr',
        isCombatSkill: false,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'melee',
        name: 'Melee',
        attribute: 'mit',
        isCombatSkill: true,
        isProficient: false,
        rank: 16,
      },
      {
        id: 'ranged',
        name: 'Ranged',
        attribute: 'awr',
        isCombatSkill: true,
        isProficient: false,
        rank: 16,
      },
    ],
  },

  inventory: {
    trackWealth: true,
    trackEncumbrance: true,
    currencies: [
      { id: 'cp', name: 'Copper', isBase: true, exchange: 1, color: '#B08D57' },
      { id: 'sp', name: 'Silver', exchange: 100, color: '#6b7070ff' }, // 1sp = 100cp
      { id: 'gp', name: 'Gold', exchange: 10000, color: '#d1a906ff' }, // 1gp = 100sp = 10,000cp
    ],
  },
  spells: {
    spellTraits: [
      { id: 'dmgType', label: 'Damage Type', isImportant: true },
      { id: 'crit', label: 'Crit', isImportant: true },
    ],
  },
  alchemy: {
    alchemyTraits: [
      { id: 'value', label: 'Value', isImportant: true },
      { id: 'type', label: 'Type', isImportant: true },
      { id: 'slots', label: 'Slots', isImportant: false },
    ],
  },
  abilities: {
    labels: {
        ancestry: 'Innate', // Renames 'Ancestry' tab/type
        class: 'Class',       // Renames 'Class' tab/type
        manual: 'Perks'       // Renames 'General' tab/type to 'Perks'
    },
    abilityTraits: [
      //     { id: 'req', label: 'Prereq', isImportant: false }
    ],
  },
  combat: {
    showCombatSkills: true,
    weaponsUseDescription: false,
    armorUseDescription: false,
    weaponNameColumn: 'Weapon', 
    armorNameColumn: 'Type',

    weaponTraits: [
      { id: 'damage', label: 'Damage', sourceKey: 'Damage', isImportant: true },
      { id: 'range', label: 'Range', sourceKey: 'Range', isImportant: true },
      { id: 'grip', label: 'Grip', sourceKey: 'Grip', isImportant: false },
      { id: 'value', label: 'Value', sourceKey: 'Value', isImportant: false },
      { id: 'slots', label: 'Slots', sourceKey: 'Slots', isImportant: false },
      { id: 'properties', label: 'Properties', sourceKey: 'Properties', isImportant: true },
    ],
    armorTraits: [
      { id: 'rating', label: 'Rating', sourceKey: 'Rating', isImportant: true },
      { id: 'value', label: 'Value', sourceKey: 'Value', isImportant: false },
      { id: 'slots', label: 'Slots', sourceKey: 'Slots', isImportant: false },
      { id: 'might', label: 'Might', sourceKey: 'Might Req.', isImportant: false },
    ],
  },
  rest: [
    {
      id: 'lrest',
      label: 'Long Rest',
      desc: 'Take a shift of light or no activity. Consume 1 ration. Restore all HP, Mana, Luck. If HP is already max, remove 1 Fatigue',
    },
    {
      id: 'srest',
      label: 'Breather',
      desc: 'Once per Shift, you can eat a Ration and drink some water to regain HP equal to your Might.',
    },
  ],
  tabs: [
    { id: 'skills', label: 'Skills', isVisible: true },
    { id: 'combat', label: 'Combat', isVisible: true },
    { id: 'inventory', label: 'Inventory', isVisible: true },
    { id: 'alchemy', label: 'Alchemy', isVisible: 'calculateAlchemyTab' },
    { id: 'spells', label: 'Spells', isVisible: 'calculateSpellsTab' },
    { id: 'abilities', label: 'Abilities', isVisible: true },
    { id: 'companion', label: 'Companion', isVisible: 'calculateCompanionTab' },
    { id: 'notes', label: 'Notes', isVisible: true },
  ],
  tabExtras: {
    // Key matches the tab label, lowercase
    spells: [
      { id: 'spellsKnown', label: 'Spells Known', type: 'infoBox' },
      { id: 'castingSkill', label: 'Casting Skill', type: 'infoBox' },
      { id: 'maxManaPerCast', label: 'Max Mana / Cast', type: 'infoBox' },
    ],
    skills: [{ id: 'classSkills', label: 'Trained Skills', type: 'infoBox' }],
    alchemy: [
      { id: 'formulaeKnown', label: 'Formulae Known', type: 'infoBox' },
      { id: 'attackSkill', label: 'Attack Skill', type: 'infoBox' },
    ],
  },

  referenceData: {
    class: {
      label: 'Class',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: 'Alchemist',
          desc: 'Often sequestered in a lab, alchemists study the essence of creation. They are as curious as they are resourceful, and always have "just the thing for this."',
          action: 'Use (Craft & Attack)',
          move: 'Backline',
          startingPack: 'Alchemist or Assassin',
          keyStat: 'Reason',
          weapons: '-',
          skills: 'Craft and 4 others',
          manaLvl: 0,
          keySkill: 'Craft',
          abilities: [
            {
              name: 'Alchemy',
              level: 1,
              desc: 'You can attack with alchemical items using Craft. Formulae: Choose 4 alchemical items with a value no higher than (your Alchemist Level x 50s). You only need to provide 5s of materials to Craft these items and have Alchemy Tools equipped. You learn to Craft 1 other alchemical item this way every 2 Levels in this Class hereafter.',
              categories: ['passive', 'select'],
              selection: {
                type: 'multi',
                label: 'Choose 4 Formulae',
                count: 4,
                dataKey: 'spells', // Placeholder for alchemy items
                storeAs: 'formulae',
              },
            },
            {
              name: 'Catalyze',
              level: 1,
              desc: 'You gain the Deft Hands Perk, and you can Craft alchemical items with the Use Action.',
              grantsPerk: 'Deft Hands',
              categories: ['passive'],
            },
            {
              name: 'Eureka',
              level: 2,
              desc: 'You gain a Studied die when you Crit on a Craft Check.',
              categories: ['passive'],
            },
            {
              name: 'Potency',
              level: 4,
              desc: 'The damage and healing dice of your alchemical items can explode.',
              categories: ['passive'],
            },
            {
              name: 'Mix',
              level: 6,
              desc: 'You can take the Use Action to combine two alchemical items together, causing their effects to both occur when you Use the combined item. This combined item lasts for the Round, then goes inert.',
              categories: ['active'],
            },
            {
              name: 'Big Bang',
              level: 8,
              desc: 'You gain a d6 bonus to the damage and healing of your alchemical items, and they can explode on a roll of their two highest values.',
              categories: ['passive'],
            },
            {
              name: 'Prima Materia',
              level: 10,
              desc: 'Once per Day, you can use your Action or skip your Move to Craft an alchemical item with a value as high as 10g without materials.',
              categories: ['active'],
            },
          ],
        },
        {
          name: 'Barbarian',
          desc: "Primal warriors that fight with the power of unbridled anger. The legends speak of their kills almost as their own unique deeds, using the barbarian's name as a past-tense verb.",
          action: 'Attack (Melee)',
          move: 'Frontline',
          startingPack: 'Gladiator or Warrior',
          keyStat: 'Might',
          weapons: 'Melee',
          skills: 'Brawl and 3 from either Detect, Influence, Leadership, Mysticism, or Survival',
          manaLvl: 0,
          abilities: [
            {
              name: 'Rage',
              level: 1,
              desc: 'While Berserk and wearing Light Armor or no Armor, you reduce damage you take by 1 per damage die, and your attack damage dice are one size larger and can explode. Further, you can go Berserk after you take damage or as part of making an attack. You remain Berserk this way for 1 minute, unless you end it (no Action) or go Unconscious.',
              categories: ['active', 'passive'],
            },
            {
              name: 'Wrath',
              level: 1,
              desc: 'You gain the Interceptor Perk, and can make its attack against an Enemy that makes a Ranged Attack, Casts, or that damages you or an Ally.',
              grantsPerk: 'Interceptor',
              categories: ['passive'],
            },
            {
              name: 'Aggressor',
              level: 2,
              desc: "You have a 10 foot bonus to Speed during the first Round of Combat, and having 3 or more Fatigue doesn't prevent you from taking the Rush Action.",
              categories: ['passive'],
            },
            {
              name: 'Fearmonger',
              level: 4,
              desc: 'When you kill an Enemy, every Near Enemy with HD lower than your Level becomes Frightened until the end of your next Turn.',
              categories: ['passive'],
            },
            {
              name: 'Mindless Rancor',
              level: 6,
              desc: "You can't be Charmed, Confused, or compelled to act against your will.",
              categories: ['passive'],
            },
            {
              name: 'Bloodthirsty',
              level: 8,
              desc: 'Your attacks against Beings that are missing any HP are Favored, and you can sense them within Far as if by Blindsight.',
              categories: ['passive'],
            },
            {
              name: 'Rip and Tear',
              level: 10,
              desc: 'While Berserk, you reduce damage you take by 2 per damage die, rather than 1, and you gain a +1 bonus to each die of damage you deal.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Bard',
          desc: 'Heralds of the awe-inspiring beauty of creation. While the painter and sculptor decorate space, a Bard decorates time.',
          action: 'Virtuoso',
          move: 'Midline/Backline',
          startingPack: 'Musician',
          keyStat: 'Presence',
          weapons: '-',
          skills: 'Performance and 4 others',
          manaLvl: 0,
          abilities: [
            {
              name: 'Virtuoso',
              level: 1,
              desc: 'During Combat, you can use your Action or skip your Move to perform with a Musical Instrument you have Equipped. When you do, your Allies that can hear you gain Favor on certain rolls of your choice until your next Turn: Inspiration: Healing rolls (as d6 bonus), Resolve: Saves, Valor: Attack or Cast Checks',
              categories: ['active'],
            },
            {
              name: 'Well-Versed',
              level: 1,
              desc: 'You ignore Prerequisites for Perks, and take a Perk of your choice now.',
              categories: ['passive', 'select'],
              selection: {
                type: 'reference',
                dataKey: 'perks',
                label: 'Choose a Perk',
                storeAs: 'selectedPerk',
              },
            },
            {
              name: 'Song of Rest',
              level: 2,
              desc: "During a Breather while you aren't Incapacitated, you and your Allies gain a Studied die and regain additional HP equal to (your Presence + your Bard Level).",
              categories: ['passive'],
            },
            {
              name: 'Starstruck',
              level: 4,
              desc: 'When you perform Virtuoso, you can choose a Near Enemy who hears the performance and make a Performance Check. If you pass, you can choose one of the following Statuses that affects it for Cd4 Rounds: Berserk, Charmed, Confused, Frightened.',
              categories: ['active'],
            },
            {
              name: 'Bravado',
              level: 6,
              desc: "Your Will Saves can't be Hindered while you aren't Incapacitated, and you can ignore effects that rely on you hearing them to be affected (such as a banshee's scream).",
              categories: ['passive'],
            },
            {
              name: 'Awe-Inspiring',
              level: 8,
              desc: 'Your Virtuoso now grants two Favor.',
              categories: ['passive'],
            },
            {
              name: 'Encore',
              level: 10,
              desc: 'Your Starstruck Feature can now affect all Near Enemies.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Dancer',
          desc: 'Practitioners of the alluring art of dance. They have a flair for enlivening their audience, drawing attention, and giving awe-inspiring shows.',
          action: 'Step Up',
          move: 'Midline',
          startingPack: 'Courtesan or Musician',
          keyStat: 'Dexterity',
          weapons: '-',
          skills: 'Finesse and Performance, and 2 from either Brawl, Influence, or Sneak',
          manaLvl: 0,
          abilities: [
            {
              name: 'Fleet of Foot',
              level: 1,
              desc: 'You gain the Treads Lightly Perk, and the roll for you to Crit on Reflex Saves is reduced by an amount equal to (your Dancer Level divided by 4, round up).',
              grantsPerk: 'Treads Lightly',
              categories: ['passive'],
            },
            {
              name: 'Step Up',
              level: 1,
              desc: 'Once per Turn, you can use your Action to perform an enlivening dance. Doing so allows you to roll a second d20 on Reflex Saves until the start of your next Turn and use the higher result, and it gives one Ally of your choice that sees you a second Action this Turn.',
              categories: ['active'],
            },
            {
              name: 'Evasive',
              level: 2,
              desc: "While you aren't Incapacitated, you ignore Hinder on Reflex Saves and you ignore two of a Dodged attack's damage dice on a passed Save, rather than one.",
              categories: ['passive'],
            },
            {
              name: "Don't Stop Me Now",
              level: 4,
              desc: 'Your Speed is not affected by Difficult Terrain and you have Favor on Saves against being Paralyzed, Restrained, or moved.',
              categories: ['passive'],
            },
            {
              name: 'Choreographer',
              level: 6,
              desc: 'When you use your Step Up Feature, the Ally gains Favor on the first Check they make with the Action you give them, and you both gain a 10 foot bonus to Speed for the Round.',
              categories: ['passive'],
            },
            {
              name: 'Flash of Beauty',
              level: 8,
              desc: 'When you Crit on a Save, you can take two Actions, rather than one.',
              categories: ['passive'],
            },
            {
              name: 'Double Time',
              level: 10,
              desc: 'You can Target two Allies with your Step Up Feature, rather than one.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Druid',
          desc: 'Keepers of the wilderness, druids are mystics of nature that are adopted into beast-kind.',
          action: 'Cast or Beast Attacks',
          move: 'Midline',
          startingPack: 'Hermit',
          keyStat: 'Awareness',
          weapons: '-',
          skills: 'Mysticism, and 3 from either Brawl, Craft, Detect, Medicine, or Survival',
          manaLvl: 4,
          keySkill: 'Mysticism',
          abilities: [
            {
              name: 'Primal Mystic',
              level: 1,
              desc: 'You can Cast Spells using Mysticism. Spells: You learn 4 Spells, one of which must always be Polymorph. You learn 1 other Spell every 2 Levels in this Class hereafter. Mana: Your Maximum Mana is equal to (4 x your Druid Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Awareness + half your Druid Level, round up). You regain spent Mana when you Rest.',
              categories: ['passive'],
            },
            {
              name: 'Feral Shift',
              level: 1,
              desc: 'You get the Shapechanger Perk and you can take an Action granted by the Beast you turn into as a part of the Cast Action.',
              grantsPerk: 'Shapechanger',
              categories: ['passive'],
            },
            {
              name: 'Tempest Within',
              level: 2,
              desc: 'You reduce Cold, Fire, and Shock damage you take by (half your Druid Level) per damage die.',
              categories: ['passive'],
            },
            {
              name: 'Innervate',
              level: 4,
              desc: 'You can use your Action to give a Close Being some of your Mana, or to end one Status affecting it from either Charmed, Confused, Frightened, or Sickened. This can be yourself.',
              categories: ['active'],
            },
            {
              name: 'Ancient Growth',
              level: 6,
              desc: 'While you Focus on a Casting of Polymorph that only Targets yourself, you can Focus one additional Spell. Further, your attacks with Beasts you Polymorph into count as (+1) Relics. This bonus increases every 6 Druid Levels hereafter, to a max of (+3).',
              categories: ['passive'],
            },
            {
              name: 'Savagery',
              level: 8,
              desc: 'While you are polymorphed into a Beast, you have a +1 bonus to Armor.',
              categories: ['passive'],
            },
            {
              name: 'Force of Nature',
              level: 10,
              desc: 'If you are reduced to 0 HP, roll a d10. If the result is equal to or lower than your Awareness, you are instead at 1 HP.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Fighter',
          desc: 'Students of the art of violence. A fighter is defined by their skill with weapons, and large variety of martial techniques.',
          action: 'Attack',
          move: 'Flexible',
          startingPack: 'Gladiator or Knight or Warrior or Watchman',
          keyStat: 'Might or Awareness',
          weapons: 'Melee, Ranged',
          skills:
            'Brawl or Finesse, and 3 from either Brawl, Detect, Finesse, Leadership, or Sneak',
          manaLvl: 0,
          abilities: [
            {
              name: 'Fighting Style',
              level: 1,
              desc: 'You gain the Situational Awareness Perk and another Perk with the Melee or Ranged Training Prerequisite. You can ignore Stat prerequisites for this Perk.',
              grantsPerk: 'Situational Awareness',
              categories: ['passive', 'select'],
              selection: {
                type: 'reference',
                dataKey: 'perks', // TODO: Filter this list
                label: 'Choose Melee/Ranged Perk',
                storeAs: 'selectedPerk',
              },
            },
            {
              name: 'Valor',
              level: 1,
              desc: 'The roll required for you to Crit on Attack Checks, and Saves to Dodge or Block Attacks is reduced by 1, and is reduced by 1 more when you reach 4th and 8th Levels in this Class.',
              categories: ['passive'],
            },
            {
              name: 'Momentum',
              level: 2,
              desc: 'If you pass a Save against an attack, the next attack you make before the end of your next Turn is Favored.',
              categories: ['passive'],
            },
            {
              name: 'Muster for Battle',
              level: 6,
              desc: 'You have two Actions on your first Turn of Combat.',
              categories: ['passive'],
            },
            {
              name: 'Harrying',
              level: 10,
              desc: 'You can attack twice with the Attack Action, rather than just once.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Gunslinger',
          desc: 'Attitude and tenacity are as core to the gunslinger as ammo. They stare down challenges through iron sights, fortified by their inner grit.',
          action: 'Attack',
          move: 'Backline',
          startingPack: 'Bounty Hunter or Tinker',
          keyStat: 'Awareness',
          weapons: 'Ranged',
          skills: 'Detect, and 3 from either Brawl, Finesse, Influence, Sneak, or Survival',
          manaLvl: 0,
          abilities: [
            {
              name: 'Quick Draw',
              level: 1,
              desc: 'You gain the Marksmanship Perk. Further, when combat occurs, you can make one attack before the first Turn.',
              grantsPerk: 'Marksmanship',
              categories: ['passive'],
            },
            {
              name: 'Deadeye',
              level: 1,
              desc: "After you pass a Ranged Check, you Crit on subsequent Ranged attacks on a d20 roll 1 lower, but no lower than 17. This resets to 0 at the end of your Turn if you didn't pass a Ranged Check since your last Turn.",
              categories: ['passive'],
            },
            {
              name: 'Skeet Shooter',
              level: 2,
              desc: 'Once per Round, you can make a Ranged attack on an Off-Turn to Target a projectile from an attack you can see. If you pass, reduce the damage of the triggering attack by the damage you would deal with your attack. The projectile falls out of the air if reduced to 0.',
              categories: ['active'],
            },
            {
              name: 'Grit',
              level: 4,
              desc: 'When you Crit on a Ranged attack, the damage dice can explode.',
              categories: ['passive'],
            },
            {
              name: 'Devastator',
              level: 6,
              desc: 'When you reduce an Enemy to 0 HP, the roll on the d20 to Crit as per your Deadeye Feature is immediately set to 17.',
              categories: ['passive'],
            },
            {
              name: 'Bad Medicine',
              level: 8,
              desc: 'You deal an extra die of damage when you Crit with a Ranged Check.',
              categories: ['passive'],
            },
            {
              name: 'High Noon',
              level: 10,
              desc: 'Once per Turn, if you Crit on a Ranged Check, you can make one additional attack.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Hunter',
          desc: "Keepers of the old way, hunters are survival experts that specialize in exploiting their enemies' weaknesses.",
          action: 'Attack',
          move: 'Midline or Backline',
          startingPack: 'Scout or Warrior',
          keyStat: 'Awareness',
          weapons: 'Melee, Ranged',
          skills: 'Survival and 4 others',
          manaLvl: 0,
          abilities: [
            {
              name: "Hunter's Mark",
              level: 1,
              desc: 'You can mark a Being either when you attack it, or by skipping your Move if you can sense it. When you do, the following rules apply: You must Focus on the mark. When you make an attack against it, roll two d20s and use the highest for the Check.',
              categories: ['active', 'passive'],
            },
            {
              name: 'Survivalist',
              level: 1,
              desc: 'You gain the Padfoot Perk, you have Favor on Checks to track and navigate, and you can Forage while Traveling at a Normal Pace.',
              grantsPerk: 'Padfoot',
              categories: ['passive'],
            },
            {
              name: 'Rover',
              level: 2,
              desc: "Difficult Terrain doesn't impede your walking Speed, and you have Climb and Swim.",
              categories: ['passive'],
            },
            {
              name: 'Overwatch',
              level: 4,
              desc: "Your additional d20 for attacks with your Hunter's Mark also applies to your Saves provoked by the marked Target.",
              categories: ['passive'],
            },
            {
              name: 'Quarry',
              level: 6,
              desc: "You can sense Beings that are missing any HP within Far or that are marked by your Hunter's Mark as if by Blindsight.",
              categories: ['passive'],
            },
            {
              name: 'Lethal Precision',
              level: 8,
              desc: "You now roll three d20s with your Hunter's Mark and Overwatch Features and use the highest result of the three for the result.",
              categories: ['passive'],
            },
            {
              name: 'Apex Predator',
              level: 10,
              desc: "Damage dealt to the Target of your Hunter's Mark ignores Immune and 1 of its Armor.",
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Luminary',
          desc: 'Channelers of the magic of creation, luminaries are philosophers, muses, and healers of the people.',
          action: 'Cast',
          move: 'Midline/Backline',
          startingPack: 'Devout',
          keyStat: 'Awareness',
          weapons: '-',
          skills: 'Mysticism, and 3 from either Arcana, Detect, Influence, Leadership, or Medicine',
          manaLvl: 4,
          keySkill: 'Mysticism',
          abilities: [
            {
              name: 'Theurgy',
              level: 1,
              desc: 'You can Cast Spells using Mysticism. Spells: You learn 4 Spells, two of which must always be Life and Light. You learn 1 other Spell every 2 Luminary Levels hereafter. Mana: Your Maximum Mana is equal to (4 x your Luminary Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Awareness + half your Luminary Level, round up). You regain spent Mana when you Rest.',
              categories: ['passive'],
            },
            {
              name: 'Radiant Healer',
              level: 1,
              desc: 'You get the Assured Healer Perk, and the healing rolls of your Spells can also explode on their highest value.',
              grantsPerk: 'Assured Healer',
              categories: ['passive'],
            },
            {
              name: 'Overheal',
              level: 2,
              desc: "If you restore HP that exceeds the Being's Max HP, you can give the excess to yourself or a Being you can see.",
              categories: ['passive'],
            },
            {
              name: 'Ever-Cure',
              level: 4,
              desc: 'When you restore HP, you can end either a Charmed, Confused, Dazed, Frightened, or Sickened Status affecting the Target.',
              categories: ['passive'],
            },
            {
              name: 'Revivify',
              level: 6,
              desc: "You can revive a Being with the Life Spell if it has been dead for as long as 1 hour. If you die, you are revived automatically. Afterward, you can't be revived by this Feature for 1 day.",
              categories: ['passive'],
            },
            {
              name: 'Saving Grace',
              level: 8,
              desc: 'Your healing rolls can also explode on a 2.',
              categories: ['passive'],
            },
            {
              name: 'Life-Giver',
              level: 10,
              desc: "Beings you revive are revived at 4 Fatigue if their Fatigue was previously higher, and don't gain Fatigue from your Life Spell.",
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Magus',
          desc: 'Spellblades, gishes, arcane knights, and eldritch tricksters all. Magi are arcane specialists that blend magic and martial prowess.',
          action: 'Attack/Cast',
          move: 'Flexible',
          startingPack: 'Knight, Gladiator, or Warrior',
          keyStat: 'Reason',
          weapons: 'Melee',
          skills: 'Arcana, and 3 from either Brawl, Detect, Finesse, Influence, Mysticism, Sneak',
          manaLvl: 2,
          keySkill: 'Arcana',
          abilities: [
            {
              name: 'Spellstriker',
              level: 1,
              desc: 'You gain the Gish Perk and you can Cast Spells using Arcana. Spells: You learn 2 Spells, one of which must always be Ward. You learn 1 other Spell every 3 Magus Levels hereafter. Mana: Your Maximum Mana is equal to (2 x your Magus Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Reason + half your Magus Level, round up). You regain spent Mana when you Rest.',
              grantsPerk: 'Gish',
              categories: ['passive'],
            },
            {
              name: 'Esoteric Eye',
              level: 1,
              desc: 'If you can see a Target, you can use your Action or skip your Move to learn if any magic is currently affecting it. You can do so once per Shift, but you can spend 1 Mana to do so again.',
              categories: ['active'],
            },
            {
              name: 'Spell Parry',
              level: 2,
              desc: 'You can Block Casts that include you as a Target if it either calls for a Reflex Save or has a delivery of Touch or Remote. If you Crit to Block a Cast, you can dispel the effect.',
              categories: ['active'],
            },
            {
              name: 'Arcane Recall',
              level: 4,
              desc: "You can use your Action to open your esoteric eye of recall, allowing you to change one of your Spells Known that isn't Ward. You can't do so again until you Rest or take 1 Fatigue to do so.",
              categories: ['active'],
            },
            {
              name: 'Spell Surge',
              level: 6,
              desc: 'If you pass a Check to Block a Cast by 10 or more, you can reflect the Cast back at the Caster.',
              categories: ['passive'],
            },
            {
              name: 'Aegis Obscura',
              level: 8,
              desc: 'You and the Target of your Ward Spell have Allsight and take half damage from magic-based sources.',
              categories: ['passive'],
            },
            {
              name: 'Melchior',
              level: 10,
              desc: 'Your Spell Surge Feature now triggers if you roll 8 or more, rather than 10 or more.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Merchant',
          desc: 'May they be an appraiser of rare magic items, peddler of illicit substances, or bookkeeper for the court, merchants are masters of exchange.',
          action: 'Use',
          move: 'Flexible (skip to Use)',
          startingPack: 'Blacksmith, Cook, or Tinker',
          keyStat: 'Reason or Presence',
          weapons: '-',
          skills: 'Craft and Influence, and 3 others',
          manaLvl: 0,
          abilities: [
            {
              name: 'Gold Sink',
              level: 1,
              desc: "You gain the Deft Hands Perk, and can take the Use Action to place nonmagical valuables into a container and close it. You can then open that container to replace the valuables with an Item of equal or lesser value to the valuables placed in it. This Item can't be a Relic or similar magic item.",
              grantsPerk: 'Deft Hands',
              categories: ['active'],
            },
            {
              name: 'Deep Pockets',
              level: 1,
              desc: 'You have an extra number of Item Slots equal to (half your Merchant Level, round up).',
              categories: ['passive'],
            },
            {
              name: 'Bang for Your Buck',
              level: 2,
              desc: 'When you use an Item with limited uses, you can spend 1 Luck and roll a d10. If the result is lower than your remaining Luck, the Item is not expended.',
              categories: ['passive'],
            },
            {
              name: 'Bang for Your Buck (Upgrade)',
              level: 8,
              desc: 'When you become an 8th Level Merchant, the d10 is a d8.',
              categories: ['passive'],
            },
            {
              name: 'Diamond Hands',
              level: 4,
              desc: 'You can spend a Shift to remove one Power from a non-Fabled Relic or expend valuables in your possession of equal or higher value to the Power to add it to an Item.',
              categories: ['active'],
            },
            {
              name: 'Treasure Seeker',
              level: 6,
              desc: 'You can sense gold, gems, and Relics within Near as if by Telepathy. This sense is specific enough to tell you where they are, but not exact specifics about the Item(s).',
              categories: ['passive'],
            },
            {
              name: 'Top Shelf',
              level: 10,
              desc: 'Once per week, you can pull a Relic from your Gold Sink Feature with a value no higher than (your Merchant Level x 20g), otherwise obeying all the rules for using that Feature.',
              categories: ['active'],
            },
          ],
        },
        {
          name: 'Pugilist',
          desc: 'Brawlers of determination and swagger. An ascetic may dedicate themselves to a single focused blow, but a pugilist will break their fingers and keep punching with the bloody stump.',
          action: 'Attack (Brawl)',
          move: 'Frontline',
          startingPack: 'Brawler or Monk',
          keyStat: 'Might',
          weapons: '-',
          skills: 'Brawl, and 3 from either Detect, Finesse, Influence, Medicine, or Sneak',
          manaLvl: 0,
          abilities: [
            {
              name: 'Fisticuffs',
              level: 1,
              desc: 'While only using Brawl Weapons, you can use a d4 if the damage was previously lower and, once per Round, you can spend half your Speed to make a second attack rather than skip your Move. Additionally, if you have Favor on a Brawl Attack Check and hit a Target you could viably Grapple or Shove, you can choose to Grapple or Shove them.',
              categories: ['passive'],
            },
            {
              name: 'Rope-a-Dope',
              level: 1,
              desc: 'You gain the Check Hook Perk and can make two attacks with it, rather than one, if both attacks use Brawl Weapons.',
              grantsPerk: 'Check Hook',
              categories: ['passive'],
            },
            {
              name: 'Beat Rush',
              level: 2,
              desc: 'If you take the Rush Action, you can also make one attack with a Brawl Weapon that Action.',
              categories: ['active'],
            },
            {
              name: 'Prowess',
              level: 4,
              desc: 'If you pass a Save to Block, you ignore two of the highest rolled damage dice, rather than one.',
              categories: ['passive'],
            },
            {
              name: 'Haymaker',
              level: 6,
              desc: 'If you roll 10 over your Brawl Difficulty for a Brawl weapon attack, you can choose to cause the Target to be Dazed until your next Turn.',
              categories: ['passive'],
            },
            {
              name: 'Impact',
              level: 8,
              desc: 'You use a d6 for the damage die of your Brawl weapons.',
              categories: ['passive'],
            },
            {
              name: 'Hard Knocks',
              level: 10,
              desc: 'Your Haymaker Feature now triggers if you roll 8 or more, rather than 10 or more.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Revelator',
          desc: 'Oathsworn knights that hold an honorable vow that becomes its own sacred power. Revelators are warriors of radiance and justice.',
          action: 'Attack/Cast',
          move: 'Frontline',
          startingPack: 'Knight or Warrior',
          keyStat: 'Might, Presence',
          weapons: 'Melee',
          skills: 'Leadership, and 3 from either Brawl, Detect, Influence, or Mysticism',
          manaLvl: 2,
          keySkill: 'Leadership',
          abilities: [
            {
              name: 'Righteous',
              level: 1,
              desc: 'You gain the Gish Perk and can Cast Spells using Leadership. Spells: You learn 2 Spells, one of which must always be Exalt. You learn 1 other Spell every 3 Revelator Levels hereafter. Mana: Your Maximum Mana is equal to (2 x your Revelator Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Presence + half your Revelator Level, round up). You regain spent Mana when you Rest.',
              grantsPerk: 'Gish',
              categories: ['passive'],
            },
            {
              name: 'Selfless',
              level: 1,
              desc: "Once per Turn, when an Ally you can see takes damage, you can choose to take the damage instead. This can't be reduced in any way.",
              categories: ['active'],
            },
            {
              name: 'Lay on Hands',
              level: 2,
              desc: 'You can Touch a Being to restore (d6 + your Level) HP by using your Action or skipping your Move. You can do so twice, and regain spent uses after you Rest.',
              categories: ['active'],
            },
            {
              name: "Paragon's Aura",
              level: 4,
              desc: "It doesn't cost you Mana to Cast a Spell as a Close Aura, and you can Focus on a Spell as an Aura and one as Imbue at the same time.",
              categories: ['passive'],
            },
            {
              name: 'Divine Resolve',
              level: 6,
              desc: "You can't be Blinded, Paralyzed, or Sickened. Further, when you restore a Being's HP with your Lay on Hands Feature, they are cured of these Statuses as well.",
              categories: ['passive'],
            },
            {
              name: 'Holy Diver',
              level: 8,
              desc: 'If you take damage for an Ally with your Selfless Feature, your next attack before the end of your next Turn has Favor and adds your Presence to the damage.',
              categories: ['passive'],
            },
            {
              name: 'Sacrosanct',
              level: 10,
              desc: 'You have a +2 bonus to all Saves.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Rogue',
          desc: 'Back-alley urchins, gutterborn scum, shadow-born assassins. To hammers, every problem looks like a nail. Rogues are blades, and every problem is a throat.',
          action: 'Attack',
          move: 'Midline',
          startingPack: 'Assassin, Conman, Investigator, or Scout',
          keyStat: 'Dexterity or Awareness, Luck',
          weapons: 'Ranged',
          skills: 'Finesse and Sneak, and 3 others',
          manaLvl: 0,
          abilities: [
            {
              name: 'Sneak Attack',
              level: 1,
              desc: 'If your first attack on a Turn is Favored, it deals an extra d4 damage and ignores an amount of Armor equal to this number of extra dice. The number of extra d4s increases by 1 every 3 Rogue Levels hereafter.',
              categories: ['passive'],
            },
            {
              name: 'Infiltrator',
              level: 1,
              desc: 'You gain the Resourceful Perk, and you have Favor on Checks and Saves made to ambush and against traps that you are aware of.',
              grantsPerk: 'Resourceful',
              categories: ['passive'],
            },
            {
              name: 'Unflinching Luck',
              level: 2,
              desc: 'When you spend Luck to gain Favor on a Check, roll a d12. If the result is lower than your remaining Luck, the Luck is not spent. When you become an 8th Level Rogue, the d12 is a d10.',
              categories: ['passive'],
            },
            {
              name: 'Evasive',
              level: 4,
              desc: "Your Reflex Saves can't be Hindered while you aren't Incapacitated, and you ignore two of a Dodged attack's damage dice on a passed Save, rather than one.",
              categories: ['passive'],
            },
            {
              name: 'Lethal Weapon',
              level: 6,
              desc: 'Your Sneak Attack applies to any Favored attacks you make on a Turn, not just the first.',
              categories: ['passive'],
            },
            {
              name: 'Waylay',
              level: 10,
              desc: 'Once per Round, if you kill an Enemy during a Turn, you can immediately take one Action.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Sorcerer',
          desc: 'Arcanists given a precious gift of magical prowess, sorcerers can tap into their own inner reserves to provide more Mana for casting.',
          action: 'Cast',
          move: 'Backline',
          startingPack: 'Mage or Occultist',
          keyStat: 'Presence',
          weapons: '-',
          skills: 'Influence, and 3 from either Arcana, Brawl, Mysticism, or Performance',
          manaLvl: 4,
          abilities: [
            {
              name: 'Glamour',
              level: 1,
              desc: 'You can Cast Spells using Influence. Spells: You learn 4 Spells. You learn 1 other Spell every 2 Sorcerer Levels hereafter. Mana: Your Maximum Mana is equal to (4 x your Sorcerer Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Presence + half your Sorcerer Level, round up). You regain spent Mana when you Rest.',
              categories: ['passive'],
            },
            {
              name: 'Tap',
              level: 1,
              desc: 'You gain the Metamagic Perk. Further, when you Cast, you can reduce your Max HP to regain Mana equal to (2 x the reduction). This reduction ends when you Rest. If you die from this reduction, the Cast resolves before your death, and your body is vaporized.',
              grantsPerk: 'Metamagic',
              categories: ['active', 'passive'],
            },
            {
              name: 'Spell-Slinger',
              level: 2,
              desc: 'You Crit on Cast Checks on a roll of 19 to 20, and your Spells use a d8 damage die, rather than a d6.',
              categories: ['passive'],
            },
            {
              name: 'Quickening',
              level: 4,
              desc: 'You can skip your Move to Cast a Spell. No Mana can be spent on this Casting.',
              categories: ['active'],
            },
            {
              name: 'Arcane Anomaly',
              level: 6,
              desc: 'You reduce Magic damage you take by half.',
              categories: ['passive'],
            },
            {
              name: 'Spell Twinning',
              level: 8,
              desc: 'If you Cast the same Spell twice on a Turn, the second Cast Check is Favored.',
              categories: ['passive'],
            },
            {
              name: 'Overpowered',
              level: 10,
              desc: 'You Crit on Cast Checks on a roll of 18 to 20. Further, when you Cast, you can choose to gain 2 Fatigue. If you do, you regain Cd6 Mana at the start of your Turns, and you can spend as much Mana as you like to Cast.',
              categories: ['active', 'passive'],
            },
          ],
        },
        {
          name: 'Vanguard',
          desc: 'Terrifying sentinels of heavy metal armor that use shields to devastate Enemies. Vanguards are mobile bastions of fortitude and might.',
          action: 'Shove (Attack)',
          move: 'Frontline',
          startingPack: 'Sentinel',
          keyStat: 'Might',
          weapons: 'Melee',
          skills: 'Brawl and 3 from either Detect, Leadership, Medicine, or Survival',
          manaLvl: 0,
          abilities: [
            {
              name: 'Stalwart',
              level: 1,
              desc: 'You gain the Protector Perk and, when you take the Hold Action, you can use the held Action or Move as late as the end of your next Turn.',
              grantsPerk: 'Protector',
              categories: ['passive'],
            },
            {
              name: 'Guard',
              level: 1,
              desc: 'Once per Round, you can try to Shove a Close Target (no Action) when they become Close to you, or if you successfully Block their Attack.',
              categories: ['active'],
            },
            {
              name: 'Rampant Charge',
              level: 2,
              desc: "You can push Targets you Shove ahead of you while you Move during the same Turn, shoving it Prone when you stop or push it into an occupied space. If you push it into an occupied space, it deals your weapon's damage to the Target and whatever occupied the space.",
              categories: ['active'],
            },
            {
              name: 'Wall',
              level: 4,
              desc: 'You are considered Large for Shoves.',
              categories: ['passive'],
            },
            {
              name: 'Wall (Upgrade)',
              level: 8,
              desc: 'When you become an 8th Level Vanguard, you are considered Huge for Shoves.',
              categories: ['passive'],
            },
            {
              name: 'Unstoppable',
              level: 6,
              desc: 'If you use Rampant Charge and push a Being into another Being, you can make another shove attempt to push the additional Being ahead of you as well.',
              categories: ['passive'],
            },
            {
              name: 'Indestructible',
              level: 10,
              desc: "While you aren't Incapacitated and have an Armor Rating of 1 or more, you are Immune to Physical damage.",
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Witch',
          desc: 'Mediaries of magical secrets. One may become a witch through the whispers of a familiar or the favor of a being from beyond.',
          action: 'Cast',
          move: 'Backline',
          startingPack: 'Fortune Teller or Mage',
          keyStat: 'Awareness',
          weapons: '-',
          skills: 'Mysticism, and 3 from either Arcana, Craft, Medicine, or Survival',
          manaLvl: 4,
          abilities: [
            {
              name: 'Occultist',
              level: 1,
              desc: 'You gain a Perk with a prerequisite of being Trained with Mysticism, and you can Cast Spells using Mysticism. Spells: You learn 4 Spells. You learn 1 other Spell every 2 Witch Levels hereafter. Mana: Your Maximum Mana is equal to (4 x your Witch Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Awareness + half your Witch Level, round up). You regain spent Mana when you Rest.',
              categories: ['passive', 'select'],
              selection: {
                type: 'multi',
                label: 'Choose 1 Perk with Mysticism requirement',
                options: [
                  { id: 'perk', label: 'Perk', dataKey: 'perks' }, // TODO: Filter by Mysticism req
                ],
                storeAs: 'selections',
              },
            },
            {
              name: 'Hex',
              level: 1,
              desc: 'You can choose for the effects of a Spell you Cast (not the damage) to become continual for one of the Targets until you use this Feature on a different Target. This does not require your Focus. The number of Spells you can have as continual this way at the same time is equal to (half your Witch Level, round up).',
              categories: ['active', 'passive'],
            },
            {
              name: 'Ritualism',
              level: 2,
              desc: 'You can finish a Ritual that requires a Scene as an Action. You can only do so once per Shift.',
              categories: ['active'],
            },
            {
              name: 'Ritualism (Upgrade)',
              level: 10,
              desc: 'When you become a 10th Level Witch, you can do so twice per Shift.',
              categories: ['passive'],
            },
            {
              name: 'Things Betwixt',
              level: 4,
              desc: 'Once per Scene, you can use your Action or skip your Move to become invisible until your next Turn. This requires your Focus.',
              categories: ['active'],
            },
            {
              name: 'Coventry',
              level: 6,
              desc: 'You can Cast Spells that Near Allies can Cast.',
              categories: ['passive'],
            },
            {
              name: 'Widdershins',
              level: 8,
              desc: 'The Target of your Hex is Weak to damage you deal. This does not ignore Immunity. Further, your Spells ignore Status Immunities of the Target of your Hex.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Wizard',
          desc: 'Students of the arcane arts, researchers and developers of spells as academic pursuit.',
          action: 'Cast',
          move: 'Backline',
          startingPack: 'Astronomer or Mage',
          keyStat: 'Reason',
          weapons: '-',
          skills: 'Arcana, and 4 others',
          manaLvl: 4,
          abilities: [
            {
              name: 'Spellcaster',
              level: 1,
              desc: 'You can Cast Spells using Arcana. Spells: You learn 4 Spells. You learn 1 other Spell every 2 Wizard Levels hereafter. Mana: Your Maximum Mana is equal to (4 x your Wizard Level), and the highest amount of Mana you can spend to Cast a Spell is equal to (Reason + half your Wizard Level, round up). You regain spent Mana when you Rest or Study.',
              categories: ['passive'],
            },
            {
              name: 'Page Master',
              level: 1,
              desc: 'You gain the Bookworm Perk. Additionally, when you successfully Cast a Spell, you can spend one of your Studied dice and add it to the damage or healing roll.',
              grantsPerk: 'Bookworm',
              categories: ['passive'],
            },
            {
              name: 'Sculpt Spell',
              level: 2,
              desc: 'You pay 1 less Mana for Spell delivery.',
              categories: ['passive'],
            },
            {
              name: 'Manifold Mind',
              level: 4,
              desc: 'You can Focus on up to two Spells at the same time.',
              categories: ['passive'],
            },
            {
              name: 'Manifold Mind (Upgrade)',
              level: 8,
              desc: 'You can Focus on up to three Spells at the same time.',
              categories: ['passive'],
            },
            {
              name: 'Extracurricular',
              level: 6,
              desc: "When you Cast, you can spend a Studied die to cast any one Spell with that Casting, even if it isn't a Spell you know.",
              categories: ['active'],
            },
            {
              name: 'Archwizard',
              level: 10,
              desc: 'You pay 2 less Mana for Spell delivery.',
              categories: ['passive'],
            },
          ],
        },
      ],
    },
    ancestry: {
      label: 'Ancestry',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: 'Human',
          beingType: 'Humanlike',
          size: 'Medium',
          abilities: [
            {
              name: 'Knack',
              desc: 'You gain a Perk and a Training.',
              categories: ['select'],
              selection: {
                type: 'multi',
                label: 'Choose a Perk and a Training',
                options: [
                  { id: 'perk', label: 'Perk', dataKey: 'perks' },
                  { id: 'skill', label: 'Training', dataKey: 'skills' },
                ],
                storeAs: 'selections', // e.g., item.selections = { perk: '...', skill: '...' }
              },
            },
            {
              name: 'Strong Potential',
              desc: 'Increase one of your Stats by 1, but no higher than 7',
              categories: ['select'],
              selection: {
                type: 'reference',
                dataKey: 'attributes',
                label: 'Choose a Stat',
                storeAs: 'selectedStat',
              },
            },
          ],
        },
        {
          name: 'Dwarf',
          beingType: 'Humanlike',
          size: 'Medium',
          abilities: [
            { name: 'Darksight', desc: 'You are not Blinded by Dark.', categories: ['passive'] },
            {
              name: 'Sturdy',
              desc: 'You have a +1 bonus on Saves against being Frightened, Sickened, or Shoved.',
              categories: ['passive'],
            },
            {
              name: 'Tough',
              desc: 'You have a bonus to your max HP equal to your Level.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Elf',
          beingType: 'Fae',
          size: 'Medium',
          abilities: [
            {
              name: 'Ascendancy',
              desc: 'You are Trained in a Skill from either Arcana, Mysticism, Influence, or in Ranged Attacks.',
              categories: ['passive', 'select'],
              selection: {
                type: 'static',
                label: 'Choose a Training',
                options: ['Arcana', 'Mysticism', 'Influence', 'Ranged'],
                storeAs: 'selectedSkill',
              },
            },
            {
              name: 'Elven Eyes',
              desc: 'You have Favor on sight-based Detect Checks.',
              categories: ['passive'],
            },
            {
              name: 'Naturally Attuned',
              desc: 'You know a Spell and can Cast it with a Skill of your choice.',
              categories: ['passive', 'select'],
              selection: {
                type: 'multi',
                label: 'Choose a Spell and Skill',
                options: [
                  { id: 'spell', label: 'Spell', dataKey: 'spells' },
                  { id: 'skill', label: 'Skill', dataKey: 'skills' },
                ],
                storeAs: 'selections',
              },
            },
          ],
        },
        {
          name: 'Halfling',
          beingType: 'Humanlike',
          size: 'Medium',
          abilities: [
            {
              name: 'Nimble',
              desc: "You have a 5 ft bonus to Speed and ignore Hinder on Reflex Saves if you aren't Incapacitated.",
              categories: ['passive'],
            },
            {
              name: 'Squat',
              desc: 'You can move through areas occupied by other Beings.',
              categories: ['passive'],
            },
            {
              name: 'Tricksy',
              desc: 'When you regain Luck from a Rest, you gain 1 additional Luck.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Draken',
          beingType: 'Cryptid',
          size: 'Medium',
          abilities: [
            {
              name: 'Breath Attack',
              desc: "You can make a 15-foot Cone breath attack. When you do, make an Endure or Will Save. On a pass, this attack deals 2d6!. Afterward, you can't use this Ability until you Rest or take 1 Fatigue to do so again.",
              categories: ['active'],
            },
            {
              name: 'Scale',
              desc: 'You have a +1 bonus to Armor Rating.',
              categories: ['passive'],
            },
            {
              name: 'Draconic Resilience',
              desc: 'You take half damage from a source of your choice from either Acid, Cold, Fire, or Shock.',
              categories: ['passive', 'select'],
              selection: {
                type: 'static',
                label: 'Choose a Resilience',
                options: ['Acid', 'Cold', 'Fire', 'Shock'],
                storeAs: 'selectedResilience',
              },
            },
          ],
        },
        {
          name: 'Goblin',
          beingType: 'Cryptid',
          size: 'Medium',
          abilities: [
            { name: 'Darksight', desc: 'You are not Blinded by Dark.', categories: ['passive'] },
            {
              name: 'Nimble',
              desc: "You have a 5 ft bonus to Speed and ignore Hinder on Reflex Saves if you aren't Incapacitated.",
              categories: ['passive'],
            },
            {
              name: 'Scavenger',
              desc: 'You have Favor on Endure Saves against being Sickened.',
              categories: ['passive'],
            },
          ],
        },
        {
          name: 'Orc',
          beingType: 'Cryptid',
          size: 'Medium',
          abilities: [
            { name: 'Darksight', desc: 'You are not Blinded by Dark.', categories: ['passive'] },
            {
              name: 'Beefy',
              desc: 'You make Saves against being Grappled or Shoved with Favor, and have Favor on Checks to Grapple or Shove.',
              categories: ['passive'],
            },
            {
              name: 'Hulking',
              desc: 'You have a +2 bonus to Item Slots.',
              categories: ['passive'],
            },
          ],
        },
      ],
    },
    perks: {
      label: 'Perks',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: 'Abjurer',
          desc: 'While Focusing on Ward with another Being as the Target, you also gain the benefits of Ward.',
          req: { stat: '', trained: '', spell: 'Ward' },
          categories: ['passive'],
        },
        {
          name: 'Advancement',
          desc: 'Increase one of your Stats by 1 to a max of 7. You can take this Perk multiple times.',
          req: { stat: 'Chosen Stat <7', trained: '', spell: '' },
          categories: ['select'],
          selection: {
            type: 'reference',
            dataKey: 'attributes',
            label: 'Choose a Stat',
            storeAs: 'selectedStat',
          },
        },
        {
          name: 'Akimbo Trigger',
          desc: "Attacking a Close Target with a Ranged attack doesn't Hinder the Check, and you can Move up to half your Speed when you skip your Move to make an attack.",
          req: { stat: 'DEX 4+', trained: 'Ranged', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Ambusher',
          desc: "You have Favor on attacks to initiate a Combat and against Beings that haven't acted in that Combat.",
          req: { stat: 'AWR 4+', trained: 'Sneak', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Animal Companion',
          desc: 'If you spend a Shift taming and training a non-hostile Beast with a HD count no higher than half your Level, you can have it follow you as a companion. You control it by commanding it with your Action or by skipping your Move. Otherwise, it instinctually attacks your Enemies. It uses your Survival Difficulty for Checks. You can only have one such companion at a time.',
          req: { stat: 'PRS 4+', trained: 'Survival', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Arcane Artisan',
          desc: 'When you spend a Shift to Craft, you can spend Mana to supplement Materials at a rate of 5s per Mana spent.',
          req: { stat: '', trained: 'Craft', spell: 'Any' },
          categories: ['active'],
        },
        {
          name: 'Archaeologist',
          desc: "Checks and Saves you make against traps have Favor and, if you are subjected to a Curse, you can make a Will Save to instantly break the curse's hold on you.",
          req: { stat: 'RSN 4+', trained: 'Craft', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Assured Healer',
          desc: 'Healing rolls of your Spells explode on a 1.',
          req: { stat: '', trained: '', spell: 'Life' },
          categories: ['passive'],
        },
        {
          name: 'Athame',
          desc: 'You can perform a 10 minute Ritual with a dagger, making it your athame until you conduct this ritual again. Your athame is a Relic with the Loyalty Power, and it can be used as a Trinket.',
          req: { stat: '', trained: 'Arcana or Mysticism', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Bookworm',
          desc: 'You gain an extra Studied die when you Study. You can take this Perk multiple times.',
          req: { stat: 'RSN 4+', trained: '', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Botanical Mediciner',
          desc: "You can restore d6 HP to a willing Being during a Breather if you have herbs. If you do, you can also remove a Status from the Ally from either Blinded, Paralyzed, or Sickened. That Being can't be affected by this Ability for the rest of the Shift.",
          req: { stat: '', trained: 'Medicine & Survival', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Briar Healer',
          desc: 'The Target of your Life Spell gains a cloak of etheral thorns while you Focus on it, giving it +1 Armor and dealing d6 to any Being who damages them with a Melee Attack.',
          req: { stat: '', trained: '', spell: 'Life' },
          categories: ['passive'],
        },
        {
          name: 'Bully',
          desc: 'Checks you make to Grapple or Shove Targets that are smaller than you are Favored, and you can use them as a greatclub with the Brawl property that deals its damage to both the Target and itself on a hit. Your attacks with it count as maintaining the grapple.',
          req: { stat: 'MIT 4+', trained: 'Brawl', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Cardistry',
          desc: 'You can use a deck of cards as a Trinket and can make attacks with cards drawn from a deck using your Cast Skill. The Deck must be used as a 2H Grip Weapon to do so. It deals d4, and has the Finesse and Thrown properties. Cards used for an attack magically reappear in the deck.',
          req: { stat: 'DEX 4+', trained: '', spell: 'Any' },
          categories: ['passive'],
        },
        {
          name: 'Cat-like Reflexes',
          desc: 'You reduce any fall damage you take by half and, while you are Prone, you can stand up using only 5 feet of Speed.',
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Check Hook',
          desc: 'Once per Round, you can make one attack with a Brawl Weapon you have Equipped if a Close Enemy Moves or Attacks (no Action).',
          req: { stat: 'DEX 4+', trained: 'Brawl', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Chicanery',
          desc: "If you fail a Check, it doesn't alert Beings to your presence, or advance relevant Progress Clocks being tracked.",
          req: { stat: 'DEX 4+', trained: 'Sneak', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Combat Medic',
          desc: "As an Action, you can tend to a willing Being's injuries. Doing so removes the Sickened Status if they have it and they regain (d6 + your Reason) HP. That Being can't be affected by this Ability for the rest of the Shift.",
          req: { stat: 'RSN 4+', trained: 'Medicine', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Deft Hands',
          desc: 'You can skip your Move to take the Use Action.',
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Diplomat',
          desc: 'You have Favor on Leadership Checks to negotiate and parley if you have not dealt damage to the Target in the last minute.',
          req: { stat: 'PRS 4+', trained: 'Leadership', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Drunken Master',
          desc: '1H Crude Weapons have the Finesse property for you.',
          req: { stat: '', trained: 'Brawl & Finesse', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Duelist',
          desc: 'While Dual-Wielding, you can Move up to half your Speed when you skip your Move to make an attack, and you Dodge attacks with Favor if you and the attacker are the only Beings Close to each other.',
          req: { stat: 'DEX 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Endless Stamina',
          desc: "Fatigue doesn't prevent you from taking the Rush Action and, once per day, you can remove 1 Fatigue during a Breather.",
          req: { stat: 'MIT 4+', trained: 'Brawl', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Extrovert',
          desc: 'Once per Day, you gain a Studied die if you meet a new friendly person.',
          req: { stat: 'PRS 4+', trained: 'Influence', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Fallaway Reverse',
          desc: 'If you Crit to Dodge a Melee Attack, the attacker falls Prone.',
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Familiar',
          desc: 'You can perform a 10 minute Ritual to conjure a familiar, a loyal Ally to you that you control. The familiar can be any Small Being with HD: 1. It uses your Cast Skill for Checks and Saves, and you can Cast Spells using the familiar as a conduit for your Magic. If you do, you can deliver the Spell from the familiar as if it were originating from you. The familiar is banished when it drops to 0 HP or if you conduct this Ritual again to create another familiar.',
          req: { stat: '', trained: 'Arcana or Mysticism', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Full Swing',
          desc: 'When you make a Melee Attack Check and roll 10 above your Melee Difficulty, you can choose to push the Target as if you had shoved them if they are no more than one size larger than you.',
          req: { stat: 'MIT 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Gish',
          desc: 'You can use Weapons as trinkets to Cast and, when you Cast with a Delivery of Imbue on a Weapon you have Equipped, you can make an attack with the weapon with the same Action.',
          req: { stat: '', trained: 'Melee or Ranged', spell: 'Any' },
          categories: ['passive'],
        },
        {
          name: 'Grim Harvest',
          desc: 'When one of your Spells kills an Enemy that is not an Artificial or Undead, you regain HP equal to the damage of the Spell.',
          req: { stat: '', trained: '', spell: 'Raise' },
          categories: ['passive'],
        },
        {
          name: 'Guardian Angel',
          desc: 'Once per Round, if one of your Allies is Targeted by an Enemy, you can spend 1 Luck to make an attack against that Enemy. If you hit, your Ally has Favor on any Save forced by that Enemy this Turn.',
          req: { stat: 'AWR 4+', trained: 'Melee or Ranged', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Harmonic Resonance',
          desc: "You can use a Musical Instrument as a Trinket. When you do, you can Cast with a delivery of Aura or Cone if you otherwise couldn't, and you spend 1 less Mana on Aura and Cone delivery. This Casting still creates sound.",
          req: { stat: '', trained: 'Performance', spell: 'Any' },
          categories: ['passive'],
        },
        {
          name: 'Heavy Arms',
          desc: 'While you have a weapon held as 2H Grip, its damage rolls explode on a 1. For the purpose of this Perk, Fist Grip counts as 2H Grip.',
          req: { stat: 'MIT 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Heightened Cognition',
          desc: 'You can spend a Studied die to pass a Detect, Mysticism, or Survival Check you fail.',
          req: { stat: 'AWR 7', trained: '', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Heightened Magnetism',
          desc: 'You can spend a Luck to pass an Influence, Leadership, or Performance Check you fail.',
          req: { stat: 'PRS 7', trained: '', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Heightened Reason',
          desc: 'You can spend a Studied die to pass an Arcana, Craft, or Medicine Check you fail.',
          req: { stat: 'RSN 7', trained: '', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Ice Knife',
          desc: 'Ice Objects you create with Freeze last for up to 1 minute without requiring Focus.',
          req: { stat: '', trained: '', spell: 'Freeze' },
          categories: ['passive'],
        },
        {
          name: 'Impersonator',
          desc: 'You can unerringly imitate the voice of any Humanlike you have heard speak.',
          req: { stat: 'PRS 4+', trained: 'Influence', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Infesting Burst',
          desc: 'When you create an Undead with Raise, you can choose to raise them up as a Boomer.',
          req: { stat: '', trained: '', spell: 'Raise' },
          categories: ['passive'],
        },
        {
          name: 'Infravision',
          desc: 'You gain Darksight.',
          req: { stat: 'AWR 4+', trained: 'Detect', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Inspiring Presence',
          desc: 'If any of your Allies are Berserk, Charmed, Confused, or Frightened by an effect that ends on a Countdown die, you can use your Action to attempt to rally them and make a Leadership Check. If you pass, the Countdown die for the effect decreases by 1 size.',
          req: { stat: 'PRS 4+', trained: 'Leadership', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Interceptor',
          desc: 'Once per Round, you can make one attack on an Off-Turn against a Close Enemy that begins to Move out of your reach.',
          req: { stat: 'AWR 4+', trained: 'Melee', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Knife Juggler',
          desc: 'You treat 1H Thrown Weapons as 0 Slot for occupying your Item Slots, and can draw one as part of an attack with it.',
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Limit Break',
          desc: "Once per Combat, when you are dropped below half HP and aren't Fatigued, you can take another Action on your next Turn.",
          req: { stat: 'MIT 7', trained: '', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Mage Slayer',
          desc: 'When you damage a Focusing Being, the damage rolls can explode and, if the result of your d20 roll on the Check is 10 or higher than your Difficulty, the Focus ends.',
          req: { stat: '', trained: 'Arcana or Mysticism', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Magical Secret',
          desc: 'Choose a Spell. You learn the Spell and can Cast it using a Skill of your choice. You can take this Perk multiple times.',
          req: { stat: '', trained: 'Arcana, Influence, or Mysticism', spell: '' },
          categories: ['passive', 'select'],
          selection: {
            type: 'multi',
            label: 'Choose a Spell and Skill',
            options: [
              { id: 'spell', label: 'Spell', dataKey: 'spells' },
              { id: 'skill', label: 'Casting Skill', dataKey: 'skills' }, // TODO: Filter to casting skills
            ],
            storeAs: 'selections',
          },
        },
        {
          name: 'Marksmanship',
          desc: 'The damage dice for your Ranged Weapon attacks are one size larger.',
          req: { stat: 'AWR 7', trained: 'Ranged', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Master Artisan',
          desc: 'When you spend a Shift to Craft, it puts two Shifts worth of work towards making the Item, rather than one.',
          req: { stat: 'RSN 4+', trained: 'Craft', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Master Breaker',
          desc: "If you fail a Finesse Check to pick a lock, your lockpick isn't broken and you make Saves against traps it triggers with Favor.",
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Master Chef',
          desc: 'During a Scene where you have cooking tools, you can cook meals using 5s worth of Materials. Doing so makes d6+1 rations which restore d6 HP to anyone who eats one as part of a Breather. They function as normal rations after a Shift.',
          req: { stat: 'PRS 4+', trained: 'Survival', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Medium',
          desc: 'You can conduct a 10 minute Ritual to ask up to 3 questions from the GM which can only be answered with a "yes" or "no." The Fates are the source of the information, and will answer these questions truthfully (if possible). Afterward, you can\'t conduct this Ritual until you complete a Quest.',
          req: { stat: 'AWR 4+', trained: 'Mysticism', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Mesmer',
          desc: 'If you pass a Cast Check by 10 or more to cause a Target to be Charmed or Frightened, you can also cause it to act in one of the following ways in a manner of your choice on its next Turn: Move up to half its Speed. Attack a Target (it can attack itself). Drop or pick up an Item.',
          req: { stat: '', trained: '', spell: 'Charm' },
          categories: ['passive'],
        },
        {
          name: 'Metamagic',
          desc: 'The Maximum Mana you can spend on a Spell increases by 1. You can take this Perk multiple times.',
          req: { stat: 'Maximum Mana 7+', trained: '', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Mithridatism',
          desc: 'Your Saves against Sickened are Favored, and you reduce Poison-based damage you take by 2 per die of the effect.',
          req: { stat: 'MIT 4+', trained: 'Medicine', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Moonlight Sonata',
          desc: 'You can cause for the light shed by your Spells to be Moonlight.',
          req: { stat: '', trained: '', spell: 'Light' },
          categories: ['passive'],
        },
        {
          name: 'Mounted Combatant',
          desc: 'Any Check you make to avoid falling off a mount is Favored, and you can wield Weapons with the Versatile Grip as 1H while riding a mount and get the benefits of them being wielded in both hands.',
          req: { stat: 'MIT 4+', trained: 'Survival', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Necromancer',
          desc: 'When you Focus on Raise, you can choose an Undead you control. The Target regains HP equal to (half your Level).',
          req: { stat: '', trained: '', spell: 'Raise' },
          categories: ['active'],
        },
        {
          name: 'New Training',
          desc: 'You gain a Training. You can take this Perk multiple times.',
          req: { stat: '', trained: '', spell: '' },
          categories: ['passive', 'select'],
          selection: {
            type: 'reference',
            dataKey: 'skills',
            label: 'Choose a Skill',
            storeAs: 'selectedSkill',
          },
        },
        {
          name: 'Owl-Blasted',
          desc: 'If you spend Mana to attempt to cause a Being to be Charmed and the Check fails, you regain d4 Mana that was spent on the Casting.',
          req: { stat: '', trained: '', spell: 'Charm' },
          categories: ['passive'],
        },
        {
          name: 'Pack Mule',
          desc: 'You gain +2 Item Slots. You can take this Perk multiple Times.',
          req: { stat: 'MIT 4+', trained: 'Brawl', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Padfoot',
          desc: 'Once per Day, you gain a Studied die when you Travel 6 miles or more.',
          req: { stat: 'AWR 4+', trained: 'Survival', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Panache',
          desc: 'If you hit an Enemy with a Melee attack, the next Save you make against an attack before the start of your next Turn is Favored.',
          req: { stat: 'DEX 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Patience',
          desc: 'When you Hold to Attack, your next Endure Save to Block before your next Turn is Favored.',
          req: { stat: 'MIT 4+', trained: 'Detect', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Peerless Athlete',
          desc: 'You can stand from Prone at the start of your Turn (no Action), and you can Rush and Jump with the same Action.',
          req: { stat: 'MIT 4+', trained: 'Brawl', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Perfect Parry',
          desc: 'If you Crit to Block an attack, the attacker is Vulnerable until the end of your next Turn.',
          req: { stat: 'MIT 4+', trained: 'Brawl or Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Poisoner',
          desc: 'You can coat your Equipped Weapon with a poison when you attack with it.',
          req: { stat: 'DEX 4+', trained: 'Finesse', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Primordial Summoner',
          desc: 'You can conduct a 10 minute Ritual to conjure a Primordial with Hit Dice no higher than (half your Level, round up). It obeys your commands, which you can issue as an Action or by skipping your Move. Otherwise, it attacks your Enemies using your Cast Skill for its Checks and Saves. If you use this Feature to conjure another Primordial, the previous one is banished.',
          req: { stat: '', trained: 'Arcana or Mysticism', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Protector',
          desc: 'You can Block on behalf of an Ally that fails their Save against the attack of an Enemy that is Close to you.',
          req: { stat: 'MIT 4+', trained: 'Melee', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Provoker',
          desc: "You can use your Action to intimidate or otherwise goad an Enemy that can see or hear you. When you do, your Allies make all Saves provoked by that Enemy's Attacks with Favor until the start of your Group's next Turn.",
          req: { stat: 'PRS 4+', trained: 'Influence', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Rally',
          desc: 'Once per Shift, you can give an inspirational speech, or otherwise boost the morale of your Allies. Doing so requires an Action and grants them all 1 Luck and ends a Status affecting them from either Charmed or Frightened.',
          req: { stat: 'PRS 4+', trained: 'Leadership', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Re-Animator',
          desc: 'You can perform a 10 minute Ritual with the corpse of a non-Artificial or Undead Being with HD no higher than your Level, raising it as an Undead as per the Raise Spell. It is under your control for one Shift, or until you perform this Ritual again. You can command it during your Turn (no Action), and it uses your Craft Skill for Checks it makes.',
          req: { stat: '', trained: 'Craft & either Arcana or Mysticism', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Resourceful',
          desc: 'You can spend 1 Luck to recall having packed an Item in your inventory with a value as high as 50s. It doesn\'t "appear," it was always there.',
          req: { stat: 'LUK 4+', trained: 'Craft', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Sage',
          desc: 'As an Action, you can grant an Ally one of your Studied Dice if they can see or hear you.',
          req: { stat: 'RSN 4+', trained: '', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Salbenist',
          desc: "You can perform a 10 minute Ritual with a Weapon and an oil. Upon concluding the Ritual, you gain the following benefits until you perform it again: You can attack with it using Craft. You can will the absorbed oil to coat it on your Turn (no Action). This doesn't consume it, and it remains coated until you dismiss it, it leaves your hand, or until it is coated it with another oil.",
          req: { stat: '', trained: 'Craft & Mysticism', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Scout',
          desc: 'Your Survival Checks to Navigate during Travel have Favor and, if you choose to Hunt, you can roll for the discovered game twice and use the roll of your choice.',
          req: { stat: '', trained: 'Detect & Survival', spell: '' },
          categories: ['passive'],
        },
        {
          name: "Scrapper's Delight",
          desc: 'You can conduct a 10 minute Ritual to magically break down an unsecured Item you touch throughout the ritual. The Item must be nonmagical, it must have a value of at least 5s, and can occupy no more than 2 Slots. The Item becomes raw materials of a value equal to 5s per 1 Slot it occupies of its original form.',
          req: { stat: '', trained: 'Arcana & Craft', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Second Wind',
          desc: 'Once per Combat, you can use your Action or skip your Move to regain (d6+Might) HP.',
          req: { stat: 'MIT 4+', trained: 'Brawl', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Secret of Mana',
          desc: 'You gain 1 Mana per Level you have, and gain 1 Mana each time you gain a Level. You can take this Perk multiple times.',
          req: { stat: '', trained: '', spell: 'Any' },
          categories: ['passive'],
        },
        {
          name: 'Sentinel',
          desc: "Enemies you hit with a Melee Attack can't Move for the rest of the Turn.",
          req: { stat: 'MIT 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Shapechanger',
          desc: "When you are a Target of your Polymorph Spell, you use your Cast Skill for its Actions, and it doesn't cost you Mana to Focus on it as per the Spell's description.",
          req: { stat: '', trained: '', spell: 'Polymorph' },
          categories: ['passive'],
        },
        {
          name: 'Sharpshooter',
          desc: 'You can skip your Move to reduce the roll you need to Crit on a Ranged attack this Turn by 1.',
          req: { stat: 'AWR 7', trained: 'Ranged', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Singer',
          desc: 'You can use your voice as a Musical Instrument. If you are capable of singing, you are considered to have a Musical Instrument Equipped.',
          req: { stat: 'PRS 4+', trained: 'Performance', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Situational Awareness',
          desc: "You have Favor on Checks against surprise, and being flanked doesn't Hinder your Saves.",
          req: { stat: 'AWR 4+', trained: 'Detect', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Sixth Sense',
          desc: 'You ignore the Blinded Status for sight-based Checks and Saves.',
          req: { stat: 'AWR 6+', trained: 'Detect', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Skirmisher',
          desc: 'While you have Light Armor or no armor Equipped, you have a 5 foot bonus to Speed.',
          req: { stat: 'DEX 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Smooth Talker',
          desc: 'Once per Scene, if you fail an Influence Check made to interact with a Being who understands you, you can reroll it.',
          req: { stat: 'PRS 4+', trained: 'Influence', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Snareroot Trapper',
          desc: 'You can Cast Sprout with a Glyph delivery for no additional Mana and without Focusing. You can have one Casting of Sprout active this way.',
          req: { stat: '', trained: '', spell: 'Sprout' },
          categories: ['passive'],
        },
        {
          name: 'Solar Flare',
          desc: 'You can cause the light shed by Spells you Cast to be Sunlight.',
          req: { stat: '', trained: '', spell: 'Light' },
          categories: ['passive'],
        },
        {
          name: 'Spin-to-Win',
          desc: 'When you attack with a Melee Cleave weapon, you can deal half its damage to any viable Targets, rather than just one extra Being.',
          req: { stat: 'MIT 4+', trained: 'Melee', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Steady Aim',
          desc: "You ignore Hinder on Ranged Weapon attacks if you can see the Target, and have Favor on Ranged Checks against Targets who haven't moved since the end of your last Turn.",
          req: { stat: '', trained: 'Detect & Ranged', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Storm Raiser',
          desc: 'Once per Day, you can perform a 10 minute Ritual to change the weather in the surrounding 1-mile radius. This change is strong enough to cause or end heavy storms.',
          req: { stat: 'AWR 4+', trained: 'Mysticism', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Strategist',
          desc: "Your attacks against Targets that are Close to at least one of your Allies are Favored if that Ally isn't Incapacitated.",
          req: { stat: 'AWR 4+', trained: 'Leadership', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Tactician',
          desc: "You can use your Action or skip your Move to issue an order, choosing from the following list. The benefits of a command you issue last for the Combat or until you issue another order: Attack: Declare a Target Enemy. Attack and Cast Checks against it ignore Hinder. Defend: You and your Allies' Saves against attacks can't be Hindered. Retreat: Your Allies that use their Action to Rush and end their Turn further away from any Enemies than they started have Favor on Saves against attacks that Round.",
          req: { stat: 'RSN 4+', trained: 'Leadership', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Telepath',
          desc: "While you aren't Unconscious, you can communicate with any Being you can see through Telepathy by Focusing on this Ability.",
          req: { stat: 'RSN 7', trained: '', spell: '' },
          categories: ['active', 'passive'],
        },
        {
          name: 'Tough',
          desc: 'Your Max HP increases by an amount equal to your current Level, and increases by 1 additional point each time you gain a Level. You can take this Perk multiple times.',
          req: { stat: 'MIT 7', trained: '', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Transvection',
          desc: 'If you Cast Levitate to give an Item of 2 Slots or less a Fly Speed of 30 ft., you do not need to Focus on that Cast. It remains Imbued until you Imbue another Item this way.',
          req: { stat: '', trained: '', spell: 'Levitate' },
          categories: ['passive'],
        },
        {
          name: 'Treads Lightly',
          desc: "Your Speed isn't impeded by nonmagical Difficult Terrain, and you don't trigger traps by walking on them.",
          req: { stat: 'DEX 4+', trained: '', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Unfailing Guidance',
          desc: 'If the Target of your Guide Spell forces one of your Allies to make a Hindered Save, the Hinder is ignored if the Ally can see you.',
          req: { stat: '', trained: '', spell: 'Guide' },
          categories: ['passive'],
        },
        {
          name: 'Ungarmax',
          desc: 'Allies you cause to be Berserk with Apoplex gain a +1 bonus to each damage die used for their attacks.',
          req: { stat: '', trained: '', spell: 'Apoplex' },
          categories: ['passive'],
        },
        {
          name: 'Vehement Magic',
          desc: 'Damage rolls from Spells you Cast explode on a roll of 1.',
          req: { stat: '', trained: '', spell: 'Any' },
          categories: ['passive'],
        },
        {
          name: 'Vigilance',
          desc: "You don't need to sleep to gain the benefits of a Rest, but you can't remove Fatigue without normal Rest.",
          req: { stat: 'MIT 4+', trained: 'Detect', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Vituperation',
          desc: "You can use your Action or skip your Move to rebuke an Enemy, and make an Influence Check with a penalty equal to the Target's Morale. If you pass, that Enemy is Vulnerable until your next Turn or until it deals damage.",
          req: { stat: 'PRS 4+', trained: 'Influence', spell: '' },
          categories: ['active'],
        },
        {
          name: 'Wander the Wooded',
          desc: "Natural Difficult Terrain doesn't impede your Speed, and Saves you make against natural hazards (such as avalanches or extreme heat) are Favored.",
          req: { stat: 'DEX 4+', trained: 'Survival', spell: '' },
          categories: ['passive'],
        },
        {
          name: 'Water Walker',
          desc: "While you aren't Incapacitated, you can walk on water.",
          req: { stat: '', trained: '', spell: 'Aqua' },
          categories: ['passive'],
        },
        {
          name: 'Witchsight',
          desc: "You make Checks against illusions with Favor and you can see Invisible Beings if you aren't otherwise Blinded.",
          req: { stat: 'AWR 4+', trained: 'Arcana or Mysticism', spell: '' },
          categories: ['passive'],
        },
      ],
    },
    spells: {
      label: 'Spells',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: 'Adhere',
          desc: "The Target is covered in sticky slime for the duration, causing the Area out to Close around it to be Difficult Terrain. Targeted Beings are considered Vulnerable for the purpose of ending the Restrained Status. Targeted Objects are secured to whatever they are in contact with or the next thing it contacts in the duration. A Being with Might or HD equal to or lower than your Level can't move the Object. You can increase your effective Level for the casting by spending additional Mana, increasing it by 1 per Mana spent to do so.",
          damage_type: 'Acid',
          crit: '',
        },
        {
          name: 'Amplify',
          desc: "Any sound from the Target is amplified tenfold for the duration. During this time, Targets can't surprise others and all Checks to find them based on the sounds they make are Favored.",
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Animate',
          desc: "You animate an Item that occupies no more than 1 Slot in the Area or carried by the Target. For the duration, the Item gains a Speed of 30' (Fly), and uses the Object Armor & HP rules for its Stats. It obeys your commands, which you can issue when you Focus on this Spell. If it is a Weapon, it can make Attacks using your Cast Skill.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Apoplex',
          desc: 'The Target is Berserked for the duration.',
          damage_type: 'Fire',
          crit: 'Duration is continual.',
        },
        {
          name: 'Aqua',
          desc: "This Spell can create and destroy fresh water. Area: The space within is emptied or filled with water. If the Area is occupied by a Being, this requires a Cast Check. You choose if this water remains or dries up after the duration. Target: This can push an Item that occupies 1 or less Slots, or a Being with Level or HD 1 or lower. You can increase this number by spending additional Mana on the Cast, increasing it by 1 per Mana spent to do so. Distance: This pushes the Target 5', and you can increase the distance pushed by spending Mana, increasing the distance by 5' per Mana spent to do so.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Babble',
          desc: 'When the Check passes, and each time you Focus on the Cast for the duration, you can cause the Target to loudly and coherently repeat everything you mentally command them to. They are otherwise mute.',
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Beast',
          desc: 'You call forth a Beast or Beasts that can fit in the Area or nearest open space to the Target. They remain for the duration and can have a cumulative HD total count no higher than half your Level (minimum 1). You must spend 1 Mana each Turn you Focus on this Spell after the Casting. You can choose to let the Beasts act independently, or to command them when you Focus. They use your Cast Skill for any Check they make.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Bless',
          desc: 'For the duration, Targeted Objects count as Silvered, and Targeted Beings of your choice have a d4 bonus to Saves. Further, if the Target is freestanding water, it permanently becomes holy water.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Blink',
          desc: "The Target can skip their Move to teleport to an empty space they can see within Near. They can teleport through space occupied by other Beings, but can't teleport through spaces they couldn't otherwise Move through.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Burn',
          desc: "If the Target isn't immune to Fire, they are Burning (Cd4, or until it is doused). This Burning Status does not require Focus.",
          damage_type: 'Fire',
          crit: 'The Cd4 instead starts at a Cd6.',
        },
        {
          name: 'Charm',
          desc: 'Enthrallment keeps the Target Charmed for the duration, ending early if it takes damage or if you Cast this Spell again.',
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Color',
          desc: 'For the duration, Targeted Beings are Blinded and Objects are changed in color.',
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Confuse',
          desc: 'The Target is Confused for the duration.',
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Control',
          desc: "Targeted Objects can be manipulated in small ways, such as flipping a lever or tipping a glass over. This magic can't lift an Object. Targeted Beings become Charmed and obey your commands for the duration. This Spell automatically fails if the Target's Level or HD are equal to or higher than your Level, and it automatically ends if you command it to cause harm to itself. You can spend Mana to increase your effective Level for the Casting by 1 per Mana spent to do.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Cure',
          desc: 'If the Target is Blinded or Sickened, the Status ends and they are immune to these Statuses for the duration.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Disintegrate',
          desc: 'A nonmagical, non-metal Target of 1 or fewer Slots is destroyed. The Slots of the Target can increase by spending Mana, increasing by 1 per Mana spent to do so. Any Target that is reduced to 0 HP or destroyed by this Spell is reduced to ash.',
          damage_type: 'Shock',
          crit: '',
        },
        {
          name: 'Dispel',
          desc: 'You suspend a magic effect for the duration, treating it as an unwilling Target.',
          damage_type: '',
          crit: "The effect is completely dispelled if it is not a Relic's Power.",
        },
        {
          name: 'Enchant',
          desc: 'An Item that is a Target or equipped by the Target is considered a Relic for the duration. Additionally, you can grant the Item the Relic Power of Bonus for this time by spending additional Mana per Item granted this Power when you Cast this Spell (+1: 5 Mana, +2: 10 Mana, +3: 15 Mana).',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Enflesh',
          desc: 'Targeted, non-Relic fabric, stone, metal, or wood is turned to hair, tissue, and bone for the duration. Alternatively, if the Target is turned to stone through a curse or magic, the effect ends.',
          damage_type: 'Acid',
          crit: 'Duration is continual.',
        },
        {
          name: 'Erupt',
          desc: 'Magma coats the nearest surface to the Target for the duration (minimum 5-foot square), causing it to be Difficult Terrain that deals d6 first time a Being enters the Area on a Turn and when it ends its Turn in the Area.',
          damage_type: 'Fire',
          crit: 'Targets Burning (Cd4 while in the Area).',
        },
        {
          name: 'Exalt',
          desc: "Targets gain a +1 bonus to each damage die they deal and to Will Saves against Frightened. This bonus is doubled if a Hellspawn or Undead is the attack's Target or the one forcing the Save.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Fade',
          desc: 'The Target is Invisible for the duration, ending early if they use an Action.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Fear',
          desc: 'The Target is Frightened of another visible Target you choose for the duration, ending early if you Cast this Spell again.',
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Fog',
          desc: 'The Caster creates a cloud that obscures an Area equal to the size of the delivery (minimum 5-foot cube). It Hinders Checks relying on sight of a Target within the fog and as if Vulnerable if they are Attack Checks or Saves.',
          damage_type: 'Cold',
          crit: '',
        },
        {
          name: 'Forge',
          desc: 'You materialize an Item of 1 Slot or less worth no more than 1g either in an unoccupied space near the Target, worn by the Target, or one Item per 5-foot-cube within the Target area. This magic can create a solid Item made of either copper, iron, glass, stone, or wood. If you Target yourself with this Spell, you can Equip the Item when it is created (no Action). The Item is usable as a physical copy for the duration, then disappears.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Freeze',
          desc: "Any freestanding water in the Area is frozen. If the Target is a Being, its Speed is reduced by 10'. Alternatively, you can create an Object made of ice that can fit within the Area, and is of a shape of your choice. If needed, the Object has HD: 1 (4 HP) and is Weak: Fire. Any of these effects last for the duration.",
          damage_type: 'Cold',
          crit: 'Duration is continual.',
        },
        {
          name: 'Frostburn',
          desc: "If the Target isn't Immune to Cold, they are Burning (d4, Speed reduced by 10') for the duration, ending early if they take damage from fire or heat.",
          damage_type: 'Cold',
          crit: 'Target is instead Burning (d6).',
        },
        {
          name: 'Gas',
          desc: 'You create a cloud of gas in an Area equal to the size of the delivery (minimum 5-foot cube). Targets act as Sickened (Vulnerable) while in the Area.',
          damage_type: 'Poison',
          crit: 'The effect lasts 1 Hour, but can be dispersed by strong winds.',
        },
        {
          name: 'Goop',
          desc: 'A glob of sticky, acidic sludge coats the nearest surface to the Target (minimum 5-foot square) for the duration, causing it to be Difficult Terrain. If also Cast to deal damage, the caustic acid causes those in the Area to be Burning (d6).',
          damage_type: 'Acid',
          crit: 'Targets in the Area are also Restrained.',
        },
        {
          name: 'Guide',
          desc: 'Checks that rely on sight made against the Target have Favor for the duration.',
          damage_type: '',
          crit: 'Duration is 1 minute (no Focus required).',
        },
        {
          name: 'Gust',
          desc: "The Target is blasted with a wind shear. Feather: If Cast on a falling Target, this blast can slow the descent of a falling Medium or smaller Target to a safe Speed for the duration. Target: This can push an Item that occupies 1 or less Slots, or a Being with Level or HD 1 or lower. You can increase this number by spending additional Mana on the Cast, increasing it by 1 per Mana spent to do so. Distance: This pushes the Target 5', and you can increase the distance pushed by spending Mana, increasing the distance by 5' per Mana spent to do so.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Hold',
          desc: 'The Target is Paralyzed for the duration if its HD or Level is equal to or lower than your Level. You can spend Mana to increase your Level for the purposes of this casting by 1 per Mana spent to do so. If the Target is an Object, it becomes secured and effectively locked if it is a door, chest, or other means of preventing entry. You must pass a Cast Check any time an attempt is made to manipulate the secured Object to maintain the Focus.',
          damage_type: '',
          crit: 'Duration is 1 minute (no Focus required).',
        },
        {
          name: 'Hymn',
          desc: 'If the Target is Berserk, Charmed, Confused, or Frightened, the Status ends and they are Immune to these Statuses for the duration.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Junk',
          desc: "You create an Item worth no more than 5s and of 1 Slot or less that fits in the Area of the delivery, in a willing Target's hand, or in the nearest open space to the Target. This Item lacks fine detail and specificity. This Spell does not require Focus to keep the Item materialized, but the Item disappears when you Cast this Spell again, or dismiss it (no Action required). You can spend additional Mana during the Cast to increase the number of Items created by one per additional Mana spent to do so.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Kinesis',
          desc: 'You shoot an unsecured Target of 1 or less HD or Slots at a Target you can see within Near. If it strikes a Target, it hits them harmlessly unless this is Cast to deal damage. You can spend Mana to increase the Targetable HD or Slots by 1 per Mana spent to do so for that Casting.',
          damage_type: 'Blunt',
          crit: '',
        },
        {
          name: 'Knock',
          desc: 'Opens barred, locked, or stuck chests, doors, and gates that you can sense. It does so with an audible knock that can be heard out to 300 feet. This affects secret and magic locks and doors, but you must be aware of them to affect them.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Leech',
          desc: 'The Target is Sickened for the duration. While Sickened this way, any healing that affects it instead heals you. Any subsequent Castings of this Spell that damage the Sickened Target also heals you for the damage dealt.',
          damage_type: 'Poison',
          crit: '',
        },
        {
          name: 'Levitate',
          desc: 'The Target flutters up to 1 foot in the air if they have solid ground below them for the duration. The Target can still Move in the air as if walking. If the Target is a secured Object or an Item that occupies more than 2 Slots, it is unaffected.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Life',
          desc: 'You revive a Target that died from damage in the last Round, restoring it with 1 HP and giving it 1 Fatigue. This Spell does not regenerate missing body parts. In addition, you can spend Mana with this Spell to heal a Target for d6 HP per Mana spent to do so.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Light',
          desc: 'The Target sheds Light out to Near for the duration. You can choose to do so by creating a floating mote of light that follows the Target.',
          damage_type: 'Fire',
          crit: 'Beings of your choice within the Light when you Cast the Spell are Blinded (Cd4).',
        },
        {
          name: 'Mend',
          desc: 'Targeted non-Relic Objects in the Area are repaired on your Turns for the duration, if you can provide 5s of Material per d8 HP or 1 Slot of Items repaired. This Spell can reassemble a broken Item if the pieces of it are held together during the Casting. This Spell also functions as a Life Spell, but only for Artificials.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Mirage',
          desc: "You create an illusionary Object or effect which fits either within the Area, or on the Target for the duration. The Object isn't tangible form and can't deal damage. However, its appearance, movement, and sound it produces are up to you. If any action is taken to investigate the Object, make a Cast Check to determine the outcome. When you Focus on it, you can change any of these aspects of the illusion.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Moon',
          desc: 'The Target sheds Moonlight out to Near for the duration. Shapechangers are Burning (d6) while illuminated by this Moonlight.',
          damage_type: 'Cold',
          crit: '',
        },
        {
          name: 'Morph',
          desc: 'For the duration, the Target’s body is altered in an illusionary manner. This magic is powerful enough to make them seem like a Being of the same Size and Being Type that has the same configuration of limbs and appendages.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Mute',
          desc: "Sound can't be heard from the Target for the duration, ending early if you Cast this again.",
          damage_type: '',
          crit: 'Duration is continual.',
        },
        {
          name: 'Polymorph',
          desc: "The Target becomes a Beast of your choice with HD no higher than your Level for the duration. If the Target is unwilling and its HD are higher than your Level, the Spell fails. During this time, the Target uses the Beast's Speed, Passives, Senses, Armor, Immune, Weak, Actions, and Abilities, and the Target's HP and, if possible, its Actions and Abilities. You must spend 1 Mana on your Turns to Focus on this Spell, even for willing Targets.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Portal',
          desc: "You create a portal on a surface that fits within the Area (minimum 5-foot square), and a second portal of the same size on a surface Near that portal. The portals remain for the duration and can teleport anything smaller than it to an open Close space at the other portal's location. Unsecured Objects don't cost Mana to teleport, but Beings cost 1 Mana. If the Being is unwilling, it also requires a passed Cast Check to teleport it.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Raise',
          desc: "Corpses in the Area of non-Artificial or Undead Beings with cumulative HD no higher than your Level rise as an Undead under your control for the duration. Afterward, any Undead you raised this way die and can't be raised by this Spell again. You can command your raised Undead when you Focus on this Cast, using your Cast Skill for Checks they make. The Undead you raise this way use their original statblock with the following changes: It is an Undead, It has Darksight, is Immune to Poison, Weak to Silvered Weapons, and can't be Sickened.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Rust',
          desc: 'Non-Relic metal Objects within the Area rust for the duration. Each Turn when you Focus on this Spell, roll a d6 for each Item. On a roll of 1, the Item breaks. If the Item that breaks is larger than Medium, this creates a 1-foot square hole that is 1-foot deep in it.',
          damage_type: 'Acid',
          crit: '',
        },
        {
          name: 'Shade',
          desc: 'The Target is surrounded by magic darkness out to Close for the duration, which snuffs out nonmagic lights.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Shrink',
          desc: "The Target's size and damage dice are reduced by one size for the duration.",
          damage_type: '',
          crit: 'Duration is 1 minute (no Focus required).',
        },
        {
          name: 'Sleep',
          desc: 'If the Targets have a cumulative HD total equal to (1 + your Level) or lower, they are knocked Unconscious for the duration, ending early if they take damage or are shaken awake. You can spend Mana to increase your effective Level for the Casting by 1 per Mana spent to do.',
          damage_type: '',
          crit: '',
        },
        {
          name: 'Speak',
          desc: "The Target is able to speak, understand, and be understood by you. If the Target was not previously capable of speech before gaining the ability to from this Spell, it can't speak through this Spell again after the Cast ends.",
          damage_type: '',
          crit: '',
        },
        {
          name: 'Sprout',
          desc: 'You create growing plants on the Target, causing Difficult Terrain out to Close from it. Alternatively, you can cause up to a 5-foot square patch of plants or fungus to magically grow to optimal harvesting and foraging.',
          damage_type: 'Blunt',
          crit: 'The Target is Restrained.',
        },
        {
          name: 'Tempo',
          desc: "The Target's Speed increases or decreases by 5 feet for the duration. The Caster can increase or decrease this amount by 5 feet by spending additional Mana on the Cast for every 1 Mana spent to do so.",
          damage_type: '',
          crit: 'Duration is 1 minute (no Focus required).',
        },
        {
          name: 'Terraform',
          desc: "You manipulate the loose earth or stone around the Target. Area: You can manipulate terrain in the Area, either causing it to be Difficult Terrain or a Structure that can fit within the area of effect of the Cast for the duration. This magic can't move any terrain that supports an Object. Being or Object: Close earth or stone is Difficult Terrain for the duration.",
          damage_type: 'Blunt',
          crit: '',
        },
        {
          name: 'Truth',
          desc: 'The Target can’t lie for the duration.',
          damage_type: '',
          crit: 'The Target is compelled to answer any questions when asked.',
        },
        {
          name: 'Ward',
          desc: 'If the Target takes damage, make a Cast Check. On a pass, you reduce that damage by d6, and you can spend Mana to reduce it by an additional d6 per Mana spent to do so.',
          damage_type: '',
          crit: 'The Target takes no damage.',
        },
        {
          name: 'Zap',
          desc: 'The Target is Dazed for the duration if it can be damaged by shocks.',
          damage_type: 'Shock',
          crit: 'The Target is Paralyzed, rather than Dazed, for the duration.',
        },
      ],
    },
    weapons: {
      label: 'Weapons',
      type: 'table',
      isVisible: false,
      headers: ['Weapon', 'Properties', 'Range', 'Value', 'Grip', 'Slots', 'Damage'],
      rows: [
        {
          Weapon: 'Arbalest',
          Properties: 'Brutal, Ranged',
          Range: 'Far',
          Value: '1g 60s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Battleaxe',
          Properties: 'Cleave',
          Range: 'Close',
          Value: '70s',
          Grip: 'V',
          Slots: 2,
          Damage: 'd6',
        },
        {
          Weapon: 'Bottle, glass',
          Properties: 'Finesse, Thrown',
          Range: 'Close',
          Value: '2s',
          Grip: '1H',
          Slots: 1,
          Damage: '1',
        },
        {
          Weapon: 'Buckler shield',
          Properties: 'Finesse, Shield',
          Range: 'Close',
          Value: '50s',
          Grip: '1H',
          Slots: 1,
          Damage: '1',
        },
        {
          Weapon: 'Caestus',
          Properties: 'Brawl',
          Range: 'Close',
          Value: '20s',
          Grip: 'F',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Club',
          Properties: '',
          Range: 'Close',
          Value: '2s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Crossbow',
          Properties: 'Ranged',
          Range: 'Far',
          Value: '80s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd6',
        },
        {
          Weapon: 'Light crossbow',
          Properties: 'Ranged',
          Range: 'Far',
          Value: '40s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Dagger',
          Properties: 'Finesse, Keen, Thrown',
          Range: 'Close',
          Value: '10s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Flail',
          Properties: 'Brutal',
          Range: 'Close',
          Value: '20s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd8',
        },
        {
          Weapon: 'Garotte wire',
          Properties: 'Entangle, Finesse',
          Range: 'Close',
          Value: '10s',
          Grip: '2H',
          Slots: 1,
          Damage: '',
        },
        {
          Weapon: 'Gauntlet',
          Properties: 'Brawl',
          Range: 'Close',
          Value: '20s',
          Grip: 'F',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Greataxe',
          Properties: 'Brutal, Cleave',
          Range: 'Close',
          Value: '1g 40s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd10',
        },
        {
          Weapon: 'Greatclub',
          Properties: '',
          Range: 'Close',
          Value: '30s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Greatshield',
          Properties: 'Shield',
          Range: 'Close',
          Value: '1g 50s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd6',
        },
        {
          Weapon: 'Greatsword',
          Properties: 'Cleave, Keen',
          Range: 'Close',
          Value: '80s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd10',
        },
        {
          Weapon: 'Handaxe',
          Properties: 'Thrown',
          Range: 'Close',
          Value: '40s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Handgun',
          Properties: 'Ranged',
          Range: 'Far',
          Value: '40s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Javelin',
          Properties: 'Thrown',
          Range: 'Close',
          Value: '10s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Katar',
          Properties: 'Brawl, Finesse, Keen',
          Range: 'Close',
          Value: '20s',
          Grip: 'F',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Lance',
          Properties: 'Keen, Long',
          Range: 'Close',
          Value: '1g 80s',
          Grip: '2H',
          Slots: 3,
          Damage: 'd10',
        },
        {
          Weapon: 'Light hammer',
          Properties: 'Brutal, Thrown',
          Range: 'Close',
          Value: '10s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd6',
        },
        {
          Weapon: 'Longbow',
          Properties: 'Keen, Ranged',
          Range: 'Far',
          Value: '80s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Longsword',
          Properties: 'Keen',
          Range: 'Close',
          Value: '40s',
          Grip: 'V',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Lucerne',
          Properties: 'Brutal, Long',
          Range: 'Close',
          Value: '90s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Mace',
          Properties: '',
          Range: 'Close',
          Value: '40s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd6',
        },
        {
          Weapon: 'Morningstar',
          Properties: '',
          Range: 'Close',
          Value: '80s',
          Grip: 'V',
          Slots: 1,
          Damage: 'd6',
        },
        {
          Weapon: 'Net',
          Properties: 'Entangle, Thrown',
          Range: 'Close',
          Value: '10s',
          Grip: '2H',
          Slots: 2,
          Damage: '',
        },
        {
          Weapon: 'Pike',
          Properties: 'Keen, Long',
          Range: 'Close',
          Value: '1g 80s',
          Grip: '2H',
          Slots: 3,
          Damage: 'd10',
        },
        {
          Weapon: 'Poleblade',
          Properties: 'Cleave, Long',
          Range: 'Close',
          Value: '90s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Rifle',
          Properties: 'Keen, Ranged',
          Range: 'Far',
          Value: '2g 20s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Shotgun',
          Properties: 'Brutal, Near, Ranged',
          Range: 'Near',
          Value: '1g 60s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd10',
        },
        {
          Weapon: 'Shotgun, sawed-off',
          Properties: 'Brutal, Near, Ranged',
          Range: 'Near',
          Value: '1g 60s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd8',
        },
        {
          Weapon: 'Sling',
          Properties: 'Ranged',
          Range: 'Far',
          Value: '5s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Spear',
          Properties: 'Near, Thrown',
          Range: 'Close',
          Value: '20s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd6',
        },
        {
          Weapon: 'Staff',
          Properties: 'Finesse',
          Range: 'Close',
          Value: '10s',
          Grip: 'V',
          Slots: 1,
          Damage: 'd4',
        },
        {
          Weapon: 'Standard shield',
          Properties: 'Shield',
          Range: 'Close',
          Value: '75s',
          Grip: '1H',
          Slots: 2,
          Damage: 'd4',
        },
        {
          Weapon: 'Shortbow',
          Properties: 'Finesse, Keen, Ranged',
          Range: 'Far',
          Value: '40s',
          Grip: '2H',
          Slots: 2,
          Damage: 'd6',
        },
        {
          Weapon: 'Shortsword',
          Properties: 'Finesse, Keen',
          Range: 'Close',
          Value: '20s',
          Grip: '1H',
          Slots: 1,
          Damage: 'd6',
        },
        {
          Weapon: 'Unarmed',
          Properties: 'Brawl, Finesse',
          Range: 'Close',
          Value: '',
          Grip: 'F',
          Slots: 0,
          Damage: '1',
        },
        {
          Weapon: 'Warhammer',
          Properties: 'Brutal',
          Range: 'Close',
          Value: '80s',
          Grip: 'V',
          Slots: 2,
          Damage: 'd8',
        },
        {
          Weapon: 'Whip, chain',
          Properties: 'Brutal, Entangle, Long',
          Range: 'Close',
          Value: '40s',
          Grip: '1H',
          Slots: 2,
          Damage: 'd6',
        },
        {
          Weapon: 'Whip, leather',
          Properties: 'Entangle, Finesse, Long',
          Range: 'Close',
          Value: '10s',
          Grip: '1H',
          Slots: 1,
          Damage: '1',
        },
      ],
    },
    armor: {
      label: 'Armor',
      type: 'table',
      isVisible: false,
      headers: ['Type', 'Rating', 'Value', 'Slots', 'Might Req.'],
      rows: [
        { Type: 'Light Armor', Rating: 1, Value: '50s', Slots: 2, 'Might Req.': 3 },
        { Type: 'Medium Armor', Rating: 2, Value: '1g', Slots: 2, 'Might Req.': 4 },
        { Type: 'Heavy Armor', Rating: 3, Value: '2g', Slots: 3, 'Might Req.': 5 },
      ],
    },
    relics: {
      label: 'Relics',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: "Alchemist's Beaker",
          type: 'item',
          slots: 1,
          lore: 'Relic Beaker (Bound)',
          value: '3000g',
          powers: [
            {
              name: 'Prima Materia',
              desc: 'When the Ritual to Bond with it is performed, the Being can provide up to three alchemical items and assign them to a layer. The beaker can be used to provide a use of that alchemical item, which replenishes automatically after 1 Day.',
            },
          ],
        },
        {
          name: 'Armor of Vulnerability',
          type: 'armor',
          slots: 2,
          traits: { rating: { value: 1 }, might: { value: 3 } }, // Acts as Light Armor
          lore: 'Cursed Relic Armor (Bound)',
          value: '150g (-1), 600g (-2), 2400g (-3)',
          powers: [
            {
              name: 'Vulnerability (Curse)',
              desc: "Does not grant its Armor and instead increases Attack damage taken by the number indicated. Can't be unbonded except by powers that remove curses. Attempts to identify it only reveal it as Relic Armor with the opposite bonus.",
            },
          ],
        },
        {
          name: 'Bag of Devouring',
          type: 'item',
          slots: 1,
          lore: 'Relic Bag',
          value: 'Not specified',
          powers: [
            {
              name: 'Devouring',
              desc: 'Eats anything put inside it after 1 Hour. Small Beings and 1 Slot Items can fit. Anything devoured vanishes from existence.',
            },
          ],
        },
        {
          name: 'Bag of Holding',
          type: 'item',
          slots: 1,
          lore: 'Relic Bag',
          value: '1000g',
          powers: [
            {
              name: 'Holding V',
              desc: "Occupies 1 Inventory Slot, but can hold 5 Slots of Items without counting against the carrier's Inventory Slots.",
            },
          ],
        },
        {
          name: 'Black Wing',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Far' },
            grip: { value: '1H' },
            properties: { value: 'Ranged' },
          },
          lore: 'Relic Light Crossbow (Bound)',
          value: 'Not specified',
          powers: [
            { name: 'Nightvision', desc: 'Wearer has Darksight while equipped.' },
            {
              name: 'Darkness II (Activate)',
              desc: 'Grants Power for 1 minute: Darkens non-magical light within Near while Equipped.',
            },
          ],
        },
        {
          name: 'Blink Dagger',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Close' },
            grip: { value: '1H' },
            properties: { value: 'Finesse, Keen, Thrown' },
          },
          lore: 'Relic Dagger (Bound)',
          value: '3000g',
          powers: [
            {
              name: 'Blinking',
              desc: 'Bound user can use their Action or skip their Move to teleport to the Item if it is within Far.',
            },
            {
              name: 'Loyalty',
              desc: 'Bound user can will it to return to their hand (no Action).',
            },
          ],
        },
        {
          name: 'Boots of Levitation',
          type: 'item',
          slots: 1,
          lore: 'Relic Boots',
          value: '500g',
          powers: [
            {
              name: 'Levitation',
              desc: 'Wearer can Fly up or down, but not laterally, using their Speed.',
            },
          ],
        },
        {
          name: 'Boots of the Hare',
          type: 'item',
          slots: 1,
          lore: 'Relic Boots',
          value: '2500g',
          powers: [
            {
              name: 'Lesser Speed',
              desc: "Wearer's Speed becomes 30' if it was previously lower.",
            },
            { name: 'Jumping II', desc: "Wearer's horizontal jump distance is multiplied by 3." },
          ],
        },
        {
          name: 'Boots of the Spider',
          type: 'item',
          slots: 1,
          lore: 'Relic Boots',
          value: '3000g',
          powers: [
            { name: 'Clinging', desc: 'The wearer has Cling speed type.' },
            {
              name: 'Webwalking',
              desc: "The wearer ignores Difficult Terrain made of webs, and can't be Restrained by webs and filament.",
            },
          ],
        },
        {
          name: 'Broom of Flying',
          type: 'item',
          slots: 2,
          lore: 'Relic Broom (Bound)',
          value: '1000g',
          powers: [
            {
              name: 'Flying Mount',
              desc: "An animated broom with a Fly Speed of 30'. Obeys the commands of the Being Bound to it.",
            },
          ],
        },
        {
          name: 'Cloak of Displacement',
          type: 'item', // Cloaks are items unless specified as Armor
          slots: 1,
          lore: 'Relic Light Armor',
          value: '1000g',
          powers: [
            {
              name: 'Displacement',
              desc: 'Attacks against the wearer based on sight are made as if the attacker is Vulnerable.',
            },
          ],
        },
        {
          name: 'Cloak of Invisibility',
          type: 'item',
          slots: 1,
          lore: 'Relic Light Armor (Bound)',
          value: '5000g',
          powers: [
            {
              name: 'Invisibility I',
              desc: 'Bound wearer can use their Action or skip their Move to become Invisible until after they take an Action.',
            },
          ],
        },
        {
          name: 'Cube of Force',
          type: 'item',
          slots: 1,
          lore: 'Relic Trinket (Cube)',
          value: '2000g',
          powers: [
            {
              name: 'Force Barrier',
              desc: 'Has 36 Charges (refreshed daily). Pressing sides activates/deactivates barriers (Close radius) with different effects, spending Charges each Round.',
            },
          ],
        },
        {
          name: 'Decanter of Endless Water',
          type: 'item',
          slots: 1,
          lore: 'Relic Vase',
          value: '1000g',
          powers: [
            {
              name: 'Endless Water',
              desc: 'Provides endless fresh or salt water via command word.',
            },
          ],
        },
        {
          name: 'Deck of Many Things',
          type: 'item',
          slots: 1,
          lore: 'Fabled Tarot Card Deck',
          value: 'Priceless',
          powers: [
            { name: 'Draw Card', desc: 'A Being can draw up to 4 cards (Major Arcana Tarot).' },
          ],
        },
        {
          name: 'Dyrnwyn',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd8' },
            range: { value: 'Close' },
            grip: { value: 'V' },
            properties: { value: 'Keen' },
          },
          lore: 'Fabled Relic Longsword',
          value: '25000g',
          powers: [
            { name: '(+2) Weapon', desc: 'Deals an extra +2 damage.' },
            { name: "Evil's Bane", desc: 'Deals an extra damage die to Hellspawn and Undead.' },
            { name: 'Silvering', desc: 'Attacks with it count as Silvered.' },
            {
              name: 'Smite I',
              desc: 'Targets taking damage are also Burning (Cd4) with holy flame that ignores Immune.',
            },
          ],
        },
        {
          name: 'Elven Chain',
          type: 'armor',
          slots: 2,
          traits: { rating: { value: 3 }, might: { value: 4 } },
          lore: 'Relic Medium Armor',
          value: '2000g',
          powers: [{ name: '(+1) Armor', desc: 'Grants a +1 bonus to Armor while equipped.' }],
        },
        {
          name: 'Golden Needle',
          type: 'item',
          slots: 0,
          lore: 'Relic Sewing Needle (Consumable)',
          value: '50g',
          powers: [
            {
              name: 'Depetrify',
              desc: 'Pressing the tip into a petrified Being ends the curse. The needle melts and is consumed.',
            },
          ],
        },
        {
          name: 'Harpy’s Cloak',
          type: 'armor',
          slots: 2,
          traits: { rating: { value: 2 }, might: { value: 3 } },
          lore: 'Relic Light Armor',
          value: '1150g',
          powers: [
            { name: '(+1) Armor', desc: 'Acts as Light Armor, granting +1 bonus to Armor.' },
            {
              name: 'Infinite ((+1) Dagger)',
              desc: 'Feathers can be used as (+1) Daggers. They become mundane after the attack and regrow instantly.',
            },
          ],
        },
        {
          name: 'Helm of Telepathy',
          type: 'item',
          slots: 1,
          lore: 'Relic Helmet (Bound)',
          value: '10000g',
          powers: [{ name: 'Telepathy', desc: 'Grants Telepathy (Far), requires Focus.' }],
        },
        {
          name: 'Loyalty Shield',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Close' },
            grip: { value: '1H' },
            properties: { value: 'Shield, Thrown' },
          },
          lore: 'Fabled Relic Standard Shield (Bound)',
          value: '1000g',
          powers: [
            { name: '(+1) Shield', desc: 'Grants a +1 bonus to Armor.' },
            {
              name: 'Loyalty',
              desc: "Can be thrown to attack. Magically returns to the Wielder's hand after.",
            },
          ],
        },
        {
          name: 'Magistaff',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Close' },
            grip: { value: 'V' },
            properties: { value: 'Finesse' },
          },
          lore: 'Relic Staff (Bound)',
          value: '5000g+',
          powers: [
            {
              name: 'Store Spell',
              desc: 'Can store spells via Ritual. Bound wielder can spend a charge to cast stored spell.',
            },
          ],
        },
        {
          name: 'Moonlit Blade',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd10' },
            range: { value: 'Close' },
            grip: { value: '2H' },
            properties: { value: 'Cleave, Keen' },
          },
          lore: 'Fabled Relic Greatsword (Bound)',
          value: '25000g',
          powers: [
            { name: '(+3) Weapon', desc: 'Deals an extra +3 damage.' },
            {
              name: 'Blasting',
              desc: 'Can make a Melee attack as an arc of moonlight energy at a Near Target.',
            },
            { name: 'Moonlit', desc: 'Sheds Moonlight out to Near.' },
          ],
        },
        {
          name: 'Necklace of Adaptation',
          type: 'item',
          slots: 0,
          lore: 'Relic Necklace',
          value: '10000g',
          powers: [
            { name: 'Eternal Breath', desc: "Wearer doesn't need to breathe." },
            {
              name: 'Extremes Innured',
              desc: 'Wearer is not affected by extreme pressure or vacuums.',
            },
          ],
        },
        {
          name: 'Orb of Many Energies',
          type: 'item',
          slots: 1,
          lore: 'Eccentric Trinket (Orb, Bound)',
          value: '2500g',
          powers: [
            {
              name: 'Color Spellcasting',
              desc: 'Bound user can spend a Charge to Cast the corresponding spell.',
            },
          ],
        },
        {
          name: 'Peacemaker',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Far' },
            grip: { value: '1H' },
            properties: { value: 'Ranged' },
          },
          lore: 'Fabled Relic Revolver',
          value: '5000g',
          powers: [
            { name: '(+2) Weapon', desc: 'Deals an extra +2 damage.' },
            { name: 'Silvering', desc: 'Attacks with it count as Silvered.' },
            { name: 'Personality', desc: 'Will only fire at hostile foes.' },
          ],
        },
        {
          name: "Philosopher's Stone",
          type: 'item',
          slots: 1,
          lore: 'Fabled Relic Alchemical Item (Bound)',
          value: 'Priceless',
          powers: [
            {
              name: 'Immortality Aura',
              desc: 'While within 1 mile, the bound Being does not age and can’t be Sickened.',
            },
            { name: 'Consume: Revive', desc: 'Touching a corpse revives it. Consumes the Stone.' },
            {
              name: 'Consume: Materials',
              desc: 'Provides up to 50g of raw materials. Consumes the Stone.',
            },
          ],
        },
        {
          name: 'Phoenix Down',
          type: 'item',
          slots: 1,
          lore: 'Relic Furs (Consumable)',
          value: '100g',
          powers: [
            {
              name: 'Resurrection',
              desc: 'Place on a recently deceased Being to return them to life at half HP. Consumed in the process.',
            },
          ],
        },
        {
          name: 'Pixie Dust',
          type: 'item',
          slots: 0,
          lore: 'Relic Dandruff (Consumable)',
          value: '10g',
          powers: [
            {
              name: 'Grant Flight',
              desc: 'Use to sprinkle on a Being, giving it a Fly Speed equal to its Walk Speed for 1 minute.',
            },
          ],
        },
        {
          name: 'Ring of Fire Resistance',
          type: 'item',
          slots: 0,
          lore: 'Relic Ring',
          value: '2500g',
          powers: [
            {
              name: 'Fire Resistance',
              desc: 'Wearer is unharmed by non-magical Fire and has Favor on Saves vs Fire.',
            },
          ],
        },
        {
          name: 'Spell Book',
          type: 'item',
          slots: 1,
          lore: 'Relic Book',
          value: '25g+',
          powers: [
            {
              name: 'Spell Container',
              desc: 'Functions as a Trinket. Contains knowledge of at least one Spell.',
            },
          ],
        },
        {
          name: 'Scroll, Enchantment',
          type: 'item',
          slots: 0,
          lore: 'Relic Parchment (Consumable)',
          value: 'Variable',
          powers: [
            {
              name: 'Grant Power',
              desc: 'Read to grant one Item touched the Relic Power on the Scroll. Scroll vaporizes.',
            },
          ],
        },
        {
          name: 'Scroll, Spell',
          type: 'item',
          slots: 0,
          lore: 'Relic Parchment (Consumable)',
          value: 'Variable',
          powers: [
            {
              name: 'Cast Spell',
              desc: 'Read to cast the spell specified. Costs no Mana. Scroll vaporizes.',
            },
          ],
        },
        {
          name: 'Scroll, Protection',
          type: 'item',
          slots: 0,
          lore: 'Eccentric Parchment (Consumable)',
          value: '10g',
          powers: [
            {
              name: 'Protection Aura',
              desc: "Read to create an Aura (10' radius) for 1 Hour. Those inside gain Favor on Saves vs designated Beings.",
            },
          ],
        },
        {
          name: 'Skyhowel',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd6' },
            range: { value: 'Close' },
            grip: { value: '1H' },
            properties: { value: 'Brutal, Entangle, Long' },
          },
          lore: 'Relic Chain Whip',
          value: '1600g',
          powers: [
            { name: '(+1) Weapon', desc: 'Deals an extra +1 damage.' },
            { name: 'Shocktongue', desc: 'Its damage is Shock type.' },
            {
              name: 'Crack the Sky (1/Day)',
              desc: 'Strike the air, causing all Near foes not Immune to Shock to become Dazed (d4 Rounds).',
            },
          ],
        },
        {
          name: 'Standard of the Herald',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd6' },
            range: { value: 'Close' },
            grip: { value: '1H' },
            properties: { value: 'Near, Thrown' },
          },
          lore: 'Relic Spear (Bound)',
          value: 'Not specified',
          powers: [
            {
              name: "Warlord's Resolve",
              desc: 'While planted, Allies within Near have +1 Armor and Favor on Saves vs Frightened.',
            },
            {
              name: 'Loyalty',
              desc: "Can be thrown to attack. Magically returns to Wielder's hand after.",
            },
          ],
        },
        {
          name: 'Sunder',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd8' },
            range: { value: 'Close' },
            grip: { value: 'V' },
            properties: { value: 'Brutal' },
          },
          lore: 'Fabled Relic Warhammer (Bound)',
          value: '13000g',
          powers: [
            { name: '(+3) Bonus', desc: 'Deals an extra +3 damage.' },
            { name: 'Giants Bane', desc: 'Deals an extra damage die to giants.' },
            {
              name: 'Earth Shaker (1/Day)',
              desc: 'Strike the earth to cause all Near foes to be Dazed (d4 Rounds).',
            },
          ],
        },
        {
          name: 'Sylph Scope',
          type: 'item',
          slots: 1,
          lore: 'Relic Glasses',
          value: '1000g',
          powers: [{ name: 'Allsight', desc: 'Wearer can see Invisible Beings.' }],
        },
        {
          name: 'Undertow',
          type: 'weapon',
          slots: 3, // Trident like
          traits: {
            damage: { value: 'd10' },
            range: { value: 'Close' },
            grip: { value: '2H' },
            properties: { value: 'Keen, Long' },
          }, // Custom trident stats based on Pike/Spear
          lore: 'Fabled Relic Trident (Bound)',
          value: 'Valuable',
          powers: [
            { name: '(+3) Weapon', desc: 'Deals an extra +3 damage.' },
            { name: 'Aqua Lung', desc: 'Bound user can breathe water.' },
            {
              name: 'Fish Command',
              desc: 'Spend 1 charge to Target a Beast with Swim Speed. Attempt to Charm it.',
            },
          ],
        },
        {
          name: 'Voidedge',
          type: 'weapon',
          slots: 2,
          traits: {
            damage: { value: 'd10' },
            range: { value: 'Close' },
            grip: { value: '2H' },
            properties: { value: 'Cleave, Keen' },
          },
          lore: 'Fabled Relic Greatsword (Bound)',
          value: 'Valuable',
          powers: [
            { name: '(+3) Weapon', desc: 'Deals an extra +3 damage.' },
            {
              name: 'Haste (1/Day)',
              desc: "For 1 minute, Wielder's Speed is doubled, gain Favor on Reflex Saves, can take a second Action each Round.",
            },
            { name: 'Lifesteal', desc: 'Killing a foe heals Wielder for 4d8 HP.' },
          ],
        },
        {
          name: 'Vorpal Blade',
          type: 'weapon',
          slots: 1,
          traits: {
            damage: { value: 'd4' },
            range: { value: 'Close' },
            grip: { value: '1H' },
            properties: { value: 'Finesse, Keen, Thrown' },
          },
          lore: 'Fabled Relic Dagger',
          value: '55000g',
          powers: [
            { name: '(+3) Weapon', desc: 'Deals an extra +3 damage.' },
            {
              name: 'Vorpal',
              desc: 'Beheads its Target on a Crit if the Target takes the damage.',
            },
          ],
        },
      ],
    },
    relicAffixes: {
    label: 'Relic Affixes',
    type: 'list',
    isVisible: false,
    items: [
        { name: 'Brutal', category: 'Ace', value: '2000g', effect: 'Deals an extra damage die from the Brutal Property.' },
        { name: 'Cleave', category: 'Ace', value: '2000g', effect: 'Can deal full damage to two Targets.' },
        { name: 'Entangle', category: 'Ace', value: '1000g', effect: 'Target is considered Vulnerable for ending the Restrained Status.' },
        { name: 'Keen', category: 'Ace', value: '2000g', effect: 'Crit on Attack Checks 2 lower, rather than 1 lower.' },
        { name: 'Long', category: 'Ace', value: '1000g', effect: 'Its Range is 10 feet further, rather than 5 feet further.' },
        { name: 'Thrown', category: 'Ace', value: '2000g', effect: 'Deals an extra damage die when attacking by throwing it.' },
        { name: 'Bane, Niche', category: 'Bane', value: '500g', effect: 'Adds an extra damage die against extremely specific Beings (e.g., Trolls).' },
        { name: 'Bane, Specific', category: 'Bane', value: '2000g', effect: 'Adds an extra damage die against a Being subtype (e.g., giants).' },
        { name: 'Bane, General', category: 'Bane', value: '5000g', effect: 'Adds an extra damage die against an entire Being Type (e.g., Cryptids).' },
        { name: 'Armor +1', category: 'Bonus', value: '100g', effect: '+1 bonus to Armor.' },
        { name: 'Armor +2', category: 'Bonus', value: '5000g', effect: '+2 bonus to Armor.' },
        { name: 'Armor +3', category: 'Bonus', value: '50000g', effect: '+3 bonus to Armor.' },
        { name: 'Protection +1', category: 'Bonus', value: '1000g', effect: '+1 bonus to Saves.' },
        { name: 'Protection +2', category: 'Bonus', value: '10000g', effect: '+2 bonus to Saves.' },
        { name: 'Protection +3', category: 'Bonus', value: '100000g', effect: '+3 bonus to Saves.' },
        { name: 'Trinket +1', category: 'Bonus', value: '200g', effect: '+1 bonus to Spell damage.' },
        { name: 'Trinket +2', category: 'Bonus', value: '2500g', effect: '+2 bonus to Spell damage.' },
        { name: 'Trinket +3', category: 'Bonus', value: '10000g', effect: '+3 bonus to Spell damage.' },
        { name: 'Weapon +1', category: 'Bonus', value: '100g', effect: '+1 bonus to Attack damage.' },
        { name: 'Weapon +2', category: 'Bonus', value: '1250g', effect: '+2 bonus to Attack damage.' },
        { name: 'Weapon +3', category: 'Bonus', value: '5000g', effect: '+3 bonus to Attack damage.' },
        { name: 'Anger', category: 'Cursed', value: '1000g', effect: 'Wearer always fails Saves against Berserk.' },
        { name: 'Cowardice', category: 'Cursed', value: '1000g', effect: 'Wearer always fails Saves against Frightened.' },
        { name: 'Doom', category: 'Cursed', value: '10000g', effect: 'Wearer only regains 1 Hit Point per die used for healing rolls Targeting it.' },
        { name: 'Gulibility', category: 'Cursed', value: '2500g', effect: 'Wearer always fails Saves against Charmed.' },
        { name: 'Vulnerability -1', category: 'Cursed', value: '100g', effect: '-1 penalty to Armor.' },
        { name: 'Vulnerability -2', category: 'Cursed', value: '5000g', effect: '-2 penalty to Armor.' },
        { name: 'Vulnerability -3', category: 'Cursed', value: '50000g', effect: '-3 penalty to Armor.' },
        { name: 'Weakness -1', category: 'Cursed', value: '100g', effect: '-1 penalty to Attack damage.' },
        { name: 'Weakness -2', category: 'Cursed', value: '2500g', effect: '-2 penalty to Attack damage.' },
        { name: 'Weakness -3', category: 'Cursed', value: '10000g', effect: '-3 penalty to Attack damage.' },
        { name: 'Benediction', category: 'Fabled', value: '50000g', effect: 'Immediately revived upon death by dropping to 0 HP, once per week.' },
        { name: 'Blasting', category: 'Fabled', value: '5000g', effect: 'Can send a beam of magic energy to attack.' },
        { name: 'Precision', category: 'Fabled', value: '10000g', effect: 'Once per day, gain Favor on attacks for 1 minute, or until you miss.' },
        { name: 'Soul Eater', category: 'Fabled', value: '50000g', effect: 'Those killed by it can\'t be resurrected unless a wish is granted to do so.' },
        { name: 'Vicious', category: 'Fabled', value: '25000g', effect: 'On a Crit, the Target takes extra damage equal to twice its HD.' },
        { name: 'Vorpal', category: 'Fabled', value: '50000g', effect: 'Behead Target on Crit if the Target takes the damage.' },
        { name: 'Wish-Granting', category: 'Fabled', value: '1000000g', effect: 'Grants a wish, Value is per wish.' },
        { name: 'Blinking', category: 'Movement', value: '2000g', effect: 'Wearer is under the effects of the Blink Spell.' },
        { name: 'Climbing', category: 'Movement', value: '500g', effect: 'Wearer gains Climb.' },
        { name: 'Clinging', category: 'Movement', value: '2500g', effect: 'Wearer gains Cling.' },
        { name: 'Displacement', category: 'Movement', value: '1000g', effect: 'Sight-based attacks against the Wearer are made as if the attacker is Vulnerable.' },
        { name: 'Flying', category: 'Movement', value: '5000g', effect: 'Wearer gains Fly.' },
        { name: 'Jumping I', category: 'Movement', value: '500g', effect: 'Wearer\'s horizontal jump distance is multiplied by 2.' },
        { name: 'Jumping II', category: 'Movement', value: '2500g', effect: 'Wearer\'s horizontal jump distance is multiplied by 3.' },
        { name: 'Jumping III', category: 'Movement', value: '12500g', effect: 'Wearer\'s horizontal jump distance is multiplied by 4.' },
        { name: 'Levitation', category: 'Movement', value: '500g', effect: 'Wearer is under the effects of the Levitate Spell.' },
        { name: 'Swiftness I', category: 'Movement', value: '250g', effect: 'Wearer gains a bonus +5 feet to Speed.' },
        { name: 'Swiftness II', category: 'Movement', value: '1000g', effect: 'Wearer gains a bonus +10 feet to Speed.' },
        { name: 'Swiftness III', category: 'Movement', value: '5000g', effect: 'Wearer gains a bonus +15 feet to Speed.' },
        { name: 'Waterwalk', category: 'Movement', value: '500g', effect: 'Wearer can walk on liquids.' },
        { name: 'Webwalk', category: 'Movement', value: '500g', effect: 'Wearer ignores Difficult Terrain of webs, and can\'t be Restrained by them.' },
        { name: 'Protection, Niche', category: 'Protection', value: '500g', effect: 'Wearer can\'t be Hindered on Saves against extremely specific Beings (e.g., Trolls).' },
        { name: 'Protection, Specific', category: 'Protection', value: '2000g', effect: 'Wearer can\'t be Hindered on Saves against a Being subtype (e.g., giants).' },
        { name: 'Protection, General', category: 'Protection', value: '5000g', effect: 'Wearer can\'t be Hindered on Saves against an entire Being Type (e.g., Cryptids).' },
        { name: 'Bravery', category: 'Resistance', value: '150g', effect: 'Grants Favor on Saves against the Frightened Status.' },
        { name: 'Clarity', category: 'Resistance', value: '150g', effect: 'Grants Favor on Saves against the Confused Status.' },
        { name: 'Repulsing', category: 'Resistance', value: '150g', effect: 'Grants Favor on Saves against the Charmed Status.' },
        { name: 'Resistance', category: 'Resistance', value: '2500g', effect: 'Favor on Saves and damage reduction against a damage source (such as fire).' },
        { name: 'Detection', category: 'Senses', value: '5000g', effect: 'Grants All-Sight to see a Being Type (Bound).' },
        { name: 'Nightvision', category: 'Senses', value: '100g', effect: 'Grants Darksight.' },
        { name: 'Echolocation', category: 'Senses', value: '250g', effect: 'Grants Echolocation.' },
        { name: 'Sense Life', category: 'Senses', value: '10000g', effect: 'Senses Small and larger Beings within Far who aren\'t Artificials or Undead.' },
        { name: 'Sense Valuables', category: 'Senses', value: '10000g', effect: 'Senses gold and gems within Near.' },
        { name: 'Tremors', category: 'Senses', value: '1000g', effect: 'Grants Seismicsense (Bound).' },
        { name: 'Telepathy', category: 'Senses', value: '10000g', effect: 'Grants Telepathy (Bound).' },
        { name: 'True-Seeing', category: 'Senses', value: '20000g', effect: 'Grants All-Sight (Bound).' },
        { name: 'Lifesteal', category: 'Stealing', value: '2500g', effect: 'Bound Wielder regains HP equal to half damage dealt.' },
        { name: 'Manasteal', category: 'Stealing', value: '5000g', effect: 'Bound Wielder regains Mana equal to half damage dealt.' },
        { name: 'Strike I', category: 'Strike', value: '1000g', effect: '+d4 damage.' },
        { name: 'Strike II', category: 'Strike', value: '2500g', effect: '+d6 damage.' },
        { name: 'Strike III', category: 'Strike', value: '8000g', effect: '+d8 damage.' },
        { name: 'After-Image I', category: 'Utility', value: '500g', effect: 'Wearer can project an illusory duplicate out to Near (Bound).' },
        { name: 'After-Image II', category: 'Utility', value: '2500g', effect: 'Wearer can project an illusory duplicate out to Far (Bound).' },
        { name: 'Ambassador', category: 'Utility', value: '1250g', effect: 'Wielder can speak with certain Beings they normally couldn\'t otherwise.' },
        { name: 'Aqua Lung', category: 'Utility', value: '5000g', effect: 'Wearer can breathe water.' },
        { name: 'Darkness I', category: 'Utility', value: '500g', effect: 'Darkens non-magical light within Close while Equipped.' },
        { name: 'Darkness II', category: 'Utility', value: '1250g', effect: 'Darkens non-magical light within Near while Equipped.' },
        { name: 'Darkness III', category: 'Utility', value: '5000g', effect: 'Darkens non-magical light within Far while Equipped.' },
        { name: 'Burning I', category: 'Utility', value: '4000g', effect: 'Burning (Cd4) on a hit.' },
        { name: 'Burning II', category: 'Utility', value: '15000g', effect: 'Burning (Cd6) on a hit.' },
        { name: 'Burning III', category: 'Utility', value: '64000g', effect: 'Burning (Cd8) on a hit.' },
        { name: 'Holding', category: 'Utility', value: '200g', effect: 'Gives bonus Item Slots (Value is per bonus slot).' },
        { name: 'Infinite', category: 'Utility', value: '1000g', effect: 'Provides an endless amount of a detailed Item that disappears in 1 Round.' },
        { name: 'Invisibility I', category: 'Utility', value: '5000g', effect: 'Skip Move to become Invisible until after it takes an Action.' },
        { name: 'Invisibility II', category: 'Utility', value: '50000g', effect: 'Wearer is Invisible.' },
        { name: 'Lifesteal I', category: 'Utility', value: '1000g', effect: 'Killing a foe with it heals the Wielder for d8 HP.' },
        { name: 'Lifesteal II', category: 'Utility', value: '12500g', effect: 'Killing a foe with it heals the Wielder for 2d8 HP.' },
        { name: 'Lifesteal III', category: 'Utility', value: '50000g', effect: 'Killing a foe with it heals the Wielder for 3d8 HP.' },
        { name: 'Loyalty', category: 'Utility', value: '1000g', effect: 'Magically returns to the Being\'s hand if thrown to attack (Bound).' },
        { name: 'Moonlit I', category: 'Utility', value: '500g', effect: 'Sheds Moonlight out to Close while Equipped.' },
        { name: 'Moonlit II', category: 'Utility', value: '1250g', effect: 'Sheds Moonlight out to Near while Equipped.' },
        { name: 'Moonlit III', category: 'Utility', value: '5000g', effect: 'Sheds Moonlight out to Far while Equipped.' },
        { name: 'Store Spell', category: 'Utility', value: '1000g', effect: 'Reduce Caster\'s Maximum Mana to store a Casting of a Spell.' },
        { name: 'Radiant I', category: 'Utility', value: '2000g', effect: 'Sheds Sunlight out to Close while Equipped.' },
        { name: 'Radiant II', category: 'Utility', value: '5000g', effect: 'Sheds Sunlight out to Near while Equipped.' },
        { name: 'Radiant III', category: 'Utility', value: '20000g', effect: 'Sheds Sunlight out to Far while Equipped.' },
        { name: 'Warning', category: 'Unique', value: '7500g', effect: 'Bound Being can\'t be surprised, and is awoken if foes are Near.' }
    ]
    },
    companions: {
      label: 'Companions',
      type: 'list',
      isVisible: false,
      items: [
        {
          name: 'Alligator/Crocodile',
          type: 'Large Beast',
          HD: 3,
          HP: 13,
          Speed: "30' (Swim)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '2 [as Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd8 and Restrained if the Target is its size or smaller. This attack always hits a Target Restrained by this attack.',
            },
          ],
          Abilities: [
            {
              name: 'Hold Breath',
              desc: 'Can hold its breath for 1 hour.',
            },
          ],
        },
        {
          name: 'Ant, Giant',
          type: 'Medium Beast',
          HD: 2,
          HP: 9,
          Speed: "60'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '3 [as (+1) Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '2d6',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Ape',
          type: 'Medium Beast',
          HD: 4,
          HP: 18,
          Speed: "40' (Climb)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Maul [Multi-Attack]',
              desc: '2xClaw',
            },
            {
              name: 'Claw [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Ape, Giant',
          type: 'Large Beast',
          HD: 4,
          HP: 18,
          Speed: "40' (Climb)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '2 [as (+1) Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Maul [Multi-Attack]',
              desc: '2xClaw',
            },
            {
              name: 'Claw [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Badger',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "25'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: 'Sickened',
          Actions: [
            {
              name: 'Maul [Multi-Attack]',
              desc: '2xClaw',
            },
            {
              name: 'Claw [Melee Attack]',
              desc: 'd3',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Bat',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "5' (Fly 30')",
          Zone: 'Midline',
          Senses: 'Echolocation',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '1 and pass [Endure] or become Sickened (Cd6 days)',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
          ],
        },
        {
          name: 'Bat, Giant',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "10' (Fly 60')",
          Zone: 'Midline',
          Senses: 'Echolocation',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd4 and pass [Endure] or become Sickened (Cd6 days)',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
          ],
        },
        {
          name: 'Bear',
          type: 'Medium Beast',
          HD: 5,
          HP: 22,
          Speed: "40' (Climb)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Maul [Multi-Attack]',
              desc: 'Two Claws and a Bite. If both Claws hit the same Target, the Bite can automatically hit that Target.',
            },
            {
              name: 'Claws [Melee Attack]',
              desc: 'd6',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd8',
            },
          ],
          Abilities: [
            {
              name: 'Dense Muscled',
              desc: 'Grapples and Shoves as Large.',
            },
          ],
        },
        {
          name: 'Bee, Giant',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "10' (Fly 50')",
          Zone: 'Midline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Sting [Melee Attack]',
              desc: '2d4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Beetle, Bombardier',
          type: 'Small Beast',
          HD: 2,
          HP: 2,
          Speed: "40'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: "Noxious Gas [Attack, Cone 10' | Endure] (Recharge Cd6)",
              desc: '2d6, half on pass and not a Crit.',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Beetle, Giant Fire',
          type: 'Small Beast',
          HD: 2,
          HP: 2,
          Speed: "40'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '2d4',
            },
          ],
          Abilities: [
            {
              name: 'Bioluminescent',
              desc: 'Sheds Light out to Near.',
            },
            {
              name: 'Soft Underbelly',
              desc: 'Its Armor is 0 while it is Prone.',
            },
          ],
        },
        {
          name: 'Beetle, Giant Tiger',
          type: 'Medium Beast',
          HD: 3,
          HP: 13,
          Speed: "50'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '3 [as Plate]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '2d6',
            },
          ],
          Abilities: [
            {
              name: 'Soft Underbelly',
              desc: 'Its Armor is 0 while it is Prone.',
            },
          ],
        },
        {
          name: 'Boar',
          type: 'Medium Beast',
          HD: 3,
          HP: 13,
          Speed: "50'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Tusk [Melee Attack]',
              desc: '2d4',
            },
          ],
          Abilities: [
            {
              name: 'Relentless',
              desc: 'Once per Day, if it is reduced to 0 HP, it instead regains d4 HP.',
            },
          ],
        },
        {
          name: 'Cat',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "40' (Climb)",
          Zone: 'Midline',
          Senses: 'Darksight',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Claw [Melee Attack]',
              desc: '1',
            },
          ],
          Abilities: [
            {
              name: 'Righting Reflex',
              desc: "It doesn’t take falling damage from falling 40' or less.",
            },
          ],
        },
        {
          name: 'Cat, Great',
          type: 'Medium Beast',
          HD: 5,
          HP: 22,
          Speed: "50'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Multi-Attack',
              desc: '2xClaw and 1xBite',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd10',
            },
            {
              name: 'Claws [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [
            {
              name: 'Dense Muscled',
              desc: 'Grapples and Shoves as Large.',
            },
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
            {
              name: 'Pounce',
              desc: "If it moves at least 20' before an attack on the same Turn, the Target is also knocked Prone.",
            },
          ],
        },
        {
          name: 'Cattle',
          type: 'Large Beast',
          HD: 4,
          HP: 18,
          Speed: "25'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Horn [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Centipede, Giant',
          type: 'Small Beast',
          HD: 2,
          HP: 2,
          Speed: "20' (Climb)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'Pass [Endure] or become Sickened (Cd4, Paralyzed)',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Chicken',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "30'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Beak [Melee Attack]',
              desc: '1',
            },
          ],
          Abilities: [
            {
              name: 'Flutter',
              desc: "It can't support itself in the air while flying at the end its Turn, but it does not take damage from falling if the distance was 30' or less.",
            },
          ],
        },
        {
          name: 'Crab, Giant',
          type: 'Medium Beast',
          HD: 3,
          HP: 13,
          Speed: "20'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '3 [as Plate]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Multi-Attack',
              desc: '2xPincer',
            },
            {
              name: 'Pincer [Melee Attack]',
              desc: '2d6',
            },
          ],
          Abilities: [
            {
              name: 'Amphibious',
              desc: 'It can breathe air and water.',
            },
            {
              name: 'On-Sight',
              desc: 'Is Berserk, considers all Beings Enemies.',
            },
          ],
        },
        {
          name: 'Crayfish, Giant',
          type: 'Large Beast',
          HD: 5,
          HP: 22,
          Speed: "25' (Swim)",
          Zone: 'Frontline',
          Senses: null,
          Armor: '2 [as Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Snip-Snip [Multi-Attack]',
              desc: '2xClaw',
            },
            {
              name: 'Claw [Melee Attack]',
              desc: '2d8 and Restrained if smaller.',
            },
          ],
          Abilities: [
            {
              name: 'Amphibious',
              desc: 'It can breathe air and water.',
            },
          ],
        },
        {
          name: 'Deer',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "50'",
          Zone: 'Midline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Hooves [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Dog',
          type: '[Small/Medium] Beast',
          HD: 1 / 1,
          HP: 1 / 4,
          Speed: "30'/40'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '1/d4',
            },
          ],
          Abilities: [
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
          ],
        },
        {
          name: 'Electric Eel',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "0' (Swim 30')",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Shock [Attack, Aura Close | Endure]',
              desc: '2d6, Paralyzed (Cd4) if failed by 5 or more.',
            },
            {
              name: 'Bite [Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [
            {
              name: 'Aquatic',
              desc: 'Can only breathe water.',
            },
          ],
        },
        {
          name: 'Frog/Toad',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "20' (Climb, Cling, Swim)",
          Zone: 'Midline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '0',
            },
          ],
          Abilities: [
            {
              name: 'Amphibious',
              desc: 'Can breathe air or water.',
            },
          ],
        },
        {
          name: 'Frog/Toad, Giant',
          type: 'Medium Beast',
          HD: 2,
          HP: 9,
          Speed: "20' (Climb, Cling, Swim)",
          Zone: 'Midline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Multi-Attack',
              desc: '1xTongue and 1xBite',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd6',
            },
            {
              name: 'Tongue [Melee Attack, Near (Medium or smaller Being)]',
              desc: 'Restrained and pulled Close',
            },
          ],
          Abilities: [
            {
              name: 'Amphibious',
              desc: 'Can breathe air or water.',
            },
          ],
        },
        {
          name: 'Hawk',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "5' (Fly 30')",
          Zone: 'Midline',
          Senses: 'Darksight',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Talon [Melee Attack]',
              desc: '1',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
          ],
        },
        {
          name: 'Horse, Draft',
          type: 'Large Beast',
          HD: 3,
          HP: 13,
          Speed: "30'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Hoof [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Horse, Riding',
          type: 'Large Beast',
          HD: 2,
          HP: 9,
          Speed: "80'",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Multi-Attack',
              desc: '2xHoof',
            },
            {
              name: 'Hoof [Melee Attack]',
              desc: 'd4',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Horse, War',
          type: 'Large Beast',
          HD: 3,
          HP: 13,
          Speed: "40'",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Multi-Attack',
              desc: '2xHoof',
            },
            {
              name: 'Hoof [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Leech, Giant',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "10' (Swim 20')",
          Zone: 'Frontline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Drain [Melee Attack, Restrained Being]',
              desc: 'd4 healing this Being for the damage',
            },
            {
              name: 'Latch [Melee Attack]',
              desc: 'd4 and Restrained if Medium or smaller',
            },
          ],
          Abilities: [
            {
              name: 'Amphibious',
              desc: 'Can breathe air or water.',
            },
            {
              name: 'Blood Sense',
              desc: 'It can sense Beings missing any HP within 1 mile as if by Blindsight and deals an extra die of damage to them.',
            },
          ],
        },
        {
          name: 'Lizard, Giant Draco',
          type: 'Large Beast',
          HD: 4,
          HP: 18,
          Speed: "40' (70' with Glide)",
          Zone: 'Frontline',
          Senses: 'Darksight',
          Armor: '2 [as Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd10',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Lizard, Giant Gecko',
          type: 'Large Beast',
          HD: 3,
          HP: 13,
          Speed: "40' (Climb)",
          Zone: 'Frontline',
          Senses: 'Darksight',
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd8',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Owl',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "5' (Fly 60')",
          Zone: 'Midline',
          Senses: 'Darksight',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Talon [Melee Attack]',
              desc: '1',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
          ],
        },
        {
          name: 'Pteranodon',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "10' (Fly 60')",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Beak [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Quetzalcoatlus',
          type: 'Huge Beast',
          HD: 3,
          HP: 13,
          Speed: "10' (Fly 60')",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Beak [Melee Attack]',
              desc: '3d6',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Rabbit',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "45'",
          Zone: 'Backline',
          Senses: null,
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '1',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
          ],
        },
        {
          name: 'Rat',
          type: 'Small Beast',
          HD: 1,
          HP: 1,
          Speed: "30'",
          Zone: 'Midline',
          Senses: 'Darksight',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '1 and Sickened (Cd6 Days).',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
          ],
        },
        {
          name: 'Rat, Giant',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "30'",
          Zone: 'Midline',
          Senses: 'Darksight',
          Armor: '0 [as Unarmored]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd3 and pass [Endure] or become Sickened (Cd6 days)',
            },
          ],
          Abilities: [
            {
              name: 'Nimble',
              desc: 'Attacks against it can’t be Favored if it can Move.',
            },
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
          ],
        },
        {
          name: 'Scorpion, Giant',
          type: 'Large Beast',
          HD: 4,
          HP: 18,
          Speed: "30' (Climb 10')",
          Zone: 'Frontline',
          Senses: null,
          Armor: '3 [as (+1) Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Pin [Multi-Attack]',
              desc: '2xClaw and 1xSting',
            },
            {
              name: 'Sting [Melee Attack]',
              desc: 'd4 and pass [Endure] against Sickened or gain 1 Fatigue',
            },
            {
              name: 'Claw [Melee Attack]',
              desc: "d10 and Restrained if its the second of this Being's Claw to hit it this Turn",
            },
          ],
          Abilities: [],
        },
        {
          name: 'Snake, Cobra',
          type: 'Medium Beast',
          HD: 1,
          HP: 4,
          Speed: "20'",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Venom Spit [Ranged Attack, Near] (Recharge Cd4)',
              desc: '0 and, if succeed by 5 or more, Blinded',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd3 and pass [Endure] or become Sickened (Cd6 damage each minute)',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Snake, Pit Viper',
          type: 'Medium Beast',
          HD: 2,
          HP: 9,
          Speed: "20'",
          Zone: 'Midline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd4 and pass [Endure] or become Sickened (Cd6 damage each minute)',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Spider, Giant Black Widow',
          type: 'Medium Beast',
          HD: 3,
          HP: 13,
          Speed: "40' (Cling)",
          Zone: 'Frontline',
          Senses: 'Darksight',
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '2d6 and pass [Endure] or become Sickened (Cd4, +1 Fatigue each Round).',
            },
          ],
          Abilities: [
            {
              name: 'Webs',
              desc: 'Its web is an Object with 4 HP and Armor: 5.',
            },
            {
              name: 'Web Walker',
              desc: 'It can sense any Being on the same web as it as if by Blindsight, and is not impeded by web as Difficult Terrain.',
            },
          ],
        },
        {
          name: 'Spider, Giant Crab',
          type: 'Medium Beast',
          HD: 2,
          HP: 9,
          Speed: "40' (Cling)",
          Zone: 'Frontline',
          Senses: 'Darksight',
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd8 and pass [Endure] with a +2 bonus or become Sickened (Cd4, +1 Fatigue each Round).',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Spider, Giant Tarantella',
          type: 'Medium Beast',
          HD: 4,
          HP: 18,
          Speed: "40' (Climb, Cling)",
          Zone: 'Frontline',
          Senses: 'Darksight',
          Armor: '2 [as Chain]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd8 and pass [Endure] or become Sickened (Cd4, Vulnerable and must skip its Move to dance in place causing a -4 penalty to Attack Checks and giving them +1 Fatigue each Round. Anyone who witnesses this dancing must pass [Will] or also become Charmed this way for (Cd4)).',
            },
          ],
          Abilities: [],
        },
        {
          name: 'Velociraptor',
          type: 'Small Beast',
          HD: 3,
          HP: 12,
          Speed: "45'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
          ],
        },
        {
          name: 'Weasel, Giant',
          type: 'Medium Beast',
          HD: 3,
          HP: 12,
          Speed: "40'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Drain [Action, a Restrained Being]',
              desc: '2d6',
            },
            {
              name: 'Bite [Melee Attack]',
              desc: 'd4 and Restrained.',
            },
          ],
          Abilities: [
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
          ],
        },
        {
          name: 'Wolf',
          type: 'Medium Beast',
          HD: 2,
          HP: 9,
          Speed: "40'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: 'd6',
            },
          ],
          Abilities: [
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
            {
              name: 'Pounce',
              desc: "If it moves at least 20' before an attack on the same Turn, the Target is also knocked Prone if it is Medium or smaller.",
            },
          ],
        },
        {
          name: 'Wolf, Dire',
          type: 'Large Beast',
          HD: 5,
          HP: 22,
          Speed: "50'",
          Zone: 'Frontline',
          Senses: null,
          Armor: '1 [as Leather]',
          Immune: null,
          Weak: null,
          StatusImmunities: null,
          Actions: [
            {
              name: 'Bite [Melee Attack]',
              desc: '2d4',
            },
          ],
          Abilities: [
            {
              name: 'Pack Hunter',
              desc: "Targets within 5 feet of one of this Being's Allies are Vulnerable to its attacks.",
            },
            {
              name: 'Pounce',
              desc: "If it moves at least 20' before an attack on the same Turn, the Target is also knocked Prone if it is Large or smaller.",
            },
          ],
        },
      ],
    },
    itemsList: {
      label: 'Items List',
      type: 'list',
      isVisible: false,
      items: [
        {
          label: 'Alchemy & Medicine',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Alchemy Tools', Cost: '50s', Slots: 2 },
            { Item: 'Alembic', Cost: '1g 20s', Slots: 1 },
            { Item: 'Antitoxin', Cost: '50s', Slots: 1 },
            { Item: 'Alchemical Item (Simple)', Cost: '20s', Slots: 1 },
            { Item: 'Alchemical Item (Complex)', Cost: '50s', Slots: 1 },
            { Item: 'Alchemical Item (Intricate)', Cost: '2g 50s', Slots: 1 },
            { Item: 'Alchemical Item (Masterwork)', Cost: '10g', Slots: 1 },
            { Item: 'Bottle, glass', Cost: '2s', Slots: 1 },
            { Item: 'Bucket', Cost: '5s', Slots: 1 },
            { Item: 'Cauldron', Cost: '2g', Slots: 2 },
            { Item: 'Cruicible', Cost: '10s', Slots: 1 },
            { Item: 'Flask', Cost: '2c', Slots: 1 },
            { Item: 'Graduate', Cost: '5s', Slots: 1 },
            { Item: 'Med Kit', Cost: '50s', Slots: 1 },
            { Item: 'Jar, Clay', Cost: '1s', Slots: 1 },
            { Item: 'Jar, Glass', Cost: '3s', Slots: 1 },
            { Item: 'Jar, Metal', Cost: '10s', Slots: 1 },
            { Item: 'Jug, clay', Cost: '2c', Slots: 1 },
            { Item: 'Percolator', Cost: '10s', Slots: 1 },
            { Item: 'Materials', Cost: '1g', Slots: 1 },
            { Item: 'Mortar and pestle', Cost: '10s', Slots: 1 },
            { Item: 'Oil, flask', Cost: '1s', Slots: 1 },
            { Item: 'Perfume, vial', Cost: '50s', Slots: 1 },
            { Item: 'Pot, Clay', Cost: '1s', Slots: 1 },
            { Item: 'Pot, Iron', Cost: '5s', Slots: 1 },
            { Item: 'Soap, bar', Cost: '2c', Slots: 1 },
            { Item: 'Tongs', Cost: '3s', Slots: 1 },
            { Item: 'Vial, Clay', Cost: '1s', Slots: 1 },
            { Item: 'Vial, Glass', Cost: '3s', Slots: 1 },
            { Item: 'Vial, Metal', Cost: '10s', Slots: 1 },
            { Item: 'Vial, Gold-inlaid', Cost: '1g', Slots: 1 },
          ],
        },
        {
          label: 'Astronomy & Navigation',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Astrolabe', Cost: '20s', Slots: 1 },
            { Item: 'Case, map/scroll', Cost: '10s', Slots: 1 },
            { Item: 'Compass', Cost: '20s', Slots: 1 },
            { Item: 'Orrery', Cost: '3g', Slots: 2 },
            { Item: 'Periscope', Cost: '2g', Slots: 1 },
            { Item: 'Spyglass', Cost: '1g', Slots: 1 },
            { Item: 'Sundial', Cost: '2g 50s', Slots: 1 },
            { Item: 'Telescope', Cost: '2g', Slots: 2 },
          ],
        },
        {
          label: 'Beasts & Husbandry',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Animal feed (per Day)', Cost: '5c', Slots: 1 },
            { Item: 'Barding, light', Cost: '1g', Slots: 2 },
            { Item: 'Barding, heavy', Cost: '2g 50s', Slots: 3 },
            { Item: 'Camel', Cost: '10g', Slots: 'N/A' },
            { Item: 'Cat', Cost: '1g', Slots: 'N/A' },
            { Item: 'Cattle, Bison', Cost: '25g', Slots: 'N/A' },
            { Item: 'Cattle, Bull', Cost: '60g', Slots: 'N/A' },
            { Item: 'Cattle, Cow', Cost: '9g', Slots: 'N/A' },
            { Item: 'Cattle, Ox', Cost: '5g', Slots: 'N/A' },
            { Item: 'Dog, Common', Cost: '2g', Slots: 'N/A' },
            { Item: 'Dog, Warhound', Cost: '10g', Slots: 'N/A' },
            { Item: 'Elephant', Cost: '20g', Slots: 'N/A' },
            { Item: 'Fowl, Chicken, hen', Cost: '2s', Slots: 1 },
            { Item: 'Fowl, Chicken, rooster', Cost: '1s', Slots: 1 },
            { Item: 'Fowl, Duck', Cost: '5s', Slots: 1 },
            { Item: 'Horses, Draft', Cost: '4g', Slots: 'N/A' },
            { Item: 'Horses, Pony', Cost: '3g 50s', Slots: 'N/A' },
            { Item: 'Horses, Riding', Cost: '7g 50s', Slots: 'N/A' },
            { Item: 'Horses, Warhorse', Cost: '25g', Slots: 'N/A' },
            { Item: 'Mule', Cost: '3g', Slots: 'N/A' },
            { Item: 'Rabbit', Cost: '30s', Slots: 'N/A' },
            { Item: 'Rat', Cost: '10s', Slots: 1 },
            { Item: 'Rats, bag of 20', Cost: '2g', Slots: 2 },
            { Item: 'Saddle & tack', Cost: '2g 50s', Slots: 2 },
            { Item: 'Stabling (per day)', Cost: '5s', Slots: 'N/A' },
          ],
        },
        {
          label: 'Books & Magic',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Book', Cost: '20s', Slots: 1 },
            { Item: 'Candle', Cost: '50c', Slots: 0 },
            { Item: 'Case, map/scroll', Cost: '10s', Slots: 1 },
            { Item: 'Chalk, bag of', Cost: '20s', Slots: 1 },
            { Item: 'Hourglass, hour', Cost: '20s', Slots: 1 },
            { Item: 'Candle mold', Cost: '12s', Slots: 1 },
            { Item: 'Censer', Cost: '50s', Slots: 1 },
            { Item: 'Holy water', Cost: '50s', Slots: 1 },
            { Item: 'Incense (stick)', Cost: '5c', Slots: 0 },
            { Item: 'Ink, enchanted (1 oz)', Cost: '1g', Slots: 1 },
            { Item: 'Ink, writing (1 oz)', Cost: '10s', Slots: 1 },
            { Item: 'Magnifying glass', Cost: '50s', Slots: 1 },
            { Item: 'Paper (1 sheet)', Cost: '2s', Slots: 0 },
            { Item: 'Parchment (1 sheet)', Cost: '1s', Slots: 0 },
            { Item: 'Quill', Cost: '5s', Slots: 0 },
            { Item: 'Scroll, blank', Cost: '1g', Slots: 0 },
            { Item: 'Sealing wax', Cost: '5s', Slots: 1 },
            { Item: 'Spellbook', Cost: '15g', Slots: 1 },
            { Item: 'Trinket', Cost: '50s', Slots: 1 },
            { Item: 'Wood stake', Cost: '2c', Slots: 1 },
          ],
        },
        {
          label: 'Clothing Hygiene & Textiles',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Blanket', Cost: '4s', Slots: 1 },
            { Item: 'Clothes, casual', Cost: '50s', Slots: 1 },
            { Item: 'Clothes, formal', Cost: '1g 50s', Slots: 1 },
            { Item: 'Clothes, winter set', Cost: '1g', Slots: 1 },
            { Item: 'Clothing, Belt', Cost: '5s', Slots: 1 },
            { Item: 'Clothing, Boots', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Caftan', Cost: '3s', Slots: 1 },
            { Item: 'Clothing, Cape', Cost: '8s', Slots: 1 },
            { Item: 'Clothing, Cloak', Cost: '5s', Slots: 1 },
            { Item: 'Clothing, Cowl', Cost: '2s', Slots: 1 },
            { Item: 'Clothing, Doublet', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Dress, casual', Cost: '20s', Slots: 1 },
            { Item: 'Clothing, Dress, formal', Cost: '1g', Slots: 1 },
            { Item: 'Clothing, Frock', Cost: '5s', Slots: 1 },
            { Item: 'Clothing, Girdle', Cost: '7s', Slots: 1 },
            { Item: 'Clothing, Gloves', Cost: '2s', Slots: 1 },
            { Item: 'Clothing, Leggings', Cost: '5s', Slots: 1 },
            { Item: 'Clothing, Mantle', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Pants, casual', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Pants, formal', Cost: '40s', Slots: 1 },
            { Item: 'Clothing, Robe', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Scarf', Cost: '1s', Slots: 1 },
            { Item: 'Clothing, Shirt, casual', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Shirt, formal', Cost: '30s', Slots: 1 },
            { Item: 'Clothing, Shoes, casual', Cost: '20s', Slots: 1 },
            { Item: 'Clothing, Shoes, formal', Cost: '80s', Slots: 1 },
            { Item: 'Clothing, Skirt', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Smock', Cost: '3s', Slots: 1 },
            { Item: 'Clothing, Tunic', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Vest', Cost: '10s', Slots: 1 },
            { Item: 'Clothing, Vestments', Cost: '1g', Slots: 1 },
            { Item: 'Costume', Cost: '50s', Slots: 1 },
            { Item: 'Fabric, Plain (1 sq. yd)', Cost: '50c', Slots: 1 },
            { Item: 'Fabric, Fine (1 sq. yd)', Cost: '1s', Slots: 1 },
            { Item: 'Makeup kit', Cost: '50s', Slots: 1 },
            { Item: 'Mirror', Cost: '10s', Slots: 1 },
            { Item: 'Needle, sewing', Cost: '1c', Slots: 1 },
            { Item: 'Perfume, vial', Cost: '50s', Slots: 1 },
            { Item: 'Razor, shaving', Cost: '10s', Slots: 1 },
            { Item: 'Soap, bar', Cost: '2c', Slots: 1 },
            { Item: 'String/twine, 100 feet', Cost: '2s', Slots: 1 },
          ],
        },
        {
          label: 'Containers & Packs',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots', 'Capacity'],
          rows: [
            { Item: 'Backpack', Cost: '5s', Slots: '1 (0 worn)', Capacity: '+2 Slots' },
            { Item: 'Bottle, glass', Cost: '2s', Slots: 1, Capacity: '1.5 pints' },
            { Item: 'Bucket', Cost: '5c', Slots: 1, Capacity: '1 gallon' },
            { Item: 'Cauldron', Cost: '2g', Slots: 2, Capacity: '30 gallon' },
            { Item: 'Flask', Cost: '2c', Slots: 1, Capacity: '1 pint' },
            { Item: 'Graduate', Cost: '5s', Slots: 1, Capacity: '1.5 pint' },
            { Item: 'Jar, Clay', Cost: '1s', Slots: 1, Capacity: '1 pint' },
            { Item: 'Jar, Glass', Cost: '3s', Slots: 1, Capacity: '1 pint' },
            { Item: 'Jar, Metal', Cost: '10s', Slots: 1, Capacity: '1 pint' },
            { Item: 'Jug, clay', Cost: '2c', Slots: 1, Capacity: '1 gallon' },
            { Item: 'Percolator', Cost: '10s', Slots: 1, Capacity: '1 pint' },
            { Item: 'Pot, Clay', Cost: '1s', Slots: 1, Capacity: '1 gallon' },
            { Item: 'Pot, Iron', Cost: '5s', Slots: 1, Capacity: '1 gallon' },
            { Item: 'Vial, Clay', Cost: '1s', Slots: 1, Capacity: '4 ounces' },
            { Item: 'Vial, Glass', Cost: '3s', Slots: 1, Capacity: '4 ounces' },
            { Item: 'Vial, Metal', Cost: '10s', Slots: 1, Capacity: '4 ounces' },
            { Item: 'Vial, Gold-inlaid', Cost: '1g', Slots: 1, Capacity: '4 ounces' },
          ],
        },
        {
          label: 'Cooking & Food',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Basket', Cost: '4s', Slots: 1 },
            { Item: 'Brazier', Cost: '1g', Slots: 2 },
            { Item: 'Bread, loaf of', Cost: '1s', Slots: 1 },
            { Item: 'Can opener', Cost: '5s', Slots: 'N/A' },
            { Item: 'Cooking Tools', Cost: '50s', Slots: 2 },
            { Item: 'Coffee grounds, (1 lb. bag)', Cost: '1s', Slots: 1 },
            { Item: 'Egg, dozen', Cost: '2s', Slots: 1 },
            { Item: 'Flour (1 lb. bag)', Cost: '1s', Slots: 1 },
            { Item: 'Heat mat', Cost: '2g 50s', Slots: 1 },
            { Item: 'Iron pan', Cost: '8s', Slots: 1 },
            { Item: 'Iron pot', Cost: '5s', Slots: 1 },
            { Item: 'Kettle', Cost: '8s', Slots: 1 },
            { Item: 'Meals, Horrible', Cost: '1s', Slots: 1 },
            { Item: 'Meals, Poor', Cost: '5s', Slots: 1 },
            { Item: 'Meals, Good', Cost: '10s', Slots: 1 },
            { Item: 'Meals, Delicious', Cost: '20s', Slots: 1 },
            { Item: 'Meals, Excellent', Cost: '50s', Slots: 1 },
            { Item: 'Meals, Opulent', Cost: '1g', Slots: 1 },
            { Item: 'Mess kit', Cost: '50s', Slots: 1 },
            { Item: 'Oil, cooking (flask)', Cost: '10s', Slots: 1 },
            { Item: 'Produce, Single', Cost: '10c', Slots: 0 },
            { Item: 'Produce, 1 lb. bag', Cost: '1s', Slots: 1 },
            { Item: 'Rations (1 day)', Cost: '1s', Slots: 0 },
            { Item: 'Sack', Cost: '1c', Slots: 0 },
            { Item: 'Spices, Common (1 lb.)', Cost: '5c', Slots: 1 },
            { Item: 'Spices, Exotic (1 lb.)', Cost: '5s', Slots: 1 },
            { Item: 'Spices, Rare (1 lb.)', Cost: '1g', Slots: 1 },
            { Item: 'Salt (1 lb. bag)', Cost: '1s', Slots: 1 },
            { Item: 'Tankard', Cost: '1s', Slots: 1 },
            { Item: 'Tongs', Cost: '3s', Slots: 1 },
            { Item: 'Tripod, cooking', Cost: '20s', Slots: 1 },
            { Item: 'Waterskin', Cost: '2s', Slots: 1 },
            { Item: 'Wax, beeswax (1 lb.)', Cost: '3s', Slots: 1 },
            { Item: 'Wax, sealing (1 lb.)', Cost: '10s', Slots: 1 },
          ],
        },
        {
          label: 'Games & Toys',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Cards, playing deck', Cost: '5s', Slots: 1 },
            { Item: 'Cards, marked deck', Cost: '20s', Slots: 1 },
            { Item: 'Cards, tarot deck', Cost: '20s', Slots: 1 },
            { Item: 'Dice set', Cost: '5s', Slots: 1 },
            { Item: 'Dice set, loaded', Cost: '20s', Slots: 1 },
            { Item: 'Doll', Cost: '2s', Slots: 1 },
            { Item: 'Firecracker', Cost: '1s', Slots: 1 },
            { Item: 'Game set', Cost: '50s', Slots: 1 },
            { Item: 'Juggling balls, set of 3', Cost: '2s', Slots: 1 },
            { Item: 'Kicksack', Cost: '2s', Slots: 1 },
            { Item: 'Marbles, bag of', Cost: '8s', Slots: 1 },
            { Item: 'Noisemaker', Cost: '5s', Slots: 1 },
            { Item: 'Sportball', Cost: '10s', Slots: 1 },
            { Item: 'Toy, basic', Cost: '2s', Slots: 1 },
            { Item: 'Toy, complex', Cost: '20s', Slots: 1 },
            { Item: 'Toy, premium', Cost: '1g', Slots: 1 },
          ],
        },
        {
          label: 'Gems Jewelry & Smithing',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Gems, Common', Cost: '1g', Slots: 0 },
            { Item: 'Gems, Uncommon', Cost: '5g', Slots: 0 },
            { Item: 'Gems, Rare', Cost: '50g', Slots: 0 },
            { Item: 'Gems, Very rare', Cost: '100g', Slots: 0 },
            { Item: 'Ingot', Cost: '50x Coin', Slots: 1 },
            { Item: 'Jewelry, Amulet/necklace', Cost: '50s', Slots: 0 },
            { Item: 'Jewelry, Belt buckle, decorative', Cost: '1g', Slots: 0 },
            { Item: 'Jewelry, Barrette', Cost: '50s', Slots: 0 },
            { Item: 'Jewelry, Bracelet, gold', Cost: '2g 50s', Slots: 0 },
            { Item: 'Jewelry, Bracelet, silver', Cost: '1g', Slots: 0 },
            { Item: 'Jewelry, Circlet, brass', Cost: '20s', Slots: 0 },
            { Item: 'Jewelry, Circlet, gold', Cost: '1g 50s', Slots: 0 },
            { Item: 'Jewelry, Circlet, silver', Cost: '50s', Slots: 0 },
            { Item: 'Jewelry, Earring', Cost: '20s', Slots: 0 },
            { Item: 'Jewelry, Locket', Cost: '2g 50s', Slots: 0 },
            { Item: 'Jewelry, Monocle', Cost: '40s', Slots: 0 },
            { Item: 'Jewelry, Pendant', Cost: '4g 50s', Slots: 0 },
            { Item: 'Jewelry, Ring, basic', Cost: '10s', Slots: 0 },
            { Item: 'Jewelry, Ring, crest/signet', Cost: '50s', Slots: 0 },
            { Item: 'Jewelry, Spectacles', Cost: '80s', Slots: 0 },
          ],
        },
        {
          label: 'Hardware',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Ball bearings, bag', Cost: '10s', Slots: 1 },
            { Item: 'Bell, handheld', Cost: '10s', Slots: 1 },
            { Item: 'Bellows', Cost: '10s', Slots: 1 },
            { Item: 'Block and tackle', Cost: '10s', Slots: 1 },
            { Item: 'Bucket', Cost: '5s', Slots: 1 },
            { Item: 'Chain (10 feet)', Cost: '50s', Slots: 2 },
            { Item: 'Chalk, piece of', Cost: '1s', Slots: 0 },
            { Item: 'Chest', Cost: '50s', Slots: 2 },
            { Item: 'Chisel', Cost: '20s', Slots: 1 },
            { Item: 'Crowbar', Cost: '20s', Slots: 1 },
            { Item: 'Drill, hand', Cost: '5s', Slots: 1 },
            { Item: 'Earplugs', Cost: '3s', Slots: 0 },
            { Item: 'Glass, tubing (1-foot)', Cost: '1s', Slots: 1 },
            { Item: 'Glass cutter', Cost: '2g', Slots: 1 },
            { Item: 'Hammer', Cost: '5s', Slots: 1 },
            { Item: 'Hammer, sledge', Cost: '20s', Slots: 2 },
            { Item: 'Ladder (10-foot)', Cost: '50s', Slots: 2 },
            { Item: 'Lockpick', Cost: '5s', Slots: 0 },
            { Item: 'Magnet, small', Cost: '10s', Slots: 0 },
            { Item: 'Magnifying glass', Cost: '50s', Slots: 1 },
            { Item: 'Manacles', Cost: '20s', Slots: 1 },
            { Item: 'Nails, iron (50)', Cost: '5s', Slots: 1 },
            { Item: 'Paint, gallon', Cost: '20s', Slots: 1 },
            { Item: 'Paint, pot', Cost: '2s', Slots: 1 },
            { Item: 'Pickaxe', Cost: '20s', Slots: 1 },
            { Item: 'Piton', Cost: '5c', Slots: 1 },
            { Item: 'Pole (10-foot)', Cost: '5s', Slots: 1 },
            { Item: 'Pole, collapsing (10-foot)', Cost: '1g', Slots: 1 },
            { Item: 'Pouch', Cost: '1s', Slots: 0 },
            { Item: 'Rope (50 feet)', Cost: '10s', Slots: 1 },
            { Item: 'Sack', Cost: '1c', Slots: 1 },
            { Item: 'Scissors', Cost: '5s', Slots: 1 },
            { Item: 'Shovel', Cost: '20s', Slots: 1 },
            { Item: 'Spikes, iron (10)', Cost: '10s', Slots: 1 },
            { Item: 'Tripwire', Cost: '2s', Slots: 1 },
            { Item: 'Whetstone', Cost: '10s', Slots: 1 },
            { Item: 'Wood stake', Cost: '2c', Slots: 1 },
          ],
        },
        {
          label: 'Liquor & Spirits',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Ale/Cider, Keg', Cost: '1g 50s', Slots: 2 },
            { Item: 'Ale/Cider, Gallon', Cost: '20s', Slots: 1 },
            { Item: 'Ale/Cider, Mug', Cost: '5s', Slots: 1 },
            { Item: 'Barrel, large', Cost: '40s', Slots: 2 },
            { Item: 'Barrel, small', Cost: '20s', Slots: 1 },
            { Item: 'Beer, Keg', Cost: '1g 50s', Slots: 2 },
            { Item: 'Beer, Gallon', Cost: '20s', Slots: 1 },
            { Item: 'Beer, Mug', Cost: '5s', Slots: 1 },
            { Item: 'Liquor, Barrel', Cost: '1g 50s', Slots: 2 },
            { Item: 'Liquor, Bottle', Cost: '20s', Slots: 1 },
            { Item: 'Liquor, Shot of', Cost: '2s', Slots: 0 },
            { Item: 'Tankard', Cost: '1s', Slots: 1 },
            { Item: 'Wine, Common, bottle', Cost: '2s', Slots: 1 },
            { Item: 'Wine, Common, cup', Cost: '40c', Slots: 0 },
            { Item: 'Wine, Common, cask', Cost: '1g', Slots: 2 },
            { Item: 'Wine, Fine, bottle', Cost: '1g', Slots: 1 },
            { Item: 'Wine, Fine, cup', Cost: '20s', Slots: 0 },
            { Item: 'Wine, Fine, cask', Cost: '280g', Slots: 2 },
          ],
        },
        {
          label: 'Musical',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Accordion', Cost: '5g', Slots: 2 },
            { Item: 'Bagpipes', Cost: '1g', Slots: 2 },
            { Item: 'Concertina', Cost: '1g', Slots: 2 },
            { Item: 'Drum', Cost: '25s', Slots: 2 },
            { Item: 'Flute', Cost: '1g', Slots: 1 },
            { Item: 'Harp', Cost: '5g', Slots: 2 },
            { Item: 'Hunting horn', Cost: '50s', Slots: 1 },
            { Item: 'Hurdy gurdy', Cost: '10g', Slots: 2 },
            { Item: 'Lute', Cost: '1g 20s', Slots: 2 },
            { Item: 'Lyre', Cost: '1g', Slots: 2 },
            { Item: 'Sacbut', Cost: '50s', Slots: 2 },
            { Item: 'Shawm', Cost: '50s', Slots: 2 },
            { Item: 'Trumpet', Cost: '50s', Slots: 1 },
            { Item: 'Book, sheet music', Cost: '20s', Slots: 1 },
          ],
        },
        {
          label: 'Outdoors',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Air bladder', Cost: '1s', Slots: 1 },
            { Item: 'Backpack', Cost: '5s', Slots: '1 (0 worn)' },
            { Item: 'Bedroll', Cost: '1s', Slots: 1 },
            { Item: 'Caltrops, bag of 10', Cost: '4s', Slots: 1 },
            { Item: 'Fishing rod', Cost: '30s', Slots: 1 },
            { Item: 'Fishing tackle', Cost: '5s', Slots: 1 },
            { Item: 'Flint & steel', Cost: '4s', Slots: 1 },
            { Item: 'Grappling hook', Cost: '10s', Slots: 1 },
            { Item: 'Hammock', Cost: '50s', Slots: 1 },
            { Item: 'Heatsuit outfit', Cost: '2g', Slots: 2 },
            { Item: 'Hunting trap', Cost: '70s', Slots: 1 },
            { Item: 'Lamp', Cost: '5s', Slots: 1 },
            { Item: 'Lantern, bullseye', Cost: '1g', Slots: 1 },
            { Item: 'Lantern, hooded', Cost: '50s', Slots: 1 },
            { Item: 'Rope (50 feet)', Cost: '10s', Slots: 1 },
            { Item: 'Shovel', Cost: '20s', Slots: 1 },
            { Item: 'Signal whistle', Cost: '5c', Slots: 1 },
            { Item: 'Spyglass', Cost: '1g', Slots: 1 },
            { Item: 'Tent, one-person', Cost: '30s', Slots: 1 },
            { Item: 'Tent, two-person', Cost: '50s', Slots: 2 },
            { Item: 'Tent, four-person', Cost: '1g 25s', Slots: 3 },
            { Item: 'Tent, ten-person', Cost: '2g 50s', Slots: 3 },
            { Item: 'Tinderbox', Cost: '5s', Slots: 1 },
            { Item: 'Torch', Cost: '1s', Slots: 1 },
            { Item: 'Waterskin', Cost: '2s', Slots: 1 },
          ],
        },
        {
          label: 'Tools',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Alchemy Tools', Cost: '50s', Slots: 2 },
            { Item: 'Blacksmithing Tools', Cost: '50s', Slots: 2 },
            { Item: 'Brewing Tools', Cost: '50s', Slots: 2 },
            { Item: 'Cooking Tools', Cost: '50s', Slots: 2 },
            { Item: 'Herbalism Tools', Cost: '50s', Slots: 2 },
            { Item: 'Jeweler Tools', Cost: '50s', Slots: 2 },
            { Item: 'Leatherworking Tools', Cost: '50s', Slots: 2 },
            { Item: 'Pottery Tools', Cost: '50s', Slots: 2 },
            { Item: 'Scribing Tools', Cost: '50s', Slots: 2 },
            { Item: 'Tinker Tools', Cost: '50s', Slots: 2 },
            { Item: 'Woodworking Tools', Cost: '50s', Slots: 2 },
          ],
        },
        {
          label: 'Trade Goods',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Ingots, Copper', Cost: '50c', Slots: 1 },
            { Item: 'Ingots, Silver', Cost: '50s', Slots: 1 },
            { Item: 'Ingots, Gold', Cost: '50g', Slots: 1 },
            { Item: 'Personal seal', Cost: '50s', Slots: 'N/A' },
            { Item: "Scale, merchant's", Cost: '2g', Slots: 1 },
            { Item: 'Spices (per 1 lb.), Common', Cost: '5c', Slots: 1 },
            { Item: 'Spices (per 1 lb.), Exotic', Cost: '5s', Slots: 1 },
            { Item: 'Spices (per 1 lb.), Rare', Cost: '1g', Slots: 1 },
          ],
        },
        {
          label: 'Personal Items',
          type: 'table',
          headers: ['Item', 'Cost', 'Slots'],
          rows: [
            { Item: 'Bedroll', Cost: '1s', Slots: 1 },
            { Item: 'Blanket', Cost: '4s', Slots: 1 },
            { Item: 'Book, blank', Cost: '20s', Slots: 1 },
            { Item: 'Clothes, casual', Cost: '50s', Slots: 1 },
            { Item: 'Ink, enchanted (1 oz)', Cost: '1g', Slots: 1 },
            { Item: 'Mess kit', Cost: '50s', Slots: 1 },
            { Item: 'Perfume, vial', Cost: '50s', Slots: 1 },
            { Item: 'Pipe, smoking', Cost: '10s', Slots: 1 },
            { Item: 'Razor, shaving', Cost: '10s', Slots: 1 },
            { Item: 'Soap, bar', Cost: '2c', Slots: 1 },
            { Item: 'Sunrod', Cost: '50s', Slots: 1 },
            { Item: 'Trinket', Cost: '50s', Slots: 1 },
            { Item: 'Waterskin', Cost: '2s', Slots: 1 },
          ],
        },
      ],
    },
    alchemicalItems: {
      label: 'Alchemical Items',
      type: 'list',
      isVisible: false,
      items: [
        {
          label: 'Acids',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: 'Acid, Basic',
              Value: '50s',
              Effect: 'Corrosive liquid. A Target hit takes d6 damage and is Burning (Cd4).',
            },
            {
              Item: 'Acid, Defoliator',
              Value: '50s',
              Effect:
                'Target takes d6 damage (Burning Cd6 if wood/plant). Kills natural plants Close to impact. Destroys 1-foot circle of non-Relic Item, reducing Armor by 1 or Weapon damage die by one size.',
            },
            { Item: 'Acid, Green Slime', Value: '5g', Effect: 'Contains a green slime.' },
            {
              Item: 'Acid, Oxidizing',
              Value: '50s',
              Effect:
                'Target takes d6 damage (Burning Cd6 if metal). Destroys 1-foot circle of non-Relic Item, reducing Armor by 1 or Weapon damage die by one size.',
            },
          ],
        },
        {
          label: 'Concoctions',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: 'Adhesive',
              Value: '50s',
              Effect: 'Bonds an unsecured Object (<10 lbs) to anything (>10 lbs), securing it.',
            },
            {
              Item: 'Alkahest',
              Value: '50s',
              Effect: 'Dissolves an Alchemical Item back to raw materials after 1 minute.',
            },
            { Item: 'Antitoxin', Value: '50s', Effect: 'Removes the Sickened Status.' },
            {
              Item: 'Darksight Powder',
              Value: '50s',
              Effect:
                'Powder only visible with Darksight. Contains enough to write a short sentence.',
            },
            {
              Item: 'Gravebane',
              Value: '2g',
              Effect:
                'Creates smoke out to Near for 1 minute. Undead are Dazed while in the smoke.',
            },
            {
              Item: 'Holy Water',
              Value: '50s',
              Effect: 'Undead and Hellspawn hit with it take d6 damage and are Burning (Cd4).',
            },
            {
              Item: 'Homunculus Soup',
              Value: '7g 50s',
              Effect:
                "Creates a homunculus under the alchemist's control, and it uses their Craft Skill for any Checks it makes.",
            },
            {
              Item: 'Ice Skin',
              Value: '50s',
              Effect:
                'Coats a Medium or smaller Being for a Shift, protecting them against Bitter Cold.',
            },
            {
              Item: 'Insect Repellent',
              Value: '50s',
              Effect:
                'Coats a Medium or smaller Being for a Shift; insects Near it act Frightened.',
            },
            {
              Item: 'Instant Rope',
              Value: '2g',
              Effect: 'Forms a 50-foot-long rope for 1 minute, then crumbles to dust.',
            },
            {
              Item: 'Instant Wall',
              Value: '5g',
              Effect: 'Creates a 10x10x1 foot wall (20 HP, Armor 2) for 1 minute, then crumbles.',
            },
            { Item: 'Perfume', Value: '50s', Effect: 'A fragrant, pleasant spray.' },
            {
              Item: 'Shriek Paste',
              Value: '50s',
              Effect:
                "Coats area or Being for 1 week. When light is shed Near, it shrieks audibly within 300' for 1 minute.",
            },
            {
              Item: 'Smelling Salts',
              Value: '5s',
              Effect: 'Wakes up a Being Unconscious from sleep.',
            },
            {
              Item: 'Smoke Stick',
              Value: '10s',
              Effect: 'Produces thick smoke (10-foot column or 60-foot sphere indoors) for Cd6.',
            },
            { Item: 'Soap', Value: '2c', Effect: 'Fragrant bar of fat and oil, used for bathing.' },
            { Item: 'Toothpaste', Value: '5s', Effect: 'Hygiene item.' },
          ],
        },
        {
          label: 'Explosives',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: "Alchemist's Fire",
              Value: '50s',
              Effect: 'Deals 2d6 damage and Target is Burning (Cd6).',
            },
            {
              Item: 'Dwarfblind Stone',
              Value: '2g',
              Effect: 'A hit Target with Darksight is Blinded (Cd6).',
            },
            {
              Item: 'Frigid Azote',
              Value: '50s',
              Effect:
                'A hit Target takes d6 damage and its Speed is halved until the end of its next Turn.',
            },
            {
              Item: 'Levin Shell',
              Value: '50s',
              Effect:
                'A hit Target takes d6 damage and any other Close Beings take half. Beings taking damage are Dazed until end of next Turn.',
            },
            {
              Item: 'Splash Catalyst',
              Value: '2g 50s',
              Effect:
                'When combined with another alchemical attack item, allows Targeting a point for a Close Area of Effect.',
            },
            {
              Item: 'Tanglefoot Bag',
              Value: '50s',
              Effect: 'A hit Target is Restrained (Cd4 Rounds). No effect underwater.',
            },
            {
              Item: 'Thunderstone',
              Value: '50s',
              Effect: "Anything Near the Target can't hear until the end of its next Turn.",
            },
          ],
        },
        {
          label: 'Oils',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: 'Oil, Basic',
              Value: '10s',
              Effect:
                'Coats area/Target. Can be ignited, causing Burning (Cd6). Fuels a lantern for a Shift.',
            },
            {
              Item: 'Oil, Anointing',
              Value: '50s',
              Effect:
                'Acts as basic oil. When coated on a Weapon that is ignited, the weapon counts as Silvered.',
            },
            {
              Item: 'Oil, Bladefire',
              Value: '50s',
              Effect:
                'Acts as basic oil. When coated on a Weapon that is ignited, it sheds Light (Near) and attacks cause Burning (Cd4).',
            },
            {
              Item: "Oil, Crone's Ire",
              Value: '5g',
              Effect:
                "Acts as basic oil. Ignited weapon damage explodes vs Casters. If dice explode, Target's Focus ends.",
            },
            {
              Item: 'Oil, Ghostflame',
              Value: '5g',
              Effect: "Acts as basic oil. Ignited weapon's attacks can hit incorporeal Beings.",
            },
            {
              Item: 'Oil, Vicious',
              Value: '5g',
              Effect:
                "Acts as basic oil. Ignited weapon's damage vs Targets at half HP or less can explode. Grants Favor to track.",
            },
            {
              Item: 'Oil, Wyrmwound',
              Value: '5g',
              Effect:
                "Acts as basic oil. Ignited weapon's damage against scaled Beings can explode and ignores 2 Armor.",
            },
          ],
        },
        {
          label: 'Poisons',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            { Item: 'Poison, Basic', Value: '20s', Effect: 'The Target is Sickened (Cd4 damage).' },
            {
              Item: 'Poison, Deadly Nightshade',
              Value: '2g',
              Effect:
                'Target is Sickened (Cd4 damage). If cursed with Lycanthropy, curse is removed. Requires 1g wolfsbane to Craft.',
            },
            {
              Item: 'Poison, Truth Serum',
              Value: '2g',
              Effect: "Target is Sickened (Cd8, it can't knowingly tell a lie).",
            },
          ],
        },
        {
          label: 'Potions',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: 'Potion, Anger I',
              Value: '2g 50s',
              Effect: 'Consumer becomes Berserk for Cd4 Rounds.',
            },
            {
              Item: 'Potion, Anger II',
              Value: '25g',
              Effect: 'Consumer becomes Berserk for Cd6 Rounds.',
            },
            {
              Item: 'Potion, Anger III',
              Value: '250g',
              Effect: 'Consumer becomes Berserk for Cd8 Rounds.',
            },
            {
              Item: 'Potion, Clairaudience',
              Value: '50g',
              Effect:
                'For 1 Hour, consumer can hear what another Being of choice hears (within Far).',
            },
            {
              Item: 'Potion, Clairvoyance',
              Value: '125g',
              Effect:
                'For 1 Hour, consumer can see what another Being of choice sees (within Far).',
            },
            {
              Item: 'Potion, Clearbreath',
              Value: '50s',
              Effect: 'Consumer gains Favor on Saves against foul smells and gases for 1 hour.',
            },
            {
              Item: 'Potion, Control Beast',
              Value: '25g',
              Effect:
                'Consumer gains ability to control a Beast for 1 Hour (requires Will Save, Focus).',
            },
            {
              Item: 'Potion, Control Person',
              Value: '250g',
              Effect:
                'Consumer gains ability to control a Person for 1 Hour (requires Will Save, Focus).',
            },
            {
              Item: 'Potion, Control Monster',
              Value: '1250g',
              Effect:
                'Consumer gains ability to control a Monster for 1 Hour (requires Will Save, Focus).',
            },
            {
              Item: 'Potion, Diminution',
              Value: '25g',
              Effect:
                'For 1 Hour, consumer becomes Small. Damage dice reduced by one size (min d4).',
            },
            {
              Item: 'Potion, ESP',
              Value: '250g',
              Effect: 'For 1 Hour, consumer gains Telepathy (Far) (requires Focus).',
            },
            {
              Item: 'Potion, Flying',
              Value: '1250g',
              Effect: "For 1 Hour, consumer has a 120' Fly Speed.",
            },
            {
              Item: 'Potion, Freedom',
              Value: '250g',
              Effect: 'For 1 Hour, consumer is Immune to Restrained and Paralyzed Statuses.',
            },
            {
              Item: 'Potion, Gaseous Form',
              Value: '250g',
              Effect:
                "For 1 Hour, consumer's body becomes gas. Drops items, can't Attack/Cast, can seep, Immune to non-Relic attack damage.",
            },
            {
              Item: 'Potion, Giant Strength',
              Value: '250g',
              Effect:
                "For 1 Hour, consumer's attacks deal extra die of damage. Can treat boulders as Melee Weapons (Thrown, 3d6).",
            },
            {
              Item: 'Potion, Growth',
              Value: '175g',
              Effect:
                "For 1 Hour, consumer's size increases by one and attacks deal extra die of damage.",
            },
            { Item: 'Potion, Healing I', Value: '2g 50s', Effect: 'Consumer regains (d6+1) HP.' },
            { Item: 'Potion, Healing II', Value: '25g', Effect: 'Consumer regains (2d6+2) HP.' },
            { Item: 'Potion, Healing III', Value: '250g', Effect: 'Consumer regains (3d6+3) HP.' },
            {
              Item: 'Potion, Invisibility',
              Value: '50g',
              Effect:
                'For 1 Hour, consumer becomes Invisible until they attempt to harm another Being.',
            },
            {
              Item: 'Potion, Invulnerability I',
              Value: '20g',
              Effect: 'For 1 Minute, consumer gains +1 bonus to Armor and Saves.',
            },
            {
              Item: 'Potion, Invulnerability II',
              Value: '500g',
              Effect: 'For 1 Minute, consumer gains +2 bonus to Armor and Saves.',
            },
            {
              Item: 'Potion, Invulnerability III',
              Value: '12500g',
              Effect: 'For 1 Minute, consumer gains +3 bonus to Armor and Saves.',
            },
            {
              Item: 'Potion, Levitation',
              Value: '40g',
              Effect:
                'For 1 Hour, consumer can Move vertically up/down (Fly), must gain momentum for horizontal.',
            },
            {
              Item: 'Potion, Longbreath',
              Value: '50s',
              Effect:
                'For 1 hour, consumer can hold its breath indefinitely while not Incapacitated.',
            },
            {
              Item: 'Potion, Mana I',
              Value: '7g 50s',
              Effect: 'Consumer regains (d6+1) Mana. Can only benefit once per Rest.',
            },
            {
              Item: 'Potion, Mana II',
              Value: '15g',
              Effect: 'Consumer regains (2d6+2) Mana. Can only benefit once per Rest.',
            },
            {
              Item: 'Potion, Mana III',
              Value: '50g',
              Effect: 'Consumer regains (3d6+3) Mana. Can only benefit once per Rest.',
            },
            {
              Item: 'Potion, Polymorph',
              Value: '70g',
              Effect:
                'Consumer is transformed as per Polymorph Spell for 1 Hour. (Includes random form table).',
            },
            { Item: 'Potion, Regeneration I', Value: '5g', Effect: 'Consumer regains Cd4 HP.' },
            { Item: 'Potion, Regeneration II', Value: '10g', Effect: 'Consumer regains Cd6 HP.' },
            { Item: 'Potion, Regeneration III', Value: '100g', Effect: 'Consumer regains Cd8 HP.' },
            {
              Item: 'Potion, Resistance, Cold',
              Value: '25g',
              Effect:
                'For 1 Hour, consumer not harmed by Bitter Cold, +2 Saves vs Cold, reduce Cold damage by 1 per die.',
            },
            {
              Item: 'Potion, Resistance, Fire',
              Value: '25g',
              Effect:
                'For 1 Hour, consumer not harmed by Sweltering Heat, +2 Saves vs Fire, reduce Fire damage by 1 per die.',
            },
            {
              Item: 'Potion, Resistance, Shock',
              Value: '25g',
              Effect:
                'For 1 Hour, consumer +2 Saves vs Dazed/Paralyzed/Shock, reduce Shock damage by 1 per die.',
            },
            {
              Item: 'Potion, Speed I',
              Value: '2g 50s',
              Effect: "For 1 Hour, consumer's Speed increased by +5 ft.",
            },
            {
              Item: 'Potion, Speed II',
              Value: '7g 50s',
              Effect: "For 1 Hour, consumer's Speed increased by +10 ft.",
            },
            {
              Item: 'Potion, Speed III',
              Value: '25g',
              Effect: "For 1 Hour, consumer's Speed increased by +15 ft.",
            },
          ],
        },
        {
          label: 'Torches & Candles',
          type: 'table',
          headers: ['Item', 'Value', 'Effect'],
          rows: [
            {
              Item: 'Candle, Basic',
              Value: '1c',
              Effect: 'Acts as a torch, but its Light only sheds out to Close for 1 hour.',
            },
            {
              Item: 'Candle, Calming',
              Value: '2g 50s',
              Effect:
                'Sheds Close Light for 1 hour. Those in Light gain Favor on Saves vs Berserk or Frightened.',
            },
            {
              Item: 'Candle, Insectbane',
              Value: '1s',
              Effect:
                'Sheds Close Light for 1 hour. Insects act as Frightened while within the light.',
            },
            {
              Item: 'Candle, Restful',
              Value: '2g 50s',
              Effect:
                'Sheds Close Light for 1 hour. Breather in area grants Favor on next Will Save that Shift.',
            },
            {
              Item: 'Sunrod',
              Value: '50s',
              Effect: 'Sheds Light out to Near for a Shift (Close is Sunlight).',
            },
            { Item: 'Torch, Basic', Value: '1s', Effect: 'Provides Near Light for 1 hour.' },
            {
              Item: 'Torch, Frigidflame',
              Value: '2g',
              Effect: 'Sheds Moonlight and counts as a source of ice rather than fire.',
            },
            {
              Item: 'Torch, Repel Beast',
              Value: '2g',
              Effect: 'Beasts in the Light it sheds are Frightened (until damaged, 1/Day).',
            },
            {
              Item: 'Torch, Sentry',
              Value: '5g',
              Effect: 'Effects that cause Invisibility are suspended while in its Light.',
            },
            {
              Item: 'Torch, Tindertwig',
              Value: '50s',
              Effect: 'Ignites when struck against a rough surface. Does not burn out; reusable.',
            },
          ],
        },
      ],
    },
    startingPacks: {
      label: 'Starting Gear Packs',
      type: 'table',
      isVisible: false,
      headers: ['Pack', 'Contents', 'Wealth Left'],
      rows: [
        {
          Pack: 'Alchemist',
          Contents: 'alchemy tools, materials (1g), Light armor',
          'Wealth Left': '87s',
        },
        {
          Pack: 'Assassin',
          Contents: 'alchemy tools, materials (1g), dagger (2), basic poison, Light armor',
          'Wealth Left': '60s',
        },
        {
          Pack: 'Astronomer',
          Contents: 'trinket, telescope, astrolabe, map case',
          'Wealth Left': '7s',
        },
        {
          Pack: 'Blacksmith',
          Contents: 'warhammer, Heavy armor, blacksmithing tools, materials (50s)',
          'Wealth Left': '47s',
        },
        {
          Pack: 'Bounty Hunter',
          Contents:
            'rifle, handgun, box of bullets, rope (50 feet), manacles, lockpick (3), Light armor',
          'Wealth Left': '15s',
        },
        {
          Pack: 'Brawler',
          Contents: 'caestus (2), Medium armor, tankard',
          'Wealth Left': '1g 46s',
        },
        {
          Pack: 'Charlatan',
          Contents: 'club, dagger, Light armor, loaded dice, playing cards',
          'Wealth Left': '2g 34s',
        },
        {
          Pack: 'Conman',
          Contents: 'dagger (2), Light armor, loaded dice set, marked deck',
          'Wealth Left': '1g 50s',
        },
        {
          Pack: 'Cook',
          Contents: 'cooking tools, ingredients (1g), flour bag, mess kit, iron pan',
          'Wealth Left': '76s',
        },
        {
          Pack: 'Courtesan',
          Contents: 'perfume, dagger (2), makeup kit, bottle of common wine',
          'Wealth Left': '1g 63s',
        },
        {
          Pack: 'Devout',
          Contents: 'trinket, incense (20 sticks), Light armor, holy water, anointing oil',
          'Wealth Left': '91s',
        },
        {
          Pack: 'Entertainer',
          Contents: 'shortsword, Light armor, costume, lute',
          'Wealth Left': '61s',
        },
        {
          Pack: 'Envoy',
          Contents: 'shortsword, Light armor, scroll case, quill and ink, parchment (10)',
          'Wealth Left': '1g 45s',
        },
        {
          Pack: 'Fortune Teller',
          Contents: 'trinket, tarot cards, dagger (2), Light armor',
          'Wealth Left': '1g 15s',
        },
        {
          Pack: 'Gladiator',
          Contents: 'shortsword, buckler, Light armor',
          'Wealth Left': '1g 65s',
        },
        {
          Pack: 'Hermit',
          Contents: 'staff, herbalism tools, materials (50s), hooded lantern, tarot cards',
          'Wealth Left': '1g 5s',
        },
        {
          Pack: 'Highwayman',
          Contents: 'sawed off shotgun, box of shells, Light armor, dagger (2)',
          'Wealth Left': '45s',
        },
        {
          Pack: 'Investigator',
          Contents: 'handgun, box of bullets, dagger (2), magnifying glass, Light armor',
          'Wealth Left': '1g 15s',
        },
        {
          Pack: 'Knight',
          Contents: 'longsword, standard shield, Heavy armor',
          'Wealth Left': '20s',
        },
        {
          Pack: 'Mage',
          Contents: 'trinket (2), robe, blank book, scribe tools',
          'Wealth Left': '31s',
        },
        {
          Pack: 'Miner',
          Contents: 'light hammer (2), pickaxe, jeweler tools, Light armor',
          'Wealth Left': '1g 55s',
        },
        { Pack: 'Monk', Contents: 'katar (2), staff, Light armor', 'Wealth Left': '1g 85s' },
        {
          Pack: 'Musician',
          Contents: 'lute, sheet music book, shortsword, l.armor',
          'Wealth Left': '75s',
        },
        {
          Pack: 'Noble',
          Contents: 'shortsword, handgun and bullets, formal clothes, mirror, signet ring',
          'Wealth Left': '5s',
        },
        { Pack: 'Nomad', Contents: 'staff, dagger (2), shortbow, quiver', 'Wealth Left': '1g 75s' },
        {
          Pack: 'Occultist',
          Contents: 'trinket, dagger (2), herbalism tools, materials (1g)',
          'Wealth Left': '65s',
        },
        {
          Pack: 'Physician',
          Contents: 'med kit, herbalism tools, materials (50s), antitoxin (2)',
          'Wealth Left': '35s',
        },
        {
          Pack: 'Scout',
          Contents: 'longbow, quiver, Light armor, compass',
          'Wealth Left': '1g 25s',
        },
        {
          Pack: 'Seaman',
          Contents: 'handgun, box of bullets, shortsword, Light armor, net',
          'Wealth Left': '1g 55s',
        },
        { Pack: 'Sellsword', Contents: 'longsword, buckler, Medium armor', 'Wealth Left': '95s' },
        { Pack: 'Sentinel', Contents: 'greatshield, Heavy armor', 'Wealth Left': '35s' },
        {
          Pack: 'Spy',
          Contents: 'dagger, garrote, makeup kit, Light armor, formal clothes',
          'Wealth Left': '1g 55s',
        },
        {
          Pack: 'Trapper',
          Contents: 'longbow, quiver, hunting trap, leatherworking tools, Light armor',
          'Wealth Left': '24s',
        },
        {
          Pack: 'Tinker',
          Contents: 'tinker tools, materials (1g), crossbow, bolt case',
          'Wealth Left': '60s',
        },
        { Pack: 'Warrior', Contents: 'greataxe, javelin (2), Light armor', 'Wealth Left': '74s' },
        {
          Pack: 'Watchman',
          Contents: 'club, light crossbow, bolt case, Medium armor, hooded lantern, oil',
          'Wealth Left': '33s',
        },
      ],
      notes:
        'You start with 3g (300s) to purchase gear, or you can choose one of these packs. Each pack spends the 3g, with the remaining Wealth listed. In addition to the items listed, each pack also includes: a backpack, bedroll, 5 days of rations, 2 torches, and a waterskin. You also start with one set of casual clothes and a pouch, which do not count against wealth.',
    },
    conditions: {
      label: 'Conditions',
      type: 'table',
      isVisible: true,
      headers: ['Condition', 'Effect'],
      rows: [
        {
          Condition: 'Berserk',
          Effect:
            "It can't Focus, and it can only Attack, Move, and Rush. It doesn't make Morale Checks, and it can't be Frightened.",
        },
        { Condition: 'Blinded', Effect: 'It can’t see and is Vulnerable.' },
        {
          Condition: 'Burning',
          Effect:
            'A die roll indicates damage it takes at the start of its Turns, unless an appropriate action is taken to end it (such as dousing fire).',
        },
        { Condition: 'Charmed', Effect: "It can't willingly attack the charmer." },
        {
          Condition: 'Confused',
          Effect: 'Its Checks and Saves have Hinder, and Saves against its Actions have Favor.',
        },
        { Condition: 'Dazed', Effect: "It can't Focus or Move unless it uses an Action to do so." },
        {
          Condition: 'Fatigued',
          Effect:
            "Fatigue is measured from 0 to 5. Each Fatigue occupies an Item Slot. At 3 or more Fatigue, it can't Rush. At 5 Fatigue, it dies.",
        },
        { Condition: 'Frightened', Effect: 'It has a -2 penalty to damage it deals.' },
        {
          Condition: 'Incapacitated',
          Effect:
            'It can’t Focus or use its Actions or Move. It fails all Might and Dexterity Checks. It is Vulnerable.',
        },
        {
          Condition: 'Invisible',
          Effect:
            'It can’t be seen by normal senses and those that can’t see it act as Blinded for Checks and Saves involving it.',
        },
        { Condition: 'Paralyzed', Effect: 'It is Incapacitated and its Speed is 0.' },
        {
          Condition: 'Prone',
          Effect:
            "You can stand from Prone by using 10 feet of Speed. While Prone, it can only move by crawling (2 feet of Speed for 1 foot of movement) and it can't Rush. It is Vulnerable for the purposes of Melee Attacks and Dodge Checks.",
        },
        { Condition: 'Restrained', Effect: 'It is Vulnerable, and its Speed is 0.' },
        {
          Condition: 'Sickened',
          Effect:
            'It has a -2 penalty to any healing it receives. Additional effects may be indicated in parenthesis, which apply while it is Sickened.',
        },
        {
          Condition: 'Suffocating',
          Effect:
            "Beings that aren't immune begin suffocating after not breathing for 1 Minute. Heroes gain 1 Fatigue each Round if a d8 roll is equal to or greater than their Might. Enemies gain 1 Fatigue each Round.",
        },
        {
          Condition: 'Unconscious',
          Effect:
            'It is Blinded, Incapacitated, and Prone. Close Attacks Targeting it always Crit.',
        },
        {
          Condition: 'Vulnerable',
          Effect:
            'Its Attack Checks, and Saves against Attacks have Hinder. Attacks against it have Favor.',
        },
      ],
    },
    characterCreation: {
      label: 'Character Creation Randomizers',
      type: 'list',
      isVisible: true,
      items: [
        {
          label: '1. Choose or roll Ancestry (d12)',
          type: 'table',
          headers: ['d12', 'Ancestry'],
          rows: [
            { d12: '1-6', Ancestry: 'Human' },
            { d12: '7', Ancestry: 'Dwarf' },
            { d12: '8', Ancestry: 'Elf' },
            { d12: '9', Ancestry: 'Halfling' },
            { d12: '10', Ancestry: 'Draken' },
            { d12: '11', Ancestry: 'Goblin' },
            { d12: '12', Ancestry: 'Orc' },
          ],
        },
        {
          label: '2. Choose or roll Class (d66)',
          type: 'table',
          headers: ['d66', 'Class'],
          rows: [
            { d66: '11-12', Class: 'Alchemist' },
            { d66: '13-14', Class: 'Barbarian' },
            { d66: '15-16', Class: 'Bard' },
            { d66: '21-22', Class: 'Dancer' },
            { d66: '23-24', Class: 'Druid' },
            { d66: '25-26', Class: 'Fighter' },
            { d66: '31-32', Class: 'Gunslinger' },
            { d66: '33-34', Class: 'Hunter' },
            { d66: '35-36', Class: 'Luminary' },
            { d66: '41-42', Class: 'Magus' },
            { d66: '43-44', Class: 'Merchant' },
            { d66: '45-46', Class: 'Pugilist' },
            { d66: '51-52', Class: 'Revelator' },
            { d66: '53-54', Class: 'Rogue' },
            { d66: '55-56', Class: 'Sorcerer' },
            { d66: '61-62', Class: 'Vanguard' },
            { d66: '63-64', Class: 'Witch' },
            { d66: '65-66', Class: 'Wizard' },
          ],
        },
        {
          label: '3. Choose or roll Stats array (d12)',
          type: 'table',
          headers: ['d12', 'Stats'],
          rows: [
            { d12: '1', Stats: '5, 5, 5, 4, 4, 3' },
            { d12: '2', Stats: '5, 5, 5, 5, 3, 2' },
            { d12: '3', Stats: '6, 5, 4, 4, 4, 3' },
            { d12: '4', Stats: '6, 5, 5, 4, 3, 2' },
            { d12: '5', Stats: '6, 6, 4, 3, 3, 3' },
            { d12: '6', Stats: '6, 6, 4, 4, 3, 2' },
            { d12: '7', Stats: '6, 6, 5, 3, 2, 2' },
            { d12: '8', Stats: '7, 4, 4, 4, 4, 2' },
            { d12: '9', Stats: '7, 4, 4, 4, 3, 3' },
            { d12: '10', Stats: '7, 5, 4, 3, 3, 2' },
            { d12: '11', Stats: '7, 5, 5, 2, 2, 2' },
            { d12: '12', Stats: '7, 6, 4, 2, 2, 2' },
          ],
          notes:
            'These are the six Stat values you assign to Might, Dexterity, Awareness, Reason, Presence, and Luck in any order.',
        },
      ],
    },
    checksCombat: {
      label: 'Checks & Combat',
      type: 'list',
      isVisible: true,
      items: [
        {
          label: 'Making Checks',
          type: 'table',
          headers: ['Result', 'Condition'],
          rows: [
            { Result: 'Crit', Condition: 'd20 rolls an unmodified 20.' },
            { Result: 'Pass', Condition: 'd20 rolls equal to or above Difficulty.' },
            { Result: 'Fail', Condition: 'd20 rolls below Difficulty.' },
          ],
          notes: "Roll a d20 and compare against the Check's Difficulty.",
        },
        {
          label: 'Calculating Difficulty',
          type: 'notes',
          notes:
            'Difficulty = 20 - Stat. If Trained with the Check, double the Stat first (Difficulty = 20 - (Stat x 2)).',
        },
        {
          label: 'Favor & Hinder',
          type: 'table',
          headers: ['Condition', 'Effect'],
          rows: [
            { Condition: 'Favored', Effect: 'Roll d20 with a d6 bonus.' },
            { Condition: 'Hindered', Effect: 'Roll d20 with a d6 penalty.' },
          ],
          notes:
            'Favor and Hinder cancel each other 1-for-1. They do not stack. A roll is either Favored or Hindered, using only one d6.',
        },
        {
          label: 'Crit Effects (Checks & Saves)',
          type: 'table',
          headers: ['Check Type', 'Benefit'],
          rows: [
            {
              'Check Type': 'Attack/Cast',
              Benefit: 'You can deal damage to the Target(s) equal to the Stat used.',
            },
            {
              'Check Type': 'Save',
              Benefit: "You aren't affected by what provoked the Save, and can use an Action.",
            },
          ],
        },
        {
          label: 'Combat Flow',
          type: 'table',
          headers: ['Concept', 'Description'],
          rows: [
            {
              Concept: 'Rounds & Turns',
              Description:
                'Time is measured in Rounds (~10 seconds). Each Round is broken into Turns for each Group.',
            },
            {
              Concept: 'Groups',
              Description:
                'Beings are placed in Groups (e.g., Heroes, Enemies). Each Group gets an Action and Move on their Turn.',
            },
            {
              Concept: 'Turn Order',
              Description:
                "Heroes take the first Turn. If surprise is possible, Heroes must pass a Detect Check; failure means they can't act on the first Hero turn.",
            },
            {
              Concept: 'Ending Combat',
              Description: 'Ends when Enemies are defeated (Death, Surrender, Flee).',
            },
          ],
        },
        {
          label: 'Actions',
          type: 'table',
          headers: ['Action', 'Description'],
          rows: [
            {
              Action: 'Attack',
              Description: 'Make an Attack Check with your Weapon, dealing its damage on a pass.',
            },
            { Action: 'Cast', Description: 'Cast a Spell.' },
            { Action: 'Hold', Description: 'Use an Action or Move on an Off-Turn.' },
            {
              Action: 'Jump',
              Description: 'Spend half your Speed to leap up to that distance horizontally.',
            },
            { Action: 'Rush', Description: 'Gain Speed this Turn equal to your Speed.' },
            { Action: 'Use', Description: 'Interact with or use an Item.' },
          ],
          notes: 'You can take your Action at any point during your Turn.',
        },
        {
          label: 'Movement',
          type: 'table',
          headers: ['Concept', 'Description'],
          rows: [
            {
              Concept: 'Speed',
              Description: 'How far you can Move during your Turn. Can be broken up.',
            },
            {
              Concept: 'Difficult Terrain',
              Description: 'Costs 2 feet of movement to move 1 foot.',
            },
            {
              Concept: 'Flanking',
              Description:
                'If at least two Allies are Close to a Foe (no more than one size larger), the Foe is Vulnerable.',
            },
          ],
        },
        {
          label: 'Defending',
          type: 'table',
          headers: ['Defense', 'Save Type', 'Notes'],
          rows: [
            {
              Defense: 'Block',
              'Save Type': 'Endure Save',
              Notes: 'Hindered if the attack is Ranged.',
            },
            {
              Defense: 'Dodge',
              'Save Type': 'Reflex Save',
              Notes: 'Hindered if wearing Heavy Armor.',
            },
          ],
          notes:
            "Can be used if not Incapacitated. If the Save passes, ignore one of the attack's highest rolled damage dice.",
        },
        {
          label: 'Damage Modifiers',
          type: 'table',
          headers: ['Modifier', 'Effect'],
          rows: [
            { Modifier: 'Armor', Effect: 'Subtracted from Attack damage.' },
            { Modifier: 'Immune', Effect: 'Unharmed by the damage.' },
            {
              Modifier: 'Weak',
              Effect: 'Ignores Armor and Immune, and deals an extra damage die.',
            },
          ],
        },
        {
          label: 'Focusing',
          type: 'notes',
          notes:
            'Lets some effects stay active over time. Focus ends early if dropped or if you Focus on another effect.',
        },
        {
          label: 'Dying',
          type: 'notes',
          notes:
            "Beings die if HP is reduced to 0, their body is destroyed, or they have 5 Fatigue. Dead Beings can't regain HP.",
        },
        {
          label: 'Enemy Checks & Saves',
          type: 'notes',
          notes:
            "Anything under GM control does not roll Checks/Saves. They are assumed to pass unless the Heroes' Check or Save succeeds.",
        },
      ],
    },
    downtimeResting: {
      label: 'Downtime & Resting',
      type: 'list',
      isVisible: true,
      items: [
        {
          label: 'Resting',
          type: 'table',
          headers: ['Rest Type', 'Duration', 'Effect'],
          rows: [
            {
              'Rest Type': 'Rest',
              Duration: '1 Shift (6 Hours)',
              Effect:
                'Requires light to no activity, must be fed and watered. Restores HP, Luck, and Mana to max. If HP is already max, removes 1 Fatigue instead.',
            },
            {
              'Rest Type': 'Breather',
              Duration: '1 Scene (10 Minutes)',
              Effect:
                'Once per Shift, you can eat a Ration and drink water to regain HP equal to your Might stat.',
            },
          ],
        },
        {
          label: 'Lodging Expenses (Optional)',
          type: 'table',
          headers: ['Quality', 'Cost/Day', 'Quality', 'Cost/Day'],
          rows: [
            {
              Quality: 'Horrible',
              'Cost/Day': '1s',
              'Quality ': 'Comfortable',
              'Cost/Day ': '20s',
            },
            { Quality: 'Poor', 'Cost/Day': '2s', 'Quality ': 'Luxury', 'Cost/Day ': '40s' },
            { Quality: 'Modest', 'Cost/Day': '10s', 'Quality ': 'Opulent', 'Cost/Day ': '1g' },
          ],
        },
        {
          label: 'Downtime Activities',
          type: 'notes',
          notes:
            'These activities generally take 1 Shift (6 Hours) to complete, unless otherwise specified.',
        },
        {
          label: 'Activity: Craft',
          type: 'notes',
          notes:
            "Make Items. Requires Materials worth at least half the Item's value and reasonable tools/environment. Your Craft Difficulty sets the Value you can Craft per Shift (see table). Multiple Shifts can be put in (non-consecutively). Scrapping: An Item can be scrapped for materials worth half its value.",
        },
        {
          label: 'Crafting Value per Shift',
          type: 'table',
          headers: ['Difficulty', 'Value', 'Difficulty', 'Value'],
          rows: [
            { Difficulty: '18-17', Value: '1s', 'Difficulty ': '10-9', 'Value ': '5g' },
            { Difficulty: '16-15', Value: '20s', 'Difficulty ': '8-7', 'Value ': '7g 50s' },
            { Difficulty: '14-13', Value: '50s', 'Difficulty ': '6', 'Value ': '10g' },
            { Difficulty: '12-11', Value: '2g 50s', 'Difficulty ': '', 'Value ': '' },
          ],
        },
        {
          label: 'Activity: Hunting',
          type: 'notes',
          notes:
            'Requires 1 Shift. Make a Survival Check. On a pass, roll on the Wild Game table. On a Crit, choose the Beast. Harvesting meat gives Rations or Materials equal to its HP (for Materials, multiply HP x 5s to get value). Harvesting is part of a Scene.',
        },
        {
          label: 'Wild Game Table (d6)',
          type: 'table',
          headers: ['d6', 'Beast', 'Rations per Beast'],
          rows: [
            { d6: 1, Beast: '2d6 Wolf', 'Rations per Beast': 9 },
            { d6: 2, Beast: 'd6 Fowl (as Hawk)', 'Rations per Beast': 1 },
            { d6: 3, Beast: '2d6 Vermin (as Rabbit)', 'Rations per Beast': 1 },
            { d6: 4, Beast: 'd6 Deer', 'Rations per Beast': 4 },
            { d6: 5, Beast: 'd6 Boar', 'Rations per Beast': 13 },
            { d6: 6, Beast: 'd4 Cattle', 'Rations per Beast': 18 },
          ],
        },
        {
          label: 'Activity: Foraging',
          type: 'notes',
          notes:
            'Spend 1 Shift (or during Travel at a Slow Pace). Make a Survival Check. On a pass, find either Food (d6 Rations) or Materials (d6 x 5s worth).',
        },
        {
          label: 'Activity: Study',
          type: 'notes',
          notes:
            'Spend 1 Shift. Gain a Studied die, which can be spent to gain Favor on a d20 roll you make in the next day (must be spent before roll resolves). Lose unspent Studied dice after a day. You can also change a choice from one of your Class Features (like a Spell Known).',
        },
      ],
    },
    levelUp: {
      label: 'Leveling Up',
      type: 'table',
      isVisible: true,
      headers: ['Step', 'Action'],
      rows: [
        {
          Step: '1. Update HP (AUTOMATIC in App)',
          Action: 'Increase your Max HP. Your new Max HP is equal to (MIT x New Level).',
        },
        {
          Step: '2. Gain Class Features (AUTOMATIC in App)',
          Action:
            'Consult your Class table. You gain any new Features listed for your new Level, or improvements to existing ones.',
        },
        {
          Step: '3. Check for Stat Increase (Even Levels)',
          Action:
            'If your new Level is an even number (2, 4, 6, 8, 10), increase one Stat of your choice by 1. A Stat cannot exceed 7.',
        },
        {
          Step: '4. Check for Perk (Odd Levels)',
          Action:
            "If your new Level is an odd number greater than 1 (3, 5, 7, 9), you gain one Perk. You may add it in this app by going to 'Abilities' tab and clicking '+ Ability'",
        },
      ],
    },
    spellCasting: {
      label: 'Spellcasting',
      type: 'list',
      isVisible: true,
      items: [
        {
          label: 'Casting Requirements & Process',
          type: 'table',
          headers: ['Step', 'Description'],
          rows: [
            {
              Step: '1. Requirements',
              Description: 'Hands must be open, or holding a spellbook, staff, or trinket.',
            },
            {
              Step: '2. Choose Intent',
              Description:
                'Decide: Deal Damage Only (0 Mana), Cause Effect Only (0 Mana), or Both (1 Mana).',
            },
            {
              Step: '3. Choose Delivery',
              Description:
                'Determine how the spell targets. Adds Mana cost based on type and modifications.',
            },
            {
              Step: '4. Choose Duration',
              Description:
                'Decide if the spell is Instant (until next turn) or requires Focus to maintain.',
            },
          ],
        },
        {
          label: 'Cast Checks',
          type: 'notes',
          notes: 'Make a Cast Check only if an unwilling Being is a Target of the spell.',
        },
        {
          label: 'Spell Damage',
          type: 'notes',
          notes:
            'Spells with a Damage Base deal 1d6 damage (cost included in Both intent). You can spend additional Mana to increase damage by 1d6 per Mana spent.',
        },
        {
          label: 'Spell Effect',
          type: 'notes',
          notes:
            'Describes what the spell subjects the Target to, unless cast only to deal damage.',
        },
        {
          label: 'Delivery Costs & Modifications',
          type: 'table',
          headers: ['Delivery', 'Base Cost Inc.', 'Modification Cost'],
          rows: [
            { Delivery: 'Aura', 'Base Cost Inc.': 2, 'Modification Cost': '+1 per +5 ft radius' },
            { Delivery: 'Cone', 'Base Cost Inc.': 2, 'Modification Cost': '+2 per +5 ft length' },
            { Delivery: 'Cube', 'Base Cost Inc.': 1, 'Modification Cost': '+1 per +5-foot-cube' },
            {
              Delivery: 'Imbue',
              'Base Cost Inc.': 0,
              'Modification Cost': '+2 per additional Target',
            },
            { Delivery: 'Glyph', 'Base Cost Inc.': 2, 'Modification Cost': 'N/A' },
            {
              Delivery: 'Line',
              'Base Cost Inc.': 2,
              'Modification Cost':
                '+1 per +10 ft length (Double cost to widen 5ft or heighten 10ft)',
            },
            {
              Delivery: 'Remote',
              'Base Cost Inc.': 0,
              'Modification Cost': '+1 per additional Target',
            },
            { Delivery: 'Sphere', 'Base Cost Inc.': 2, 'Modification Cost': '+1 per +5 ft radius' },
            { Delivery: 'Touch', 'Base Cost Inc.': 0, 'Modification Cost': 'N/A' },
          ],
        },
        {
          label: 'Delivery Descriptions',
          type: 'table',
          headers: ['Delivery', 'Description'],
          rows: [
            {
              Delivery: 'Aura',
              Description: '10-foot-radius from you, affecting Targets of choice within.',
            },
            { Delivery: 'Cone', Description: '15-foot cone Area in front of you.' },
            { Delivery: 'Cube', Description: '5-foot cube Area you can see.' },
            {
              Delivery: 'Imbue',
              Description:
                'Targets a Weapon equipped by a willing Being within Far. If it hits while Imbued, spend 1 Mana to Cast the Spell via Touch without using an Action.',
            },
            {
              Delivery: 'Glyph',
              Description:
                'Creates a 5-foot-square glyph on a Target you can see (no other glyph Close). Spell is cast in a 5-foot cube from the glyph when you choose; glyph disappears after.',
            },
            { Delivery: 'Line', Description: '30-foot-long, 5-foot-wide, 10-feet-tall Area.' },
            { Delivery: 'Remote', Description: 'An ambience or bolt on a Target.' },
            { Delivery: 'Sphere', Description: '5-foot-radius sphere in sight.' },
            { Delivery: 'Touch', Description: 'A Close Target, or yourself.' },
          ],
        },
        {
          label: 'Duration & Focus',
          type: 'table',
          headers: ['Type', 'Description'],
          rows: [
            {
              Type: 'Instant',
              Description:
                'Spell damage is instant. Effects last until your next Turn unless Focused.',
            },
            {
              Type: 'Focus',
              Description:
                'Lets effects stay active over time. Spell lasts until Focus stops. Requires spending 1 Mana and passing a Cast Check each Round if the spell includes an unwilling Target. Focus ends if dropped or if you Focus on another effect.',
            },
            {
              Type: 'Continual',
              Description: "Doesn't require Focus. Lasts until dismissed (no Action).",
            },
          ],
        },
      ],
    },
    weaponsArmorReference: {
      label: 'Weapons & Armor',
      type: 'list',
      isVisible: true,
      items: [
        {
          label: 'Armor',
          type: 'table',
          headers: ['Type', 'Rating', 'Value', 'Slots', 'Might Req.', 'Description'],
          rows: [
            {
              Type: 'Light',
              Rating: 1,
              Value: '50s',
              Slots: 2,
              'Might Req.': 3,
              Description: 'Leather, hide, padded.',
            },
            {
              Type: 'Medium',
              Rating: 2,
              Value: '1g',
              Slots: 2,
              'Might Req.': 4,
              Description: 'Chain, scale.',
            },
            {
              Type: 'Heavy',
              Rating: 3,
              Value: '2g',
              Slots: 3,
              'Might Req.': 5,
              Description: 'Plate, splint.',
            },
          ],
          notes:
            'Armor grants its Rating if yours was lower. If Might Req. is not met, you are Restrained. Equipping/unequipping takes a Scene (10 min).',
        },
        {
          label: 'Weapon Properties',
          type: 'table',
          headers: ['Property', 'Description'],
          rows: [
            { Property: 'Brawl', Description: 'Attacks with Brawl, can Grapple/Shove.' },
            { Property: 'Brutal', Description: 'Crits deal 1 extra damage die.' },
            { Property: 'Cleave', Description: 'Can deal half damage to two Targets.' },
            { Property: 'Entangle', Description: 'Can Grapple.' },
            { Property: 'Finesse', Description: 'Can attack with Finesse.' },
            { Property: 'Keen', Description: 'Crit on Attack Checks 1 lower.' },
            { Property: 'Long', Description: 'Its Range is 5 feet further.' },
            { Property: 'Near', Description: 'Can only Target up to Near.' },
            {
              Property: 'Ranged',
              Description: 'Attacks with Ranged. Attacking a Close Target Hinders the Check.',
            },
            {
              Property: 'Shield',
              Description: 'Ignores Hinder from Blocking Ranged Attacks. Can Shove.',
            },
            { Property: 'Thrown', Description: 'Can throw attack up to Near, or Far with Hinder.' },
          ],
        },
        {
          label: 'Weapon Grip',
          type: 'table',
          headers: ['Grip', 'Description'],
          rows: [
            { Grip: '1H', Description: 'One-Handed: Requires one hand.' },
            { Grip: '2H', Description: 'Two-Handed: Requires two hands.' },
            { Grip: 'F', Description: 'Fist: Your hands are open while using it.' },
            {
              Grip: 'V',
              Description: 'Versatile: Counts as 1H, but its damage die is one size larger if 2H.',
            },
          ],
        },
        {
          label: 'Combat Rules',
          type: 'table',
          headers: ['Rule', 'Description'],
          rows: [
            {
              Rule: 'Dual-Wielding',
              Description:
                'While you have two weapons equipped, you can skip your Move to make an attack with the off-hand Weapon.',
            },
            {
              Rule: 'Ammunition',
              Description:
                "Don't track mundane ammo. As long as you have a container (quiver, box, etc.) handy, you are assumed to have ammunition. Single ammo costs 5c (0 Slots), a Container costs 10s (1 Slot).",
            },
            {
              Rule: 'Crude Weapons',
              Description:
                'If attacking with an item not a conventional weapon, use stats for a comparable weapon (e.g., chair leg as club). Attacks have -1 damage and can use Craft for the Attack Check.',
            },
          ],
        },
        {
          label: 'Special Metals',
          type: 'table',
          headers: ['Metal', 'Cost Mult.', 'Effect'],
          rows: [
            {
              Metal: 'Adamant',
              'Cost Mult.': 'x50',
              Effect: 'Occupies +1 Slot. +1 to Armor (if Armor) or Weapon damage.',
            },
            { Metal: 'Cold Iron', 'Cost Mult.': 'x20', Effect: 'Situational weakness (Fae).' },
            {
              Metal: 'Silver',
              'Cost Mult.': 'x10',
              Effect: 'Blesses weapons against the accursed.',
            },
            { Metal: 'Mythral', 'Cost Mult.': 'x50', Effect: 'Occupies 1 fewer Slot (min 1).' },
            { Metal: 'Orichalcum', 'Cost Mult.': 'x50', Effect: 'Armor reduces Cast damage.' },
          ],
          notes: 'Apply multiplier to base cost.',
        },
      ],
    },
  },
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
  return table.rows.find((row) => {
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
  itemsList?.items.forEach((table) => {
    table.rows.forEach((row) => {
      map.set(row.Item.toLowerCase(), {
        name: row.Item,
        cost: row.Cost,
        slots: _parseSlots(row.Slots), // Use new parser
        type: 'item',
      });
    });
  });

  // 2. Add all weapons
  weapons?.rows.forEach((row) => {
    map.set(row.Weapon.toLowerCase(), {
      name: row.Weapon,
      cost: row.Value,
      slots: _parseSlots(row.Slots), // Use new parser
      type: 'weapon',
      data: row,
    });
  });

  // 3. Add all armor
  armor?.rows.forEach((row) => {
    const name = row.Type;
    const lowerName = name.toLowerCase();
    const armorData = {
      name: name,
      cost: row.Value,
      slots: _parseSlots(row.Slots), // Use new parser
      type: 'armor',
      data: row,
    };
    map.set(lowerName, armorData);
    if (lowerName === 'light') map.set('l. armor', armorData);
    if (lowerName === 'medium') map.set('m. armor', armorData);
    if (lowerName === 'heavy') map.set('h. armor', armorData);
  });
  return map;
};
const _parseCurrencyToCopper = (valueString, currencies) => {
  if (!valueString || typeof valueString !== 'string') return 0;

  // Get exchange rates from config, default to 0
  const goldRate = currencies.find((c) => c.id === 'gp')?.exchange || 0;
  const silverRate = currencies.find((c) => c.id === 'sp')?.exchange || 0;
  const copperRate = currencies.find((c) => c.id === 'cp')?.exchange || 1;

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
  onAbilityRemove: (ability, character, systemConfig) => {
    let updatedCharacter = { ...character };

    // Vagabond Specific: Revert "Knack" Skill Proficiency
    if (ability.name === 'Knack' && ability.selections?.skill) {
      const skillId = ability.selections.skill;
      const skillConfig = systemConfig.skills.skillList.find((s) => s.id === skillId);
      // Default to false if not found, or use config default
      const defaultProficiency = skillConfig?.isProficient || false;

      // Revert to default
      if (updatedCharacter.skills && updatedCharacter.skills[skillId]) {
        updatedCharacter.skills = {
          ...updatedCharacter.skills,
          [skillId]: {
            ...updatedCharacter.skills[skillId],
            proficient: defaultProficiency,
          },
        };
      }
    }

    // Remove the ability from the list
    updatedCharacter.abilities = (updatedCharacter.abilities || []).filter(
      (a) => a.id !== ability.id
    );

    return updatedCharacter;
  },
  initializeSelection: (refAbility) => {
    if (!refAbility.selection) return {};

    const { type, storeAs, options, storeAsMulti } = refAbility.selection;

    if (type === 'reference') {
      return { [storeAs]: null };
    }

    if (type === 'multi' && options) {
      const selections = {};
      options.forEach((opt) => {
        selections[opt.id] = null;
      });
      return { [storeAs]: selections };
    }

    if (type === 'multi' && storeAsMulti) {
      return { [storeAsMulti]: [] };
    }

    // Default for static/simple selections
    if (type === 'static' && storeAs) {
      return { [storeAs]: null };
    }

    return {};
  },
  isTabVisible: (tabId, character, systemConfig, calculations) => {
    const tabConfig = systemConfig.tabs.find((t) => t.id === tabId);
    if (!tabConfig) return false;

    // 1. Check for simple boolean
    if (typeof tabConfig.isVisible === 'boolean') {
      return tabConfig.isVisible;
    }

    // 2. Check for calculation string
    if (typeof tabConfig.isVisible === 'string') {
      switch (tabConfig.isVisible) {
        case 'calculateSpellsTab': {
          const spellsKnown = calculations.calculateTabExtra(
            'spellsKnown',
            character,
            systemConfig
          );
          // Use saved setting first, otherwise "auto"
          return character.settings?.showSpells ?? spellsKnown > 0;
        }
        case 'calculateAlchemyTab': {
          // Show if class is Alchemist
          return character.header.class === 'Alchemist';
        }
        case 'calculateCompanionTab': {
          const hasPerk = (character.abilities || []).some((ab) => ab.name === 'Animal Companion');
          return character.settings?.showCompanion ?? hasPerk;
        }
        default:
          return false;
      }
    }
    return false;
  },
  calculateSkillRank: (attributeValue, isProficient) => {
    if (isNaN(attributeValue)) return '-';
    const multiplier = isProficient ? 2 : 1;
    return 20 - attributeValue * multiplier;
  },
  calculateSave: (saveId, character) => {
    const scores = character.attributes;
    // Use the ID you defined for your saves in the config
    switch (saveId) {
      case 'ref': // Or whatever ID you used for Reflex
        return 20 - ((scores.dex || 0) + (scores.awr || 0));
      case 'end': // For Endure
        return 20 - (scores.mit || 0) * 2;
      case 'wil': // For Will
        return 20 - ((scores.rsn || 0) + (scores.prs || 0));
      default:
        return;
    }
  },
  calculateMaxResource: (resourceId, character, systemConfig) => {
    const { attributes: scores, header } = character;
    const abilities = character.abilities || [];

    // We can add specific formulas for different resources
    if (resourceId === 'hp') {
      const mightScore = scores.mit || 0;
      const level = parseInt(header.level, 10) || 1;

      const baseMaxHp = mightScore * level;
      const toughPerkCount = abilities.filter((ability) => ability.name === 'Tough').length;

      // Add (level * count) to the max HP
      const toughBonus = toughPerkCount * level;

      return baseMaxHp + toughBonus;
    }
    if (resourceId === 'luck') {
      return scores.luck || 0;
    }
    if (resourceId === 'mp') {
      const characterClass = header.class;
      const level = parseInt(header.level, 10) || 1;

      // Find the class object from the reference data
      const classData = systemConfig.referenceData.class?.items.find(
        (c) => c.name === characterClass
      );

      // Get the base manaLvl for that class, defaulting to 0 if not found
      const baseManaPerLevel = classData?.manaLvl || 0;

      // Count how many "Secret of Mana" perks the character has
      const secretOfManaPerkCount = (abilities || []).filter(
        (ability) => ability.name === 'Secret of Mana'
      ).length;

      // Add the perk count to the base mana per level
      const totalManaPerLevel = baseManaPerLevel + secretOfManaPerkCount;

      // Calculate final mana
      return Math.max(1, totalManaPerLevel * level);
    }
    if (resourceId === 'b_hp') {
      // Return the HP from the stat block, or null if no companion
      return character.companion?.HP ?? null;
    }
    return null;
  },
  calculateSecondaryStat: (statId, character) => {
    const abilities = character.abilities || [];
    const items = character.items || [];
    const relics = character.relics || [];

    if (statId === 'armor') {
      // --- "Scale" Perk Logic ---
      const equippedArmor = character.armor?.[0];
      const baseArmor = parseInt(equippedArmor?.traits?.rating?.value, 10) || 0;

      // Check for "Scale" perk
      const scaleBonus = abilities.some((ab) => ab.name === 'Scale') ? 1 : 0;

      return baseArmor + scaleBonus;
    }
    if (statId === 'spd') {
      // --- "Nimble" Perk Logic ---
      const dex = character.attributes.dex || 0;
      let baseSpeed = 30; // Default
      if (dex <= 3) {
        baseSpeed = 25;
      } else if (dex > 5) {
        baseSpeed = 35;
      }

      // Check for "Nimble" perk
      const nimbleBonus = abilities.some((ab) => ab.name === 'Nimble') ? 5 : 0;

      return baseSpeed + nimbleBonus;
    }
    if (statId === 'maxBulk') {
      // --- Standard encumbrance ---
      const might = character.attributes.mit || 0;
      const baseBulk = 8 + might;

      // Check for increases
      const hulkingBonus = abilities.some((ab) => ab.name === 'Hulking') ? 2 : 0;
      const packMuleBonus = abilities.filter((ab) => ab.name === 'Pack Mule').length * 2;
      const backpackBonus = items.some((item) => item.name === 'Backpack') ? 2 : 0;
      const bagOfHoldingBonus = relics.some((r) => r.name === 'Bag of Holding') ? 5 : 0;
      return baseBulk + hulkingBonus + packMuleBonus + backpackBonus+ bagOfHoldingBonus;
    }
    return null;
  },
  calculateCharacterAbilities: (character, systemConfig) => {
    const { header, abilities: currentAbilities } = character;
    const { level, ancestry: ancestryName, class: className } = header;
    const { referenceData } = systemConfig;

    const allPerks = referenceData.perks?.items || [];

    // 1. Get manually added abilities
    const manualAbilities = (currentAbilities || []).filter(
      (ability) => ability.source === 'manual' || !ability.source
    );
    const manualAbilityNames = new Set(manualAbilities.map((a) => a.name));

    const createId = (prefix, name) => `${prefix}_${name.replace(/\s+/g, '_')}`;

    // 2. Get Ancestry abilities
    const ancestryData = referenceData.ancestry?.items.find((a) => a.name === ancestryName);
    const ancestryAbilities = (ancestryData?.abilities || []).map((refAbility) => {
      const id = createId('ancestry', refAbility.name);
      const existingAbility = (currentAbilities || []).find((a) => a.id === id);

      // CALL THE SHARED FUNCTION
      const defaultSelection = calculations.initializeSelection(refAbility);

      return {
        ...refAbility,
        ...defaultSelection,
        ...existingAbility,
        id: id,
        source: 'ancestry',
      };
    });

    // 3. Get Class abilities AND granted perks
    const classData = referenceData.class?.items.find((c) => c.name === className);
    const classAbilities = [];
    const grantedPerks = [];

    if (classData?.abilities) {
      (classData.abilities || [])
        .filter((ability) => ability.level <= (level || 1))
        .forEach((refAbility) => {
          const abilityId = createId(`class_${classData.name}`, refAbility.name);
          const existingAbility = (currentAbilities || []).find((a) => a.id === abilityId);
          
          // CALL THE SHARED FUNCTION
          const defaultSelection = calculations.initializeSelection(refAbility);

          classAbilities.push({
            ...refAbility,
            ...defaultSelection,
            ...existingAbility,
            id: abilityId,
            source: 'class',
          });

          if (refAbility.grantsPerk && !manualAbilityNames.has(refAbility.grantsPerk)) {
            const perkName = refAbility.grantsPerk;
            const perkData = allPerks.find((p) => p.name === perkName);

            if (perkData) {
              const perkId = createId('perk', perkName);
              const existingPerk = (currentAbilities || []).find((a) => a.id === perkId);
              
              // CALL THE SHARED FUNCTION
              const defaultPerkSelection = calculations.initializeSelection(perkData);

              grantedPerks.push({
                ...perkData,
                ...defaultPerkSelection,
                ...existingPerk,
                id: perkId,
                source: 'class',
                level: refAbility.level,
              });
            }
          }
        });
    }

    return [...manualAbilities, ...ancestryAbilities, ...classAbilities, ...grantedPerks];
  },
  checkPerkRequirements: (perk, character, systemConfig) => {
    const { req } = perk;
    if (!req) return true; // No requirements

    // Bard Exception: "Well-Versed" ability
    if (character.header.class === 'Bard') {
      return true;
    }

    // --- Stat Check ---
    if (req.stat) {
      // Regex to capture: Name (text), Operator (< or +), Value (digits)
      // Examples: "DEX 4+", "Chosen Stat <7", "Maximum Mana 7+"
      const statMatch = req.stat.match(/([a-zA-Z\s]+)\s*([<+])?\s*(\d+)/);

      if (statMatch) {
        const namePart = statMatch[1].trim(); // e.g. "DEX", "Maximum Mana"
        const operator = statMatch[2]; // e.g. "+", "<", or undefined
        const reqValue = parseInt(statMatch[3], 10);

        if (namePart === 'Chosen Stat') {
          // Special case for "Advancement" perk
          if (operator === '<') {
            // Pass if ANY attribute is below the limit
            if (!Object.values(character.attributes).some((score) => score < reqValue))
              return false;
          }
        } else if (namePart === 'Maximum Mana') {
          // Special case for "Metamagic"
          const maxMana = character.resources.mp?.max || 0;
          if (operator === '+') {
            if (maxMana < reqValue) return false;
          } else if (operator === '<') {
            if (maxMana >= reqValue) return false;
          } else {
            if (maxMana < reqValue) return false; // Default to "at least"
          }
        } else {
          // Standard Attribute Check
          let searchName = namePart;
          // Handle Aliases
          if (searchName === 'LUK') searchName = 'LUCK';

          const attribute = systemConfig.attributes.find(
            (attr) => attr.shortName === searchName || attr.name === searchName
          );

          if (!attribute) {
            console.warn(`Stat requirement '${namePart}' not found in config.`);
            return false;
          }

          const charScore = character.attributes[attribute.id] || 0;

          if (operator === '+') {
            // "DEX 4+"
            if (charScore < reqValue) return false;
          } else if (operator === '<') {
            // "<7"
            if (charScore >= reqValue) return false;
          } else {
            // "AWR 7" (Implicit "at least")
            if (charScore < reqValue) return false;
          }
        }
      }
    }

    // --- Trained Check ---
    if (req.trained) {
      const skillMap = systemConfig.skills.skillList.reduce((acc, skill) => {
        acc[skill.name.toLowerCase()] = skill.id;
        return acc;
      }, {});

      const isSkillProficient = (skillName) => {
        const id = skillMap[skillName.trim().toLowerCase()];
        return id && character.skills[id]?.proficient;
      };

      const reqString = req.trained;

      // Case 1: Complex "Skill A & either Skill B or Skill C" (e.g., Re-Animator)
      if (reqString.includes('& either')) {
        // Split into ["Skill A", "Skill B or Skill C"]
        const [requiredPart, optionsPart] = reqString.split('& either');

        // Check the mandatory left side
        if (!isSkillProficient(requiredPart)) return false;

        // Check the optional right side (OR logic)
        const options = optionsPart.split(' or ');
        if (!options.some(isSkillProficient)) return false;
      }

      // Case 2: Comma-separated list implying OR (e.g., "Arcana, Influence, or Mysticism")
      else if (reqString.includes(',')) {
        // Split by comma OR ' or '
        const skills = reqString
          .split(/,| or /)
          .map((s) => s.trim())
          .filter(Boolean);
        // If NONE are proficient, fail
        if (!skills.some(isSkillProficient)) return false;
      }

      // Case 3: Standard AND (e.g., "Brawl & Finesse")
      else if (reqString.includes('&')) {
        const skills = reqString.split('&');
        // If NOT ALL are proficient, fail
        if (!skills.every(isSkillProficient)) return false;
      }

      // Case 4: Standard OR (e.g., "Arcana or Mysticism")
      else if (reqString.includes(' or ')) {
        const skills = reqString.split(' or ');
        // If NONE are proficient, fail
        if (!skills.some(isSkillProficient)) return false;
      }

      // Case 5: Single Skill (e.g., "Survival")
      else {
        if (!isSkillProficient(reqString)) return false;
      }
    }

    // --- Spell Check ---
    if (req.spell) {
      if (req.spell === 'Any') {
        if (!character.spells || character.spells.length === 0) return false;
      } else {
        if (!character.spells || !character.spells.some((s) => s.name === req.spell)) return false;
      }
    }

    return true;
  },
  formatPerkRequirements: (perk) => {
    const { req } = perk;
    // Return empty string if no reqs
    if (!req || (!req.stat && !req.trained && !req.spell)) return '';

    let parts = [];
    if (req.stat) parts.push(req.stat);
    if (req.trained) parts.push(`Trained: ${req.trained}`);
    if (req.spell) parts.push(`Spell: ${req.spell}`);

    return `Req: ${parts.join(', ')}`;
  },
  calculateTabExtra: (extraId, character, systemConfig) => {
    const { header, attributes, skills, abilities } = character;
    const level = parseInt(header.level, 10) || 1;
    const classData = systemConfig.referenceData.class?.items.find((c) => c.name === header.class);

    switch (extraId) {
      case 'spellsKnown': {
        let classSpells = 0;
        if (classData && classData.manaLvl) {
          const manaLvl = classData.manaLvl;
          if (manaLvl === 4) classSpells = 4 + Math.floor((level - 1) / 2);
          if (manaLvl === 2) classSpells = 2 + Math.floor((level - 1) / 3);
        }
        const perkSpells = (abilities || []).filter(
          (ability) => ability.name === 'Magical Secret'
        ).length;

        return classSpells + perkSpells;
      }

      case 'castingSkill': {
        if (!classData || !classData.skills) return 'N/A';
        const skillName = classData.skills.split(',')[0].trim();
        const skillConfig = systemConfig.skills.skillList.find((s) => s.name === skillName);
        if (!skillConfig) return `${skillName} (-)`;

        const attrVal = attributes[skillConfig.attribute] || 0;
        const isProf = skills[skillConfig.id]?.proficient || false;
        const rank = calculations.calculateSkillRank(attrVal, isProf);
        return `${skillName} (${rank})`;
      }

      case 'maxManaPerCast': {
        if (!classData || !classData.keyStat) return 0;

        const keyStatName = classData.keyStat.split(' or ')[0];
        let attribute = systemConfig.attributes.find(
          (a) => a.name === keyStatName || a.shortName === keyStatName
        );

        let attrValue = 0;
        if (attribute) {
          attrValue = attributes[attribute.id] || 0;
        } else {
          const skillName = classData.skills?.split(',')[0].trim();
          const skillConfig = systemConfig.skills.skillList.find((s) => s.name === skillName);
          if (!skillConfig) return 0;
          attrValue = attributes[skillConfig.attribute] || 0;
        }
        // Base calculation
        const baseMaxMana = attrValue + Math.ceil(level / 2);

        // Count how many abilities are named "Metamagic"
        // (The "Metamagic Perk" is added with the name "Metamagic")
        const metamagicPerkCount = (abilities || []).filter(
          (ability) => ability.name === 'Metamagic'
        ).length;

        // Add the count to the base value
        return baseMaxMana + metamagicPerkCount;
      }
      case 'classSkills': {
        if (!classData || !classData.skills) return 'No class selected';

        let displayText = '';

        // Append Weapon skills to the display text if they exist
        if (classData.weapons && classData.weapons !== '-') {
          displayText = `${classData.weapons} & `;
        }
        displayText += classData.skills;

        return displayText;
      }
      case 'formulaeKnown': {
        if (character.header.class === 'Alchemist') {
          // 4 at level 1, +1 at levels 3, 5, 7, 9...
          return 4 + Math.floor((level - 1) / 2);
        }
        return 0;
      }
      case 'attackSkill': {
        if (character.header.class === 'Alchemist') {
          // Parses "Craft" from "Use (Craft & Attack)"
          const match = classData.action?.match(/\((.*?)\s*&/);
          if (match) return match[1];
          return 'Craft'; // Fallback
        }
        return 'N/A';
      }
      default:
        return null;
    }
  },
  getMandatedSkillIds: (className, systemConfig) => {
    const {
      referenceData,
      skills: { skillList },
    } = systemConfig;

    const classData = referenceData.class.items.find((c) => c.name === className);
    if (!classData) return [];

    // Create a map of skill names (lowercase) to their IDs for reliable lookup
    const skillNameMap = skillList.reduce((acc, skill) => {
      acc[skill.name.toLowerCase()] = skill.id;
      return acc;
    }, {});

    const mandatedIds = new Set();

    // 1. Process Standard Class Skills
    if (classData.skills) {
      // Take the first part before any comma (e.g., "Brawl and 4 others" -> "Brawl and 4 others")
      const skillString = classData.skills.split(',')[0];

      // If it contains " or ", it's a choice, so we don't mandate it here (handled by user choice)
      if (!skillString.includes(' or ')) {
        const skillNames = skillString.split(' and ');

        for (const name of skillNames) {
          const trimmedName = name.trim().toLowerCase();
          const id = skillNameMap[trimmedName];
          if (id) {
            mandatedIds.add(id);
          }
        }
      }
    }

    // 2. Process Weapon Skills (New Logic)
    if (classData.weapons && classData.weapons !== '-') {
      // Split by comma to handle multiple weapons (e.g., "Melee, Ranged")
      const weaponNames = classData.weapons.split(',');

      for (const name of weaponNames) {
        const trimmedName = name.trim().toLowerCase();
        const id = skillNameMap[trimmedName];
        if (id) {
          mandatedIds.add(id);
        }
      }
    }

    return Array.from(mandatedIds);
  },
  getMandatedSpells: (className) => {
    switch (className) {
      case 'Druid':
        return ['Polymorph'];
      case 'Luminary':
        return ['Life', 'Light'];
      case 'Magus':
        return ['Ward'];
      case 'Revelator':
        return ['Exalt'];
      default:
        return [];
    }
  },
  getFilteredResources: (character, systemConfig, calculations) => {
    const { primaryResources } = systemConfig.resources;

    // Calculate spellsKnown to determine visibility
    const spellsKnown = calculations.calculateTabExtra('spellsKnown', character, systemConfig);
    const showSpells = character.settings?.showSpells ?? spellsKnown > 0;

    return primaryResources.filter((res) => {
      // This is the logic that was in Resources.jsx
      if (res.id === 'mp') {
        return showSpells; // Only show 'mp' if showSpells is true
      }
      if (res.id === 'b_hp') {
        return !!character.companion?.name;
      }
      return true; // Show all other resources
    });
  },
  calculateSaveModifiers: (saveId, character) => {
    const modifiers = [];
    const { armor, weapons, abilities } = character;

    // Rule 1: Reflex Save Modifiers
    if (saveId === 'ref') {
      const hasNimble = (abilities || []).some((ab) => ab.name === 'Nimble');
      
      // Heavy Armor Check
      const equippedArmor = armor?.[0];
      const isHeavyArmor = equippedArmor?.traits.might?.value == 5; // Vagabond heavy armor might req is 5

      if (isHeavyArmor && !hasNimble) {
        modifiers.push({ 
            label: 'Hindered', 
            type: 'debuff' 
        });
      }
      
      // Example of a conditional Buff (Just for demonstration)
      // if (character.hasHaste) modifiers.push({ label: 'Favored', type: 'buff' });
    }

    // Rule 2: Endure Save Modifiers
    if (saveId === 'end') {
      const hasShield = (weapons || []).some((w) => w.traits.properties?.value.includes('Shield'));
      
      if (!hasShield) {
        modifiers.push({ 
            label: 'Hindered vs. Ranged', 
            type: 'debuff' 
        });
      }
    }
    
    // Example: Generic logic for all saves (e.g., a spell effect)
    // if (character.isBlessed) modifiers.push({ label: '+1 Blessed', type: 'buff' });

    return modifiers;
  },
  getAvailableStartingPacks: (character, systemConfig) => {
    const classData = systemConfig.referenceData.class.items.find(
      (c) => c.name === character.header.class
    );
    if (!classData || !classData.startingPack) return [];

    const packNames = classData.startingPack.split(' or ');
    return (systemConfig.referenceData.startingPacks?.rows || []).filter((pack) =>
      packNames.includes(pack.Pack)
    );
  },
  getItemsFromStartingPack: (pack, systemConfig) => {
    const allItemsMap = _buildAllItemsMap(systemConfig);

    let finalInventoryItems = [];
    let finalWeapons = [];
    let finalArmor = [];

    // 1. Default items (from the notes)
    const defaultItems = [
      'Backpack',
      'Bedroll',
      'Torch',
      'Torch',
      'Waterskin',
      'Rations (1 day)',
      'Rations (1 day)',
      'Rations (1 day)',
      'Rations (1 day)',
      'Rations (1 day)',
    ];

    // 2. Pack-specific items
    const packItems = (pack.Contents || '').split(', ').flatMap((itemName) => {
      const match = itemName.match(/(.+) \((\d+)\)/);
      if (match) return Array(parseInt(match[2], 10)).fill(match[1]);
      return itemName;
    });

    // 3. Process all items and stack them
    const allItemNames = [...defaultItems, ...packItems];
    const itemMap = new Map();
    allItemNames.forEach((name) => {
      const lowerName = name.toLowerCase().trim();
      if (itemMap.has(lowerName)) {
        itemMap.get(lowerName).qty++;
      } else {
        itemMap.set(lowerName, { name, qty: 1 });
      }
    });

    // 4. Create the final item/weapon/armor objects
    Array.from(itemMap.values()).forEach((item, index) => {
      const lowerName = item.name.toLowerCase().trim();
      const equipmentId = Date.now() + index;
      const itemData = allItemsMap.get(lowerName);

      const itemBulk = itemData?.slots ?? 1;

      if (itemData?.type === 'weapon') {
        const weaponData = itemData.data;
        finalWeapons.push({
          id: equipmentId,
          name: weaponData.Weapon,
          description: '',
          traits: {
            damage: { value: weaponData.Damage || '' },
            range: { value: weaponData.Range || '' },
            grip: { value: weaponData.Grip || '' },
            value: { value: weaponData.Value || '' },
            slots: { value: weaponData.Slots || 0 },
            properties: { value: weaponData.Properties || '' },
          },
        });
        finalInventoryItems.push({
          id: Date.now() + 1000 + index,
          name: weaponData.Weapon,
          bulk: itemBulk,
          value: weaponData.Value || '',
          linkedEquipmentId: equipmentId,
          qty: item.qty,
        });
      } else if (itemData?.type === 'armor') {
        const armorData = itemData.data;
        finalArmor.push({
          id: equipmentId,
          name: armorData.Type,
          description: '',
          traits: {
            rating: { value: armorData.Rating || 0 },
            value: { value: armorData.Value || '' },
            slots: { value: armorData.Slots || 0 },
            might: { value: armorData['Might Req.'] || 0 },
          },
        });
        finalInventoryItems.push({
          id: Date.now() + 1000 + index,
          name: armorData.Type,
          bulk: itemBulk,
          value: armorData.Value || '',
          linkedEquipmentId: equipmentId,
          qty: item.qty,
        });
      } else {
        // Regular item
        finalInventoryItems.push({
          id: Date.now() + 1000 + index,
          name: itemData?.name || item.name,
          bulk: itemBulk,
          value: itemData?.cost || '',
          linkedEquipmentId: null,
          qty: item.qty,
        });
      }
    });

    // 5. Parse wealth
    const gMatch = (pack['Wealth Left'] || '').match(/(\d+)g/);
    const sMatch = (pack['Wealth Left'] || '').match(/(\d+)s/);
    const newWealth = {
      gp: gMatch ? parseInt(gMatch[1], 10) : 0,
      sp: sMatch ? parseInt(sMatch[1], 10) : 0,
      cp: 0,
    };

    // 6. Return the complete payload
    return {
      items: finalInventoryItems,
      weapons: finalWeapons,
      armor: finalArmor,
      wealth: newWealth,
    };
  },
  getFilterableAlchemicalItems: (character, systemConfig) => {
    const { alchemicalItems } = systemConfig.referenceData;
    if (!alchemicalItems) return [];

    const level = parseInt(character.header.level, 10) || 1;
    let maxValue = Infinity;
    if (character.header.class === 'Alchemist') {
      maxValue = level * 5000;
    }

    const allItems = (alchemicalItems.items || []).flatMap((table) =>
      (table.rows || []).map((row) => ({
        ...row,
        // These are the raw properties for filtering
        name: row.Item,
        value: row.Value,
        effect: row.Effect,
        type: table.label, // Add the category (e.g., "Acids")
      }))
    );

    return allItems.filter((item) => {
      const itemValue = _parseCurrencyToCopper(item.value, systemConfig.inventory.currencies);
      return itemValue <= maxValue;
    });
  },
  getAllPurchasableItems: (systemConfig) => {
    const { itemsList, alchemicalItems } = systemConfig.referenceData;
    const allItemsMap = new Map();

    // 1. Get items from itemsList
    (itemsList?.items || []).forEach((table) => {
      const typeLabel = table.label;
      (table.rows || []).forEach((row) => {
        const lowerName = row.Item.toLowerCase();
        if (!allItemsMap.has(lowerName)) {
          // Only add if it doesn't exist
          allItemsMap.set(lowerName, {
            id: `item_${lowerName.replace(/\s/g, '_')}`,
            name: row.Item,
            value: row.Cost,
            slots: _parseSlots(row.Slots),
            desc: `Type: ${table.label}`,
            type: typeLabel,
          });
        }
      });
    });

    // 2. Get items from alchemicalItems
    (alchemicalItems?.items || []).forEach((table) => {
      const typeLabel = table.label;
      (table.rows || []).forEach((row) => {
        const lowerName = row.Item.toLowerCase();
        // Alchemical items can overwrite generic items (e.g., 'Acid, Basic' vs 'Acid')
        allItemsMap.set(lowerName, {
          id: `alc_${lowerName.replace(/\s/g, '_')}`,
          name: row.Item,
          value: row.Value,
          slots: 1, // Alchemical items are always 1 slot
          desc: row.Effect,
          type: typeLabel,
        });
      });
    });

    // Return a sorted array from the Map's values
    return Array.from(allItemsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  },
  simplifyWealth: (wealth, currencies) => {
    // 1. Get currency map {cp: 1, sp: 100, gp: 10000}
    const currencyMap = currencies.reduce((acc, cur) => {
      acc[cur.id] = cur.exchange;
      return acc;
    }, {});

    // 2. Calculate total base value
    let totalBaseValue = 0;
    for (const currencyId in wealth) {
      const amount = parseInt(wealth[currencyId], 10) || 0;
      const rate = currencyMap[currencyId] || 0;
      totalBaseValue += amount * rate;
    }

    // 3. Convert back to simplified coins
    const newWealth = {};
    let remainingValue = totalBaseValue;
    const sortedCurrencies = [...currencies].sort((a, b) => b.exchange - a.exchange);

    for (const currency of sortedCurrencies) {
      const rate = currency.exchange;
      const amount = Math.floor(remainingValue / rate);
      newWealth[currency.id] = amount;
      remainingValue = remainingValue % rate;
    }

    return newWealth;
  },
  adjustCharacterWealth: (character, adjustments, operation, systemConfig) => {
    const { wealth } = character;
    const { currencies } = systemConfig.inventory;

    // 1. Get currency exchange map
    const currencyMap = currencies.reduce((acc, cur) => {
      acc[cur.id] = cur.exchange;
      return acc;
    }, {});

    // 2. Calculate character's total base wealth
    let totalBaseWealth = 0;
    for (const currencyId in wealth) {
      const amount = parseInt(wealth[currencyId], 10) || 0;
      totalBaseWealth += amount * (currencyMap[currencyId] || 0);
    }

    // 3. Calculate the adjustment value
    let totalAdjustmentValue = 0;
    for (const currencyId in adjustments) {
      const amount = parseInt(adjustments[currencyId], 10) || 0;
      totalAdjustmentValue += amount * (currencyMap[currencyId] || 0);
    }

    // 4. Apply operation
    let newTotalBaseWealth = 0;
    if (operation === 'earn') {
      newTotalBaseWealth = totalBaseWealth + totalAdjustmentValue;
    } else {
      // 'lose'
      newTotalBaseWealth = totalBaseWealth - totalAdjustmentValue;
      if (newTotalBaseWealth < 0) {
        return null; // Not enough wealth
      }
    }

    // 5. Simplify the new total and return it
    // We can re-use the simplify logic by passing it a temporary wealth object
    // representing the new total in the base currency.
    const baseCurrency = currencies.find((c) => c.isBase) || { id: 'cp' };
    const tempWealth = { [baseCurrency.id]: newTotalBaseWealth };

    return calculations.simplifyWealth(tempWealth, currencies);
  },
  performRest: (restId, character, systemConfig) => {
    const { resources, attributes, secondaryStats, abilities } = character;
    let newResources = { ...resources };
    let newSecondaryStats = { ...secondaryStats };

    if (restId === 'srest') {
      // Breather
      const mightScore = attributes.mit || 0;
      const maxHp =
        calculations.calculateMaxResource('hp', character, systemConfig) || resources.hp.max;
      newResources.hp.current = Math.min(maxHp, (resources.hp.current || 0) + mightScore);
    }

    if (restId === 'lrest') {
      // Check *before* restoring HP
      const currentHp = character.resources.hp?.current || 0;
      // Use calculateMaxResource to get the true max HP
      const maxHp =
        calculations.calculateMaxResource('hp', character, systemConfig) ||
        character.resources.hp?.max ||
        0;
      const currentFatigue = character.secondaryStats?.fatigue || 0;

      // If HP is already at max, reduce fatigue
      if (currentHp >= maxHp) {
        newSecondaryStats.fatigue = Math.max(0, currentFatigue - 1);
      }
      // For each resource, restore current to its max value
      for (const resId in newResources) {
        if (resId === 'study') {
          newResources[resId].current = 0;
        } else {
          // This is the original logic for all other resources
          const maxVal =
            calculations.calculateMaxResource(resId, character, systemConfig) ??
            newResources[resId].max;
          if (maxVal !== undefined) {
            newResources[resId].current = maxVal;
          }
        }
      }
      // --- "Tricksy" Perk Logic ---
      const hasTricksy = (abilities || []).some((ab) => ab.name === 'Tricksy');
      if (hasTricksy && newResources.luck) {
        // Set current luck to 1 above its max
        newResources.luck.current = newResources.luck.max + 1;
      }
    }

    // Return the updated character object
    return { ...character, resources: newResources, secondaryStats: newSecondaryStats };
  },
  randomizeNewCharacter: (systemConfig) => {
    const { referenceData, attributes: attributeConfig } = systemConfig;
    const { characterCreation } = referenceData;

    // 1. Roll Ancestry
    const ancestryTable = characterCreation.items.find((item) => item.label.includes('Ancestry'));
    const ancestryRoll = _rollD12();
    const rolledAncestryRow = _findInRollTable(ancestryTable, ancestryRoll);
    const rolledAncestryName = rolledAncestryRow.Ancestry;
    const ancestryData = referenceData.ancestry.items.find((a) => a.name === rolledAncestryName);

    // 2. Roll Class
    const classTable = characterCreation.items.find((item) => item.label.includes('Class'));
    const classRoll = _rollD66();
    const rolledClassRow = _findInRollTable(classTable, classRoll);
    const className = rolledClassRow.Class;

    // 3. Roll Stats & Assign
    const statsTable = characterCreation.items.find((item) => item.label.includes('Stats'));
    const statsRoll = _rollD12();
    const rolledStatsRow = _findInRollTable(statsTable, statsRoll);

    // Parse stats string "7, 6, 4, 2, 2, 2" -> [7, 6, 4, 2, 2, 2]
    const statPool = rolledStatsRow.Stats.split(', ')
      .map(Number)
      .sort((a, b) => b - a); // Sort descending

    // Get class key stats
    const classData = referenceData.class.items.find((c) => c.name === className);
    const keyStatNames = classData.keyStat.split(' or ').map((s) => s.trim()); // ["Reason"] or ["Might", "Awareness"]

    // Create a map of attr names/shortnames to their ID (e.g., "Reason" -> "rsn", "MIT" -> "mit")
    const attrMap = attributeConfig.reduce((acc, attr) => {
      acc[attr.name] = attr.id;
      acc[attr.shortName] = attr.id;
      return acc;
    }, {});

    const finalAttributes = {};
    const keyStatIds = keyStatNames.map((name) => attrMap[name]).filter(Boolean);
    const remainingAttrIds = attributeConfig
      .map((attr) => attr.id)
      .filter((id) => !keyStatIds.includes(id));

    // Assign highest stats to key stats
    for (const id of keyStatIds) {
      finalAttributes[id] = statPool.shift(); // Take the highest available
    }

    // Assign remaining stats in order
    for (const id of remainingAttrIds) {
      finalAttributes[id] = statPool.shift();
    }

    return {
      ancestry: ancestryData.name,
      size: ancestryData?.size || '',
      beingType: ancestryData?.beingType || '',
      className: rolledClassRow.Class,
      attributes: finalAttributes,
      rollResults: {
        ancestryRoll: ancestryRoll,
        ancestryResult: rolledAncestryRow.Ancestry,
        classRoll: classRoll,
        classResult: rolledClassRow.Class,
        statsRoll: statsRoll,
        statsResult: rolledStatsRow.Stats,
      },
    };
  },
  buyItem: (character, itemToBuy, systemConfig) => {
    const { wealth } = character;
    const { currencies } = systemConfig.inventory;

    // 1. Get currency exchange map {cp: 1, sp: 100, gp: 10000}
    const currencyMap = currencies.reduce((acc, cur) => {
      acc[cur.id] = cur.exchange;
      return acc;
    }, {});

    // 2. Calculate character's total wealth in base currency (copper)
    let totalBaseWealth = 0;
    for (const currencyId in wealth) {
      const amount = parseInt(wealth[currencyId], 10) || 0;
      const rate = currencyMap[currencyId] || 0;
      totalBaseWealth += amount * rate;
    }

    // 3. Get item's cost in base currency (copper)
    const itemCost = _parseCurrencyToCopper(itemToBuy.value, currencies);

    // 4. Check if they can afford it
    if (totalBaseWealth < itemCost) {
      return null; // Cannot afford
    }

    // 5. Subtract cost and simplify remaining wealth
    let remainingValue = totalBaseWealth - itemCost;
    const newWealth = {};
    const sortedCurrencies = [...currencies].sort((a, b) => b.exchange - a.exchange);

    for (const currency of sortedCurrencies) {
      const rate = currency.exchange;
      const amount = Math.floor(remainingValue / rate);
      newWealth[currency.id] = amount;
      remainingValue = remainingValue % rate;
    }

    return newWealth; // Return the new simplified wealth object
  },
  generateRelic: (targetValueString, systemConfig) => {
        const { relicAffixes, itemsList, weapons, armor } = systemConfig.referenceData;
        
        // 1. Parse Target Value to Number (Assume Silver if ambiguous, as per _parseCurrencyToCopper logic or similar)
        // Since we don't have _parseCurrencyToCopper exposed here directly, let's make a mini-parser for "g"
        const parseGold = (valStr) => {
            if (typeof valStr !== 'string') return 0;
            const match = valStr.match(/(\d+)g/);
            return match ? parseInt(match[1], 10) : parseInt(valStr, 10) || 0;
        };

        const targetValue = parseGold(targetValueString);
        if (targetValue <= 0) return null;

        const items = relicAffixes.items;
        
        // 2. Calculate Weights (Log-Normal Distribution)
        // Spread (Sigma): 0.6 provides a good balance. 
        // 0.4 is very strict (only items very close to target).
        // 1.0 is very loose (lots of variance).
        const SPREAD = 0.5; 
        
        let weightedPool = [];
        let totalWeight = 0;

        items.forEach(item => {
            const itemValue = parseGold(item.value);
            if (itemValue <= 0) return;

            // Calculate Log-Normal Weight
            // Formula: exp( - (ln(v) - ln(t))^2 / (2 * spread^2) )
            const weight = Math.exp(
                -Math.pow(Math.log(itemValue) - Math.log(targetValue), 2) / 
                (2 * Math.pow(SPREAD, 2))
            );

            weightedPool.push({ item, weight });
            totalWeight += weight;
        });

        // 3. Selection Function
        const selectItem = () => {
            let r = Math.random() * totalWeight;
            for (const entry of weightedPool) {
                if (r < entry.weight) return entry.item;
                r -= entry.weight;
            }
            return weightedPool[weightedPool.length - 1].item;
        };

        // 4. Roll for Result
        // 5% chance (Extreme Luck) to get two affixes
        const isDouble = Math.random() < 0.01; 
        
        const result1 = selectItem();
        let result2 = null;
        
        if (isDouble) {
            // Ensure we don't pick the exact same item twice (unless it's the only one)
            let attempts = 0;
            do {
                result2 = selectItem();
                attempts++;
            } while (result2.name === result1.name && attempts < 10);
        }

        return {
            affixes: result2 ? [result1, result2] : [result1],
            isDouble
        };
    }
};

// We now export a single 'system pack' object containing both parts
export const customSystemPack = {
  config,
  calculations,
};
