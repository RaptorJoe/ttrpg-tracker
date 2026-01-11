import React from 'react';
import styled from 'styled-components';
import { useSystem } from '../../contexts/SystemContext';

const Grid = styled.section`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;

  @media (max-width: 450px) {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    justify-items: center;
  }
`;

const SaveCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md} 0;
  text-align: center;
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  width: 100px;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
`;

const SaveBonus = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.2;
`;

const SaveLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  margin-bottom: 4px;
`;

// Generic Status Text Component
const StatusText = styled.div`
  font-size: 0.7em;
  font-weight: bold;
  text-transform: uppercase;
  margin-top: 4px;
  padding: 2px 4px;
  border-radius: 4px;
  line-height: 1.1;
  max-width: 90%;

  /* System-agnostic coloring based on type */
  color: ${({ theme, $type }) => {
    switch ($type) {
      case 'buff':
        return theme.colors.success; // Green
      case 'debuff':
        return theme.colors.danger; // Red
      case 'info':
        return theme.colors.primary; // Blue/Theme Color
      default:
        return theme.colors.textSecondary;
    }
  }};
`;

export const Saves = ({ systemConfig, character, setCharacter }) => {
  const { calculations } = useSystem();

  if (!character || !character.saves || !systemConfig.saves?.saveList) {
    return null;
  }

  const { saves: characterSaves } = character;

  const handleProficiencyToggle = (saveId) => {
    setCharacter((prev) => ({
      ...prev,
      saves: {
        ...prev.saves,
        [saveId]: { ...prev.saves[saveId], proficient: !prev.saves[saveId]?.proficient },
      },
    }));
  };

  return (
    <Grid>
      {systemConfig.saves.saveList.map((save) => {
        // 1. Calculate numerical bonus (System Agnostic Call)
        const totalBonus = calculations?.calculateSave
          ? calculations.calculateSave(save.id, character, systemConfig)
          : 0;

        const isProficient = characterSaves[save.id]?.proficient || false;

        // 2. Fetch generic modifiers (System Agnostic Call)
        // Returns: Array<{ label: string, type: 'buff'|'debuff'|'info' }>
        const modifiers = calculations?.calculateSaveModifiers
          ? calculations.calculateSaveModifiers(save.id, character, systemConfig)
          : [];

        // Check if any debuffs exist to style the main number (optional aesthetic choice)
        const hasDebuff = modifiers.some((m) => m.type === 'debuff');
        const hasBuff = modifiers.some((m) => m.type === 'buff');

        return (
          <SaveCard key={save.id}>
            <SaveLabel>{save.shortName}</SaveLabel>

            <SaveBonus
              style={{
                color: hasDebuff ? '#E74C3C' : hasBuff ? '#27ae60' : 'inherit',
              }}
            >
              {totalBonus}
            </SaveBonus>

            {systemConfig.saves.allowProficiency && (
              <label style={{ fontSize: '0.8em', marginTop: '8px', cursor: 'pointer' }}>
                <input
                  style={{ marginRight: '3px' }}
                  type='checkbox'
                  checked={isProficient}
                  onChange={() => handleProficiencyToggle(save.id)}
                />
                Proficient
              </label>
            )}

            {/* 3. Render Modifiers Generic Loop */}
            {modifiers.map((mod, index) => (
              <StatusText key={index} $type={mod.type}>
                {mod.label}
              </StatusText>
            ))}
          </SaveCard>
        );
      })}
    </Grid>
  );
};
