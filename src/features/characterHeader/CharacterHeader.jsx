import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { Input } from '../../components/forms/Input';
import { useSystem } from '../../contexts/SystemContext';

const HeaderCard = styled.section`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  cursor: pointer;
`;

const ImportantHeaderText = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1;
  min-width: 0;
`;

const StyledSelect = styled.select`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.surface};
  border: none;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  cursor: pointer;

  &:focus {
    outline: none;
    border-bottom-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`;

const ToggleButton = styled.div`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 1.25rem;
`;

export const CharacterHeader = ({
  systemConfig,
  characterData,
  setCharacter,
  activeCharacterId,
}) => {
  const { calculations } = useSystem();
  const [isExpanded, setIsExpanded] = useState(characterData?.name === 'New Character');

  useEffect(() => {
    if (characterData?.name) {
      setIsExpanded(characterData.name === 'New Character');
    }
  }, [activeCharacterId, characterData?.name]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCharacter((prevCharacter) => {
      // SAFE MAX CALCULATION FUNCTION
      const calcMax = (resId, char) => {
        if (calculations?.calculateMaxResource) {
          return calculations.calculateMaxResource(resId, char, systemConfig);
        }
        return prevCharacter.resources[resId]?.max;
      };

      const oldHp = prevCharacter.resources.hp || {};
      const oldLuck = prevCharacter.resources.luck || {};
      const oldMana = prevCharacter.resources.mp || {};

      const oldMaxHp = calcMax('hp', prevCharacter) || oldHp.max || 10;
      const oldMaxLuck = calcMax('luck', prevCharacter) || oldLuck.max || 10;
      const oldMaxMana = calcMax('mp', prevCharacter) || oldMana.max || 10;

      // 1. Create the new header with the changed value
      let newHeader = { ...prevCharacter.header, [name]: value };
      let newSkills = { ...prevCharacter.skills };

      // 2. Handle special case for ancestry auto-fill
      if (name === 'ancestry' && systemConfig.referenceData?.ancestry) {
        const selectedAncestry = systemConfig.referenceData.ancestry.items.find(
          (anc) => anc.name === value
        );
        newHeader.size = selectedAncestry?.size || '';
        newHeader.beingType = selectedAncestry?.beingType || '';
      }

      // --- Update skills when class changes ---
      if (name === 'class' && calculations?.getMandatedSkillIds) {
        const oldClassName = prevCharacter.header.class;
        const newClassName = value;

        const oldMandatedSkillIds = new Set(
          calculations.getMandatedSkillIds(oldClassName, systemConfig)
        );
        const newMandatedSkillIds = new Set(
          calculations.getMandatedSkillIds(newClassName, systemConfig)
        );

        // Un-set proficiency for old skills
        for (const skillId of oldMandatedSkillIds) {
          if (!newMandatedSkillIds.has(skillId)) {
            if (newSkills[skillId]) {
              newSkills[skillId].proficient = false;
            }
          }
        }

        // Set proficiency for new skills
        for (const skillId of newMandatedSkillIds) {
          if (newSkills[skillId]) {
            newSkills[skillId].proficient = true;
          }
        }
      }

      // 3. Create temp character state
      const nextCharacter = {
        ...prevCharacter,
        header: newHeader,
      };

      // 4. Calculate new max values
      const newMaxHp = calcMax('hp', nextCharacter) || oldMaxHp;
      const newMaxLuck = calcMax('luck', nextCharacter) || oldMaxLuck;
      const newMaxMana = calcMax('mp', nextCharacter) || oldMaxMana;

      const hpDelta = newMaxHp - oldMaxHp;
      const luckDelta = newMaxLuck - oldMaxLuck;
      const manaDelta = newMaxMana - oldMaxMana;

      // 5. Create new resources
      const newResources = {
        ...prevCharacter.resources,
        hp: {
          ...oldHp,
          max: newMaxHp,
          current: (oldHp.current || 0) + hpDelta,
        },
        luck: {
          ...oldLuck,
          max: newMaxLuck,
          current: (oldLuck.current || 0) + luckDelta,
        },
        mp: {
          ...oldMana,
          max: newMaxMana,
          current: (oldMana.current || 0) + manaDelta,
        },
      };

      // 6. Recalculate abilities
      const newAbilities = calculations?.calculateCharacterAbilities
        ? calculations.calculateCharacterAbilities(nextCharacter, systemConfig)
        : prevCharacter.abilities;

      return {
        ...prevCharacter,
        header: newHeader,
        abilities: newAbilities,
        skills: newSkills,
        resources: newResources,
      };
    });
  };

  const handleNameBlur = () => {
    if (characterData.name !== 'New Character') {
      setIsExpanded(false);
    }
  };

  const enabledFields = (systemConfig.headerFields || []).filter((field) => field.enabled);

  const importantHeaderText = useMemo(() => {
    if (!systemConfig.headerFields || !characterData) return '';

    return systemConfig.headerFields
      .filter((field) => field.isImportant)
      .filter((field) => characterData[field.id])
      .map((field) => `${characterData[field.id]}`)
      .join(' ');
  }, [characterData, systemConfig.headerFields]);

  if (!characterData) return null;

  return (
    <HeaderCard>
      <TopRow onClick={() => setIsExpanded(!isExpanded)}>
        <h2>{characterData.name || 'New Character'}</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <ImportantHeaderText>{importantHeaderText}</ImportantHeaderText>
          <ToggleButton>{isExpanded ? '▲' : '▼'}</ToggleButton>
        </div>
      </TopRow>

      {isExpanded && (
        <Grid>
          <Input
            label='Name'
            name='name'
            value={characterData.name || ''}
            onChange={handleChange}
            onBlur={handleNameBlur}
          />

          {enabledFields.map((field) => {
            switch (field.id) {
              case 'level':
                return (
                  <div key={field.id}>
                    <label style={{ fontSize: '0.75rem', color: '#AAB7B8' }}>{field.label}</label>
                    <StyledSelect
                      name={field.id}
                      value={characterData[field.id] || 1}
                      onChange={handleChange}
                    >
                      {[...Array(10).keys()].map((i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </StyledSelect>
                  </div>
                );
              case 'ancestry':
              case 'class': {
                // Safe check for missing reference data
                const list = systemConfig.referenceData?.[field.id]?.items || [];
                return (
                  <div key={field.id}>
                    <label style={{ fontSize: '0.75rem', color: '#AAB7B8' }}>{field.label}</label>
                    <StyledSelect
                      name={field.id}
                      value={characterData[field.id] || ''}
                      onChange={handleChange}
                    >
                      <option value=''>-- Select --</option>
                      {list.map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </StyledSelect>
                  </div>
                );
              }
              default:
                return (
                  <Input
                    key={field.id}
                    label={field.label}
                    name={field.id}
                    value={characterData[field.id] || ''}
                    onChange={handleChange}
                  />
                );
            }
          })}
        </Grid>
      )}
    </HeaderCard>
  );
};
