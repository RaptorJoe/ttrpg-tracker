export const dnd5eConfig = {
    attributes: [
        { id: 'str', name: 'Strength', shortName: 'STR', min: 1, max: 30 },
        { id: 'dex', name: 'Dexterity', shortName: 'DEX', min: 1, max: 30 },
        { id: 'con', name: 'Constitution', shortName: 'CON', min: 1, max: 30 },
        { id: 'int', name: 'Intelligence', shortName: 'INT', min: 1, max: 30 },
        { id: 'wis', name: 'Wisdom', shortName: 'WIS', min: 1, max: 30 },
        { id: 'cha', name: 'Charisma', shortName: 'CHA', min: 1, max: 30 },
    ],
    skills: {
        allowProficiency: true,
        allowSkillRanks: false, // 5e doesn't use skill ranks
        skillList: [
            { id: 'acrobatics', name: 'Acrobatics', attribute: 'dex', isCombatSkill: true },
            { id: 'animal_handling', name: 'Animal Handling', attribute: 'wis', isCombatSkill: false },
            { id: 'arcana', name: 'Arcana', attribute: 'int', isCombatSkill: false },
            // ... add all other 5e skills here
        ]
    },
    // You could define other sections like resources, combat, etc. as well
};