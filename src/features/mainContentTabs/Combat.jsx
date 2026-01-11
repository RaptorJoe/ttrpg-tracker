import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { ItemCard } from '../../components/common/ItemCard';
import { SkillCard } from './SkillCard';
import { Button } from '../../components/forms/Button';
import { SelectionModal } from '../../components/common/SelectionModal';
import { ItemButton } from '../../components/common/ItemButton';

const Section = styled.section`
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const ItemContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const SkillGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(175px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(175px, 1fr));
  }

  @media (max-width: 450px) {
    gap: ${({ theme }) => theme.spacing.sm};
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  }
`;

export const Combat = ({ systemConfig, character, calculations, setCharacter }) => {
  const { skills: characterSkills, weapons, armor } = character;
  const [isWeaponModalOpen, setIsWeaponModalOpen] = useState(false);
  const [isArmorModalOpen, setIsArmorModalOpen] = useState(false);

  // --- CONFIG HELPER: Check Wealth Tracking ---
  const trackWealth = systemConfig.inventory?.trackWealth ?? true;

  // --- CONFIG HELPER: Get Dynamic Trait Lists ---
  // Filters out 'value' if wealth is not tracked
  const weaponTraitsConfig = useMemo(() => {
    return (systemConfig.combat?.weaponTraits || []).filter(
      (t) => trackWealth || (t.id !== 'value' && t.label !== 'Value')
    );
  }, [systemConfig, trackWealth]);

  const armorTraitsConfig = useMemo(() => {
    return (systemConfig.combat?.armorTraits || []).filter(
      (t) => trackWealth || (t.id !== 'value' && t.label !== 'Value')
    );
  }, [systemConfig, trackWealth]);

  // --- CONFIG HELPER: Dynamic Name Columns ---
  const weaponNameCol = systemConfig.combat?.weaponNameColumn || 'Weapon';
  const armorNameCol = systemConfig.combat?.armorNameColumn || 'Type';

  const parseCost = (valueString) => {
    if (!valueString || typeof valueString !== 'string') return 0;

    const currencies = systemConfig.inventory.currencies || [];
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

    if (!gMatch && !sMatch && !cMatch && !isNaN(parseFloat(valueString))) {
      totalCopper += parseFloat(valueString) * silverRate;
    }

    return totalCopper;
  };

  const getAttributeShortName = (attributeId) => {
    if (!attributeId) return '';
    const attribute = systemConfig.attributes.find((attr) => attr.id === attributeId);
    return attribute ? attribute.shortName : '';
  };

  const handleSkillUpdate = (skillId, field, value) => {
    setCharacter((prev) => ({
      ...prev,
      skills: { ...prev.skills, [skillId]: { ...(prev.skills[skillId] || {}), [field]: value } },
    }));
  };

  const combatSkills = systemConfig.skills.skillList.filter((skill) => skill.isCombatSkill);

  // --- GENERIC ADD FUNCTION ---
  // Maps config traits to empty values for new custom items
  const handleAddCustomItem = (type) => {
    const itemName = type === 'weapon' ? 'New Weapon' : 'New Armor';
    const newItemId = Date.now();
    const activeTraits = type === 'weapon' ? weaponTraitsConfig : armorTraitsConfig;

    // Build traits object dynamically
    const traits = {};
    activeTraits.forEach((t) => {
      traits[t.id] = { value: t.type === 'number' ? 0 : '' };
    });

    // 1. Create equipment item
    const newEquipmentItem = {
      id: newItemId,
      name: itemName,
      description: '',
      traits: traits,
    };

    // 2. Create linked inventory item
    const newInventoryItem = {
      id: Date.now() + 1,
      name: itemName,
      bulk: 0,
      value: '',
      linkedEquipmentId: newItemId,
    };

    const targetList = type === 'weapon' ? 'weapons' : 'armor';
    const setterKey = type === 'weapon' ? setIsWeaponModalOpen : setIsArmorModalOpen;

    setCharacter((prev) => ({
      ...prev,
      [targetList]: [...(prev[targetList] || []), newEquipmentItem],
      items: [...(prev.items || []), newInventoryItem],
    }));
    setterKey(false);
  };

  // --- GENERIC SELECT FUNCTION ---
  // Maps CSV columns (via sourceKey/label) to internal Traits
  const handleSelectItem = (item, type) => {
    const newItemId = Date.now();
    const activeTraits = type === 'weapon' ? weaponTraitsConfig : armorTraitsConfig;
    const nameCol = type === 'weapon' ? weaponNameCol : armorNameCol;

    // 1. Map CSV Data to Traits
    const traits = {};
    activeTraits.forEach((t) => {
      // Priority: sourceKey -> label -> id
      const key = t.sourceKey || t.label || t.id;
      traits[t.id] = { value: item[key] || '' };
    });

    // 2. Create equipment item
    const newItem = {
      id: newItemId,
      name: item[nameCol] || item.name || 'Unknown',
      description: '',
      traits: traits,
    };

    // 3. Create linked inventory item
    // Note: We try to find "Slots" and "Value" specifically for inventory
    const slotKey = activeTraits.find((t) => t.id === 'slots')?.sourceKey || 'Slots';
    const valKey = activeTraits.find((t) => t.id === 'value')?.sourceKey || 'Value';

    const newInventoryItem = {
      id: Date.now() + 1,
      name: newItem.name,
      bulk: item[slotKey] || 0,
      value: item[valKey] || '',
      linkedEquipmentId: newItemId,
    };

    const targetList = type === 'weapon' ? 'weapons' : 'armor';
    const setterKey = type === 'weapon' ? setIsWeaponModalOpen : setIsArmorModalOpen;

    setCharacter((prev) => ({
      ...prev,
      [targetList]: [...(prev[targetList] || []), newItem],
      items: [...(prev.items || []), newInventoryItem],
    }));
    setterKey(false);
  };

  const handleUpdateItem = (type, index, updatedItem) => {
    const linkedId = updatedItem.id;
    const listKey = type === 'weapon' ? 'weapons' : 'armor';

    setCharacter((prev) => {
      const newList = [...(prev[listKey] || [])];
      newList[index] = updatedItem;

      // Sync inventory item
      const newItems = prev.items.map((item) => {
        if (item.linkedEquipmentId === linkedId) {
          return {
            ...item,
            name: updatedItem.name,
            bulk: updatedItem.traits.slots?.value || 0,
            value: updatedItem.traits.value?.value || '',
          };
        }
        return item;
      });

      return { ...prev, [listKey]: newList, items: newItems };
    });
  };

  const handleDeleteItem = (type, index) => {
    const listKey = type === 'weapon' ? 'weapons' : 'armor';
    setCharacter((prev) => {
      const itemToDelete = prev[listKey][index];
      const newList = prev[listKey].filter((_, i) => i !== index);
      const newItems = prev.items.filter((item) => item.linkedEquipmentId !== itemToDelete.id);
      return { ...prev, [listKey]: newList, items: newItems };
    });
  };

  // --- GENERIC RENDER FUNCTION ---
  const renderSelectionItem = (item, onSelectCallback, type) => {
    const activeTraits = type === 'weapon' ? weaponTraitsConfig : armorTraitsConfig;
    const nameCol = type === 'weapon' ? weaponNameCol : armorNameCol;
    const itemName = item[nameCol] || item.name;

    // Dynamically build info string from important traits
    const info = activeTraits
      .filter((t) => t.isImportant && t.id !== 'name') // Don't repeat name
      .map((t) => {
        const key = t.sourceKey || t.label || t.id;
        const val = item[key];
        return val ? `${t.label}: ${val}` : null;
      })
      .filter(Boolean)
      .join(' | ');

    return (
      <ItemButton key={itemName + Math.random()} onClick={onSelectCallback}>
        <strong>{itemName}</strong>
        {info && <span>{info}</span>}
      </ItemButton>
    );
  };

  const mandatedSkillIds = useMemo(() => {
    return calculations.getMandatedSkillIds
      ? calculations.getMandatedSkillIds(character.header.class, systemConfig)
      : [];
  }, [character.header.class, calculations, systemConfig]);

  // --- MODAL CONFIGS ---
  // Conditionally add Value/Cost filter
  const getFilterConfig = (type) => {
    const activeTraits = type === 'weapon' ? weaponTraitsConfig : armorTraitsConfig;
    const filters = [];

    if (trackWealth) {
      filters.push({
        key: 'value', // This key usually maps to the search logic in SelectionModal
        label: 'Value (Copper)',
        type: 'range',
        parseValue: parseCost,
      });
    }

    // Add other important traits as generic filters
    activeTraits.forEach((t) => {
      if (t.isImportant && t.id !== 'value' && t.id !== 'damage' && t.id !== 'name') {
        // Heuristic: if it's "Properties" or "Type", let's filter by it
        filters.push({ key: t.sourceKey || t.label, label: t.label });
      }
    });

    return filters;
  };

  // Dynamic Search Keys
  const getSearchKeys = (type) => {
    const nameCol = type === 'weapon' ? weaponNameCol : armorNameCol;
    const activeTraits = type === 'weapon' ? weaponTraitsConfig : armorTraitsConfig;
    return [nameCol, ...activeTraits.map((t) => t.sourceKey || t.label)];
  };

  return (
    <div>
      <Section>
        <h3>Combat Skills</h3>
        <SkillGrid>
          {combatSkills.map((skill) => {
            const isMandated = mandatedSkillIds.includes(skill.id);
            const attributeValue = character.attributes[skill.attribute] || 0;
            const isProficient = characterSkills[skill.id]?.proficient || false;
            const calculatedRank = calculations.calculateSkillRank(
              attributeValue,
              isProficient,
              skill.id,
              character
            );
            return (
              <SkillCard
                key={skill.id}
                skill={skill}
                skillData={characterSkills[skill.id]}
                onUpdate={handleSkillUpdate}
                systemConfig={systemConfig}
                attributeLabel={getAttributeShortName(skill.attribute)}
                calculatedRank={calculatedRank}
                character={character} // Pass character for knack checks
                isLocked={isMandated}
              />
            );
          })}
        </SkillGrid>
      </Section>

      <Section>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '5px' }}>
          <h3>Weapons</h3>
          <Button className='add-btn' onClick={() => setIsWeaponModalOpen(true)}>
            +
          </Button>
        </div>
        <ItemContainer>
          {(weapons || []).map((weapon, index) => (
            <ItemCard
              key={weapon.id}
              item={weapon}
              itemType='Weapon'
              traitsConfig={weaponTraitsConfig}
              useDescription={systemConfig.combat.weaponsUseDescription}
              onUpdate={(updatedWeapon) => handleUpdateItem('weapon', index, updatedWeapon)}
              onDelete={() => handleDeleteItem('weapon', index)}
              systemConfig={systemConfig}
            />
          ))}
        </ItemContainer>
      </Section>

      <Section>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '5px' }}>
          <h3>Armor</h3>
          <Button
            className='add-btn'
            onClick={() => setIsArmorModalOpen(true)}
            disabled={character.armor?.length >= 1}
          >
            +
          </Button>
        </div>
        <ItemContainer>
          {(armor || []).map((armorPiece, index) => (
            <ItemCard
              key={armorPiece.id}
              item={armorPiece}
              itemType='Armor'
              traitsConfig={armorTraitsConfig}
              useDescription={systemConfig.combat.armorUseDescription}
              onUpdate={(updatedArmor) => handleUpdateItem('armor', index, updatedArmor)}
              onDelete={() => handleDeleteItem('armor', index)}
              systemConfig={systemConfig}
            />
          ))}
        </ItemContainer>
      </Section>

      <SelectionModal
        isOpen={isWeaponModalOpen}
        onClose={() => setIsWeaponModalOpen(false)}
        title='Add a Weapon'
        items={systemConfig.referenceData.weapons?.rows || []}
        onSelect={(item) => handleSelectItem(item, 'weapon')}
        renderItem={(item, onSelect) => renderSelectionItem(item, onSelect, 'weapon')}
        searchKeys={getSearchKeys('weapon')}
        filterConfig={getFilterConfig('weapon')}
        customActionSlot={
          <Button
            onClick={() => handleAddCustomItem('weapon')}
            className='secondary'
            style={{ width: '100%' }}
          >
            + Add Custom Blank Weapon
          </Button>
        }
      />

      <SelectionModal
        isOpen={isArmorModalOpen}
        onClose={() => setIsArmorModalOpen(false)}
        title='Add Armor'
        items={systemConfig.referenceData.armor?.rows || []}
        onSelect={(item) => handleSelectItem(item, 'armor')}
        renderItem={(item, onSelect) => renderSelectionItem(item, onSelect, 'armor')}
        searchKeys={getSearchKeys('armor')}
        filterConfig={getFilterConfig('armor')}
        customActionSlot={
          <Button
            onClick={() => handleAddCustomItem('armor')}
            className='secondary'
            style={{ width: '100%' }}
          >
            + Add Custom Blank Armor
          </Button>
        }
      />
    </div>
  );
};
