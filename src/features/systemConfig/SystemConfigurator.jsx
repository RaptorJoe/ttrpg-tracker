import React, { useState } from 'react';
import styled from 'styled-components';
import { Input } from '../../components/forms/Input';
import { Button } from '../../components/forms/Button';
import { Tabs, Tab } from '../../components/tabs/Tabs';
import { ReferenceDataEditor } from './ReferenceDataEditor';

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const AttributeRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
`;

const ButtonBar = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.lg};
`;

const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
`;

const HeaderFieldRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
`;

const ModifierGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  max-height: 250px;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
`;

const ModifierItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const SystemConfigurator = ({ config, onSave, onClose }) => {
  // Create a temporary, editable copy for the form
  const [editableConfig, setEditableConfig] = useState(config);
  const allMins = editableConfig.attributes.map((attr) => attr.min);
  const allMaxes = editableConfig.attributes.map((attr) => attr.max);
  const overallMin = Math.min(...allMins);
  const overallMax = Math.max(...allMaxes);
  // --- ATTRIBUTE HANDLERS
  const handleModifierChange = (index, value) => {
    const newMap = [...editableConfig.modifierMap];
    // Ensure value is stored as a number
    newMap[index].modifier = parseInt(value, 10) || 0;
    setEditableConfig((prev) => ({ ...prev, modifierMap: newMap }));
  };
  const handleAttributeChange = (index, field, value) => {
    const newAttributes = [...editableConfig.attributes];
    newAttributes[index][field] = value;
    setEditableConfig((prev) => ({ ...prev, attributes: newAttributes }));
  };

  const handleAddAttribute = () => {
    const newAttribute = {
      id: `new_${Date.now()}`,
      name: 'New Attribute',
      shortName: 'NEW',
      min: 1,
      max: 20,
    };
    setEditableConfig((prev) => ({ ...prev, attributes: [...prev.attributes, newAttribute] }));
  };

  const handleRemoveAttribute = (index) => {
    const newAttributes = editableConfig.attributes.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, attributes: newAttributes }));
  };
  // --- HEADER FIELD HANDLERS
  const handleHeaderFieldChange = (index, value) => {
    const newFields = [...editableConfig.headerFields];
    newFields[index].label = value;
    setEditableConfig((prev) => ({ ...prev, headerFields: newFields }));
  };
  const handleHeaderFieldToggle = (index) => {
    const newFields = [...editableConfig.headerFields];
    newFields[index].enabled = !newFields[index].enabled;
    setEditableConfig((prev) => ({ ...prev, headerFields: newFields }));
  };
  const handleAddHeaderField = () => {
    const newField = { id: `new_${Date.now()}`, label: 'New Field', enabled: true };
    setEditableConfig((prev) => ({ ...prev, headerFields: [...prev.headerFields, newField] }));
  };
  const handleRemoveHeaderField = (index) => {
    const newFields = editableConfig.headerFields.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, headerFields: newFields }));
  };
  // ---SKILL HANDLERS
  const SkillGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(50px, 1fr));
    gap: ${({ theme }) => theme.spacing.md};
    align-items: center;
    margin-bottom: ${({ theme }) => theme.spacing.sm};
  `;

  const TableHeader = styled(SkillGrid)`
    margin-top: 10px;
    font-weight: bold;
    text-align: center;
    color: ${({ theme }) => theme.colors.textSecondary};
    border-bottom: 2px solid ${({ theme }) => theme.colors.border};
    padding-bottom: ${({ theme }) => theme.spacing.sm};
  `;
  // --- SAVE HANDLERS
  const handleSavesSettingChange = (field, value) => {
    setEditableConfig((prev) => ({
      ...prev,
      saves: { ...prev.saves, [field]: value },
    }));
  };

  const handleSaveChange = (index, field, value) => {
    const newSaveList = [...editableConfig.saves.saveList];
    const val = ['min', 'max', 'value'].includes(field) ? parseInt(value, 10) || 0 : value;
    newSaveList[index][field] = val;
    setEditableConfig((prev) => ({ ...prev, saves: { ...prev.saves, saveList: newSaveList } }));
  };

  const handleAddSave = () => {
    const newSave = {
      id: `new_${Date.now()}`,
      name: 'New Save',
      shortName: 'NEW',
      min: 0,
      max: 10,
      value: 0,
      isProficient: false,
    };
    setEditableConfig((prev) => ({
      ...prev,
      saves: { ...prev.saves, saveList: [...prev.saves.saveList, newSave] },
    }));
  };

  const handleRemoveSave = (index) => {
    const newSaveList = editableConfig.saves.saveList.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, saves: { ...prev.saves, saveList: newSaveList } }));
  };
  // --- RESOURCE HANDLERS
  const handlePrimaryResourceChange = (index, field, value) => {
    const newResources = [...editableConfig.resources.primaryResources];
    newResources[index][field] = value;
    setEditableConfig((prev) => ({
      ...prev,
      resources: { ...prev.resources, primaryResources: newResources },
    }));
  };
  const handleAddPrimaryResource = () => {
    const newResource = { id: `new_${Date.now()}`, label: 'New Resource', color: '#cccccc' };
    setEditableConfig((prev) => ({
      ...prev,
      resources: {
        ...prev.resources,
        primaryResources: [...prev.resources.primaryResources, newResource],
      },
    }));
  };
  const handleRemovePrimaryResource = (index) => {
    const newResources = editableConfig.resources.primaryResources.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({
      ...prev,
      resources: { ...prev.resources, primaryResources: newResources },
    }));
  };

  const handleSecondaryStatChange = (index, value) => {
    const newStats = [...editableConfig.resources.secondaryStats];
    newStats[index].label = value;
    setEditableConfig((prev) => ({
      ...prev,
      resources: { ...prev.resources, secondaryStats: newStats },
    }));
  };
  const handleAddSecondaryStat = () => {
    const newStat = { id: `new_${Date.now()}`, label: 'New Stat' };
    setEditableConfig((prev) => ({
      ...prev,
      resources: { ...prev.resources, secondaryStats: [...prev.resources.secondaryStats, newStat] },
    }));
  };
  const handleRemoveSecondaryStat = (index) => {
    const newStats = editableConfig.resources.secondaryStats.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({
      ...prev,
      resources: { ...prev.resources, secondaryStats: newStats },
    }));
  };
  // --- SKILL HANDLERS
  const handleSkillSettingChange = (field, value) => {
    setEditableConfig((prev) => ({
      ...prev,
      skills: { ...prev.skills, [field]: value },
    }));
  };

  const handleSkillChange = (index, field, value) => {
    const newSkillList = [...editableConfig.skills.skillList];
    newSkillList[index][field] = value;
    setEditableConfig((prev) => ({
      ...prev,
      skills: { ...prev.skills, skillList: newSkillList },
    }));
  };

  const handleAddSkill = () => {
    const newSkill = {
      id: `new_${Date.now()}`,
      name: 'New Skill',
      attribute: editableConfig.attributes[0].id,
    };
    const newSkillList = [...editableConfig.skills.skillList, newSkill];
    setEditableConfig((prev) => ({
      ...prev,
      skills: { ...prev.skills, skillList: newSkillList },
    }));
  };

  const handleRemoveSkill = (index) => {
    const newSkillList = editableConfig.skills.skillList.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({
      ...prev,
      skills: { ...prev.skills, skillList: newSkillList },
    }));
  };
  // ---INVENTORY HANDLERS
  const handleInventorySettingChange = (field, value) => {
    setEditableConfig((prev) => ({
      ...prev,
      inventory: { ...prev.inventory, [field]: value },
    }));
  };

  const handleExchangeRateChange = (currency, value) => {
    const rate = parseInt(value, 10) || 1;
    setEditableConfig((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        wealthExchange: { ...prev.inventory.wealthExchange, [currency]: rate },
      },
    }));
  };
  // --- SPELL HANDLERS
  const handleSpellTraitChange = (index, field, value) => {
    const newTraits = [...editableConfig.spells.spellTraits];
    newTraits[index][field] = value;
    setEditableConfig((prev) => ({ ...prev, spells: { ...prev.spells, spellTraits: newTraits } }));
  };

  const handleAddSpellTrait = () => {
    const newTrait = { id: `new_${Date.now()}`, label: 'New Trait' };
    const newTraits = [...editableConfig.spells.spellTraits, newTrait];
    setEditableConfig((prev) => ({ ...prev, spells: { ...prev.spells, spellTraits: newTraits } }));
  };

  const handleRemoveSpellTrait = (index) => {
    const newTraits = editableConfig.spells.spellTraits.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, spells: { ...prev.spells, spellTraits: newTraits } }));
  };
  // --- ABILITY HANDLERS
  const handleAbilityTraitChange = (index, field, value) => {
    const newTraits = [...editableConfig.abilities.abilityTraits];
    newTraits[index][field] = value;
    setEditableConfig((prev) => ({
      ...prev,
      abilities: { ...prev.abilities, abilityTraits: newTraits },
    }));
  };

  const handleAddAbilityTrait = () => {
    const newTrait = { id: `new_${Date.now()}`, label: 'New Trait' };
    const newTraits = [...editableConfig.abilities.abilityTraits, newTrait];
    setEditableConfig((prev) => ({
      ...prev,
      abilities: { ...prev.abilities, abilityTraits: newTraits },
    }));
  };

  const handleRemoveAbilityTrait = (index) => {
    const newTraits = editableConfig.abilities.abilityTraits.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({
      ...prev,
      abilities: { ...prev.abilities, abilityTraits: newTraits },
    }));
  };
  // --- COMBAT TAB HANDLERS
  const handleCombatSettingChange = (field, value) => {
    setEditableConfig((prev) => ({
      ...prev,
      combat: { ...prev.combat, [field]: value },
    }));
  };

  const handleWeaponTraitChange = (index, field, value) => {
    const newTraits = [...editableConfig.combat.weaponTraits];
    newTraits[index][field] = value;
    setEditableConfig((prev) => ({ ...prev, combat: { ...prev.combat, weaponTraits: newTraits } }));
  };

  const handleAddWeaponTrait = () => {
    const newTrait = { id: `new_${Date.now()}`, label: 'New Trait' };
    setEditableConfig((prev) => ({
      ...prev,
      combat: { ...prev.combat, weaponTraits: [...prev.combat.weaponTraits, newTrait] },
    }));
  };

  const handleRemoveWeaponTrait = (index) => {
    const newTraits = editableConfig.combat.weaponTraits.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, combat: { ...prev.combat, weaponTraits: newTraits } }));
  };

  const handleArmorTraitChange = (index, field, value) => {
    const newTraits = [...editableConfig.combat.armorTraits];
    newTraits[index][field] = value;
    setEditableConfig((prev) => ({ ...prev, combat: { ...prev.combat, armorTraits: newTraits } }));
  };

  const handleAddArmorTrait = () => {
    const newTrait = { id: `new_${Date.now()}`, label: 'New Trait' };
    setEditableConfig((prev) => ({
      ...prev,
      combat: { ...prev.combat, armorTraits: [...prev.combat.armorTraits, newTrait] },
    }));
  };

  const handleRemoveArmorTrait = (index) => {
    const newTraits = editableConfig.combat.armorTraits.filter((_, i) => i !== index);
    setEditableConfig((prev) => ({ ...prev, combat: { ...prev.combat, armorTraits: newTraits } }));
  };
  // --- REFERENCE HANDLER
  const handleReferenceDataUpdate = (newRefData) => {
    setEditableConfig((prev) => ({ ...prev, referenceData: newRefData }));
  };
  // --- GLOBAL SETTINGS HANDLER
  const handleGlobalSettingChange = (field, value) => {
    setEditableConfig((prev) => ({ ...prev, [field]: value }));
  };
  const handleSave = () => {
    onSave(editableConfig); // Save the changes to localStorage
    onClose(); // Close the modal
  };

  return (
    <div>
      <h2>System Configurator</h2>

      <Tabs>
        <Tab label='Header Fields'>
          <p>Add, remove, and rename fields in the character header.</p>
          {editableConfig.headerFields.map((field, index) => (
            <HeaderFieldRow key={index}>
              <Input
                placeholder='Field Label'
                value={field.label}
                onChange={(e) => handleHeaderFieldChange(index, e.target.value)}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type='checkbox'
                  checked={field.enabled}
                  onChange={() => handleHeaderFieldToggle(index)}
                />
                Enabled
              </label>
              <label>
                <input
                  type='checkbox'
                  checked={!!field.isImportant}
                  onChange={(e) => handleHeaderFieldChange(index, 'isImportant', e.target.checked)}
                />
                Important?
              </label>
              <Button className='secondary' onClick={() => handleRemoveHeaderField(index)}>
                &times;
              </Button>
            </HeaderFieldRow>
          ))}
          <Button onClick={handleAddHeaderField} style={{ marginTop: '16px' }}>
            + Add Field
          </Button>
        </Tab>
        <Tab label='Attributes & Modifiers'>
          <p>Define the core attributes for this system.</p>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.hasModifiers}
              onChange={(e) => handleGlobalSettingChange('hasModifiers', e.target.checked)}
            />
            Calculate attribute modifiers?
          </CheckboxRow>
          <hr />
          {/* --- CONDITIONALLY RENDERED MODIFIER TABLE --- */}
          {editableConfig.hasModifiers && (
            <>
              <h4>Modifier Table</h4>
              <p>
                Showing modifiers for scores from {overallMin} to {overallMax}.
              </p>
              <ModifierGrid>
                {editableConfig.modifierMap
                  .filter((item) => item.score >= overallMin && item.score <= overallMax)
                  .map((item) => {
                    // Find the original index before filtering
                    const originalIndex = editableConfig.modifierMap.findIndex(
                      (original) => original.score === item.score
                    );
                    return (
                      <ModifierItem key={item.score}>
                        <strong>{item.score}:</strong>
                        <Input
                          type='number'
                          value={item.modifier}
                          onChange={(e) => handleModifierChange(originalIndex, e.target.value)}
                        />
                      </ModifierItem>
                    );
                  })}
              </ModifierGrid>
              <hr />
            </>
          )}
          <h3>Attributes</h3>
          <AttributeRow style={{ fontWeight: 'bold' }}>
            <div>Short Name</div>
            <div>Name</div>
            <div>Min</div>
            <div>Max</div>
            <div>Delete</div>
          </AttributeRow>
          {editableConfig.attributes.map((attr, index) => (
            <AttributeRow key={index}>
              <Input
                placeholder='Short Name (e.g. STR)'
                value={attr.shortName}
                onChange={(e) => handleAttributeChange(index, 'shortName', e.target.value)}
              />
              <Input
                placeholder='Full Name (e.g. Strength)'
                value={attr.name}
                onChange={(e) => handleAttributeChange(index, 'name', e.target.value)}
              />
              <Input
                type='number'
                placeholder='Min'
                value={attr.min}
                onChange={(e) => handleAttributeChange(index, 'min', e.target.value)}
              />
              <Input
                type='number'
                placeholder='Max'
                value={attr.max}
                onChange={(e) => handleAttributeChange(index, 'max', e.target.value)}
              />
              <Button className='secondary' onClick={() => handleRemoveAttribute(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddAttribute} style={{ marginTop: '16px' }}>
            + Add Attribute
          </Button>
        </Tab>
        <Tab label='Stats & Resources'>
          <h4>Primary Resources</h4>
          <p>
            Define trackable resources like HP or Mana. A color can be set for the progress bar.
          </p>
          {editableConfig.resources.primaryResources.map((res, index) => (
            <AttributeRow key={index} style={{ gridTemplateColumns: '2fr 1fr auto' }}>
              <Input
                value={res.label}
                onChange={(e) => handlePrimaryResourceChange(index, 'label', e.target.value)}
              />
              <input
                type='color'
                value={res.color}
                onChange={(e) => handlePrimaryResourceChange(index, 'color', e.target.value)}
              />
              <Button className='secondary' onClick={() => handleRemovePrimaryResource(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddPrimaryResource} style={{ marginTop: '16px' }}>
            + Add Resource
          </Button>
          <hr style={{ margin: '24px 0' }} />
          <h4>Secondary Stats</h4>
          <p>Define other important stats like AC, Speed, or Saves.</p>
          {editableConfig.resources.secondaryStats.map((stat, index) => (
            <AttributeRow key={index}>
              <Input
                value={stat.label}
                onChange={(e) => handleSecondaryStatChange(index, e.target.value)}
              />
              <Button className='secondary' onClick={() => handleRemoveSecondaryStat(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddSecondaryStat} style={{ marginTop: '16px' }}>
            + Add Stat
          </Button>
        </Tab>
        <Tab label='Saves'>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.saves?.allowProficiency || false}
              onChange={(e) => handleSavesSettingChange('allowProficiency', e.target.checked)}
            />
            Allow Proficiency for Saves?
          </CheckboxRow>
          <hr />
          <h4>Saves List</h4>
          {/* Header Row for the table */}
          <AttributeRow style={{ fontWeight: 'bold' }}>
            <div>Name</div>
            <div>Short Name</div>
            <div>Default</div>
            <div>Min</div>
            <div>Max</div>
            <div>Delete</div>
          </AttributeRow>
          {editableConfig.saves?.saveList.map((save, index) => (
            <AttributeRow key={index}>
              <Input
                value={save.name}
                onChange={(e) => handleSaveChange(index, 'name', e.target.value)}
              />
              <Input
                value={save.shortName}
                onChange={(e) => handleSaveChange(index, 'shortName', e.target.value)}
              />
              <Input
                type='number'
                value={save.value}
                onChange={(e) => handleSaveChange(index, 'value', e.target.value)}
              />
              <Input
                type='number'
                value={save.min}
                onChange={(e) => handleSaveChange(index, 'min', e.target.value)}
              />
              <Input
                type='number'
                value={save.max}
                onChange={(e) => handleSaveChange(index, 'max', e.target.value)}
              />
              <Button className='secondary' onClick={() => handleRemoveSave(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddSave} style={{ marginTop: '16px' }}>
            + Add Save
          </Button>
        </Tab>
        <Tab label='Skills'>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.skills.allowProficiency}
              onChange={(e) => handleSkillSettingChange('allowProficiency', e.target.checked)}
            />
            Allow Proficiency/Training for skills?
          </CheckboxRow>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.skills.allowSkillRanks}
              onChange={(e) => handleSkillSettingChange('allowSkillRanks', e.target.checked)}
            />
            Allow ranks/points for skills?
          </CheckboxRow>
          <hr />
          {/* --- NEW TABLE HEADER --- */}
          <TableHeader>
            <div>Skill Name</div>
            <div>Attribute</div>
            {/* The `title` attribute creates a native browser tooltip on hover */}
            <div title='If checked, the skill will show up in the combat tab as well'>Combat?</div>
            <div>Delete</div>
          </TableHeader>

          {/* The list of skills now aligns with the header */}
          {editableConfig.skills.skillList.map((skill, index) => (
            <SkillGrid key={index}>
              <Input
                placeholder='Skill Name'
                value={skill.name}
                onChange={(e) => handleSkillChange(index, 'name', e.target.value)}
              />
              <select
                value={skill.attribute}
                onChange={(e) => handleSkillChange(index, 'attribute', e.target.value)}
                style={{ width: '100%', padding: '8px', fontSize: '1rem' }} // Added inline style for consistency
              >
                {editableConfig.attributes.map((attr) => (
                  <option key={attr.id} value={attr.id}>
                    {attr.name}
                  </option>
                ))}
              </select>
              <div style={{ textAlign: 'center' }}>
                <input
                  type='checkbox'
                  checked={!!skill.isCombatSkill}
                  onChange={(e) => handleSkillChange(index, 'isCombatSkill', e.target.checked)}
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <Button className='secondary' onClick={() => handleRemoveSkill(index)}>
                  &times;
                </Button>
              </div>
            </SkillGrid>
          ))}
          <Button onClick={handleAddSkill} style={{ marginTop: '16px' }}>
            + Add Skill
          </Button>
        </Tab>
        <Tab label='Inventory'>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.inventory.trackWealth}
              onChange={(e) => handleInventorySettingChange('trackWealth', e.target.checked)}
            />
            Track character wealth (currency)?
          </CheckboxRow>
          {editableConfig.inventory.trackWealth && (
            <div style={{ paddingLeft: '20px' }}>
              <h4>Currency Exchange Rates</h4>
              <AttributeRow>
                1 Gold ={' '}
                <Input
                  type='number'
                  value={editableConfig.inventory.wealthExchange.goldToSilver}
                  onChange={(e) => handleExchangeRateChange('goldToSilver', e.target.value)}
                />{' '}
                Silver
              </AttributeRow>
              <AttributeRow>
                1 Silver ={' '}
                <Input
                  type='number'
                  value={editableConfig.inventory.wealthExchange.silverToCopper}
                  onChange={(e) => handleExchangeRateChange('silverToCopper', e.target.value)}
                />{' '}
                Copper
              </AttributeRow>
            </div>
          )}
          <hr />
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.inventory.trackEncumbrance}
              onChange={(e) => handleInventorySettingChange('trackEncumbrance', e.target.checked)}
            />
            Track encumbrance (bulk)?
          </CheckboxRow>
        </Tab>
        <Tab label='Spells'>
          <h4>Spell Traits</h4>
          <p>Define all possible traits a spell can have.</p>
          {editableConfig.spells.spellTraits.map((trait, index) => (
            <AttributeRow key={index} style={{ gridTemplateColumns: '2fr auto auto' }}>
              <Input
                value={trait.label}
                onChange={(e) => handleSpellTraitChange(index, 'label', e.target.value)}
              />
              <label>
                <input
                  type='checkbox'
                  checked={!!trait.isImportant}
                  onChange={(e) => handleSpellTraitChange(index, 'isImportant', e.target.checked)}
                />
                Important?
              </label>
              <Button className='secondary' onClick={() => handleRemoveSpellTrait(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddSpellTrait} style={{ marginTop: '16px' }}>
            + Add Trait
          </Button>
        </Tab>
        <Tab label='Abilities'>
          <h4>Ability Traits</h4>
          <p>Define all possible traits an ability can have (e.g., Range, Cost).</p>
          {editableConfig.abilities.abilityTraits.map((trait, index) => (
            <AttributeRow key={index} style={{ gridTemplateColumns: '2fr auto auto' }}>
              <Input
                value={trait.label}
                onChange={(e) => handleAbilityTraitChange(index, 'label', e.target.value)}
              />
              <label>
                <input
                  type='checkbox'
                  checked={!!trait.isImportant}
                  onChange={(e) => handleAbilityTraitChange(index, 'isImportant', e.target.checked)}
                />
                Important?
              </label>
              <Button className='secondary' onClick={() => handleRemoveAbilityTrait(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddAbilityTrait} style={{ marginTop: '16px' }}>
            + Add Trait
          </Button>
        </Tab>
        <Tab label='Combat'>
          <h4>Weapon Settings</h4>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.combat.weaponsUseDescription}
              onChange={(e) => handleCombatSettingChange('weaponsUseDescription', e.target.checked)}
            />
            Enable Description Field for Weapons?
          </CheckboxRow>
          <h4>Weapon Traits</h4>
          {editableConfig.combat.weaponTraits.map((trait, index) => (
            <AttributeRow key={index} style={{ gridTemplateColumns: '2fr auto auto' }}>
              <Input
                value={trait.label}
                onChange={(e) => handleWeaponTraitChange(index, 'label', e.target.value)}
              />
              <label>
                <input
                  type='checkbox'
                  checked={!!trait.isImportant}
                  onChange={(e) => handleWeaponTraitChange(index, 'isImportant', e.target.checked)}
                />
                Important?
              </label>
              <Button className='secondary' onClick={() => handleRemoveWeaponTrait(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddWeaponTrait} style={{ marginTop: '16px' }}>
            + Add Weapon Trait
          </Button>

          <hr style={{ margin: '24px 0' }} />
          <h4>Armor Settings</h4>
          <CheckboxRow>
            <input
              type='checkbox'
              checked={editableConfig.combat.armorUseDescription}
              onChange={(e) => handleCombatSettingChange('armorUseDescription', e.target.checked)}
            />
            Enable Description Field for Armor?
          </CheckboxRow>
          <h4>Armor Traits</h4>
          {editableConfig.combat.armorTraits.map((trait, index) => (
            <AttributeRow key={index} style={{ gridTemplateColumns: '2fr auto auto' }}>
              <Input
                value={trait.label}
                onChange={(e) => handleArmorTraitChange(index, 'label', e.target.value)}
              />
              <label>
                <input
                  type='checkbox'
                  checked={!!trait.isImportant}
                  onChange={(e) => handleArmorTraitChange(index, 'isImportant', e.target.checked)}
                />
                Important?
              </label>
              <Button className='secondary' onClick={() => handleRemoveArmorTrait(index)}>
                &times;
              </Button>
            </AttributeRow>
          ))}
          <Button onClick={handleAddArmorTrait} style={{ marginTop: '16px' }}>
            + Add Armor Trait
          </Button>
        </Tab>
        <Tab label='Reference Data'>
          <ReferenceDataEditor
            configData={editableConfig.referenceData || {}}
            onUpdate={handleReferenceDataUpdate}
          />
        </Tab>
      </Tabs>

      <ButtonBar>
        <Button className='secondary' onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>Save Changes</Button>
      </ButtonBar>
    </div>
  );
};
