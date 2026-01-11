import React from 'react';
import styled from 'styled-components';
import { AttributeCard } from './AttributeCard';
import { useSystem } from '../../contexts/SystemContext';

const GridContainer = styled.section`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.spacing.md};

  /* Base Style (Medium Desktops): Balanced two-row grid */
  grid-template-columns: repeat(${({ $gridCols }) => $gridCols}, 1fr);

  /* --- NEW: Wide Screen Override --- */
  @media (min-width: 690px) {
    grid-template-columns: repeat(${({ $numAttributes }) => $numAttributes}, 1fr);
  }

  /* Tablet View */
  @media (max-width: 690px) {
    grid-template-columns: repeat(3, 1fr);
  }

  /* Mobile View */
  @media (max-width: 250px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

export const AttributeGrid = ({ systemConfig, scores, setCharacter, character }) => {
  const numAttributes = systemConfig.attributes.length;
  const gridCols = numAttributes <= 6 ? numAttributes : Math.ceil(numAttributes / 2);
  const { calculations } = useSystem();

  const handleScoreChange = (attributeId, newValue) => {
    setCharacter((prevCharacter) => {
      // a. Get old state
      const oldHp = prevCharacter.resources.hp;
      const oldLuck = prevCharacter.resources.luck;
      const oldMana = prevCharacter.resources.mp;

      const oldMaxHp =
        calculations.calculateMaxResource('hp', prevCharacter, systemConfig) || oldHp.max;
      const oldMaxLuck =
        calculations.calculateMaxResource('luck', prevCharacter, systemConfig) || oldLuck.max;

      // b. Create new state
      const newAttributes = {
        ...prevCharacter.attributes,
        [attributeId]: newValue,
      };
      // Create a temporary "next" character to pass to calculations
      const nextCharacter = { ...prevCharacter, attributes: newAttributes };

      // c. Calculate new max values and deltas
      const newMaxHp =
        calculations.calculateMaxResource('hp', nextCharacter, systemConfig) || oldMaxHp;
      const newMaxLuck =
        calculations.calculateMaxResource('luck', nextCharacter, systemConfig) || oldMaxLuck;

      const hpDelta = newMaxHp - oldMaxHp;
      const luckDelta = newMaxLuck - oldMaxLuck;
      // Note: Mana (mp) is not based on attributes in vagabond.js, so no delta is needed here.

      // d. Create new resources object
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
      };

      // e. Return all new state
      return {
        ...prevCharacter,
        attributes: newAttributes,
        resources: newResources,
      };
    });
  };

  return (
    <GridContainer $gridCols={gridCols} $numAttributes={numAttributes}>
      {systemConfig.attributes.map((attr) => (
        <AttributeCard
          key={attr.id}
          attribute={attr}
          score={scores[attr.id] || 0} // Pass base score
          onScoreChange={handleScoreChange}
          character={character} // <-- Pass full character
        />
      ))}
    </GridContainer>
  );
};
