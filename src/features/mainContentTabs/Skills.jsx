import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Input } from '../../components/forms/Input';
import { SkillCard } from './SkillCard';

const Container = styled.div``;

const SkillsHeader = styled.div`
  display: flex;
  justify-content: space-between; /* Puts items on opposite ends */
  align-items: center;
  flex-wrap: nowrap; /* Allows stacking on small screens */
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding-bottom: 4px;
  margin-top: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing.md};

  h3 {
    margin: 0;
    color: ${({ theme }) => theme.colors.text};
    font-size: 1.1em;
    text-transform: uppercase;
  }
`;

const ClassSkillsInfo = styled.div`
  font-size: 0.9em;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: wrap;
  strong {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const SortControls = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;

  span {
    white-space: nowrap;
  }
`;

const SortButton = styled.button`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme, $isActive }) =>
    $isActive ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $isActive }) => ($isActive ? 'white' : theme.colors.text)};
  border-radius: 4px;
  cursor: pointer;
`;
const SkillGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};

  @media (min-width: 1050px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (max-width: 1050px) {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }

  @media (max-width: 450px) 0 {
    gap: ${({ theme }) => theme.spacing.sm};
  }
`;

export const Skills = ({ systemConfig, character, calculations, setCharacter }) => {
  const [sortBy, setSortBy] = useState('name');
  const { attributes: scores, skills: characterSkills } = character;

  const classSkillsString =
    calculations.calculateTabExtra('classSkills', character, systemConfig) || 'No class selected';

  const mandatedSkillIds = useMemo(() => {
    if (calculations?.getMandatedSkillIds) {
      return new Set(calculations.getMandatedSkillIds(character.header.class, systemConfig));
    }
    return new Set();
  }, [character.header.class, systemConfig, calculations]);

  const getAttributeShortName = (attributeId) => {
    if (!attributeId) return '';
    const attribute = systemConfig.attributes.find((attr) => attr.id === attributeId);
    return attribute ? attribute.shortName : '';
  };

  // --- NEW: Grouping Logic ---
  const groupingStrategy = systemConfig.skills.grouping || 'none';

  const processedData = useMemo(() => {
    const rawSkills = [...systemConfig.skills.skillList];

    // Case 1: No Grouping (Original Behavior)
    if (groupingStrategy === 'none') {
      let sorted = rawSkills;
      if (sortBy === 'name') {
        sorted = rawSkills.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === 'attribute') {
        sorted = rawSkills.sort((a, b) => {
          const attrA = getAttributeShortName(a.attribute);
          const attrB = getAttributeShortName(b.attribute);
          if (attrA < attrB) return -1;
          if (attrA > attrB) return 1;
          return a.name.localeCompare(b.name);
        });
      }
      return [{ id: 'all', title: null, skills: sorted }];
    }

    // Case 2: Grouped (Attribute or Category)
    const groups = {};
    rawSkills.forEach((skill) => {
      let key = 'General';
      let sortKey = 'ZZZ';

      if (groupingStrategy === 'attribute') {
        const attrName = getAttributeShortName(skill.attribute);
        key = attrName || 'General';
        sortKey = key;
      } else if (groupingStrategy === 'category') {
        key = skill.category || 'General';
        sortKey = key;
      }

      if (!groups[key]) groups[key] = { id: key, title: key, sortKey, skills: [] };
      groups[key].skills.push(skill);
    });

    return Object.values(groups)
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map((g) => ({
        ...g,
        skills: g.skills.sort((a, b) => a.name.localeCompare(b.name)),
      }));
  }, [systemConfig.skills.skillList, sortBy, groupingStrategy]);

  const handleSkillUpdate = (skillId, field, value) => {
    setCharacter((prevCharacter) => ({
      ...prevCharacter,
      skills: {
        ...prevCharacter.skills,
        [skillId]: { ...(prevCharacter.skills[skillId] || {}), [field]: value },
      },
    }));
  };

  return (
    <Container>
      <SkillsHeader>
        <ClassSkillsInfo>
          <strong>Trained Skills:</strong> {classSkillsString}
        </ClassSkillsInfo>

        {/* Only show Sort Controls if NOT grouping */}
        {groupingStrategy === 'none' && (
          <SortControls>
            <span>Sort by:</span>
            <SortButton $isActive={sortBy === 'name'} onClick={() => setSortBy('name')}>
              Name
            </SortButton>
            <SortButton $isActive={sortBy === 'attribute'} onClick={() => setSortBy('attribute')}>
              Attribute
            </SortButton>
          </SortControls>
        )}
      </SkillsHeader>

      {processedData.map((group) => (
        <div key={group.id}>
          {group.title && (
            <SectionHeader>
              <h3>{group.title}</h3>
            </SectionHeader>
          )}
          <SkillGrid>
            {group.skills.map((skill) => {
              const attributeValue = scores?.[skill.attribute] || 0;
              const isProficient = characterSkills[skill.id]?.proficient || false;
              const calculatedRank = calculations?.calculateSkillRank
                ? calculations.calculateSkillRank(attributeValue, isProficient, skill.id, character)
                : '-';
              const isMandated = mandatedSkillIds.has(skill.id);
              return (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  skillData={characterSkills[skill.id]}
                  onUpdate={handleSkillUpdate}
                  systemConfig={systemConfig}
                  attributeLabel={getAttributeShortName(skill.attribute)}
                  calculatedRank={calculatedRank}
                  character={character}
                  isLocked={isMandated}
                />
              );
            })}
          </SkillGrid>
        </div>
      ))}
    </Container>
  );
};
