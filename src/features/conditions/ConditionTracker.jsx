import React, { useState, useContext } from 'react';
import styled from 'styled-components';
import { SelectionModal } from '../../components/common/SelectionModal';
import { ItemButton } from '../../components/common/ItemButton';
import { Button } from '../../components/forms/Button';
import { CustomConditionModal } from './CustomConditionModal'; // We'll create this next
import { ThemeContext } from '../../contexts/ThemeContext';
import trashIcon from '../../assets/trash.png';

const TrackerContainer = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
  min-width: 300px;
`;
const TrackerHeader = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  position: relative; /* For centering title */

  h2 {
    margin: 0;
  }
`;

const ConditionList = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ConditionCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ConditionName = styled.strong`
  font-size: 1.1em;
  color: ${({ theme }) => theme.colors.primary};
`;

const ConditionEffect = styled.p`
  font-size: 0.9em;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

const DurationControls = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-left: auto;

  label {
    font-size: 0.8em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-transform: uppercase;
  }

  button {
    width: 30px;
    height: 30px;
    padding: 0;
    font-size: 1.2em;
    line-height: 1;
  }
`;

const DurationDisplay = styled.span`
  font-weight: bold;
  font-size: 1.1em;
  min-width: 60px;
  text-align: center;
  cursor: pointer;
  user-select: none;
  border-bottom: 2px dashed ${({ theme }) => theme.colors.border};
  title: 'Click to toggle between Rounds and Countdown Die';

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
    border-bottom-color: ${({ theme }) => theme.colors.primary};
  }
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 18px;
    height: 18px;
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
  }

  &:hover img {
    opacity: 0.7;
  }
`;

// --- Logic ---

const dieSizes = [4, 6, 8, 10, 12, 20];

export const ConditionTracker = ({ systemConfig, character, setCharacter }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const { theme } = useContext(ThemeContext);

  const allConditions = systemConfig.referenceData.conditions?.rows || [];

  const handleSelectCondition = (condition) => {
    const newCond = {
      id: Date.now(),
      name: condition.Condition,
      effect: condition.Effect,
      duration: { type: 'cd', value: 4 }, // Default to Cd4
    };
    setCharacter((prev) => ({
      ...prev,
      conditions: [newCond, ...(prev.conditions || [])],
    }));
    setIsModalOpen(false);
  };

  const handleSaveCustom = (name, effect) => {
    const newCond = {
      id: Date.now(),
      name: name,
      effect: effect,
      duration: { type: 'rounds', value: 1 }, // Default to 1 round
    };
    setCharacter((prev) => ({
      ...prev,
      conditions: [newCond, ...(prev.conditions || [])],
    }));
    setIsCustomModalOpen(false);
  };

  const handleRemoveCondition = (id) => {
    setCharacter((prev) => ({
      ...prev,
      conditions: prev.conditions.filter((c) => c.id !== id),
    }));
  };

  const handleToggleType = (id) => {
    setCharacter((prev) => ({
      ...prev,
      conditions: prev.conditions.map((c) => {
        if (c.id === id) {
          const newType = c.duration.type === 'rounds' ? 'cd' : 'rounds';
          return {
            ...c,
            duration: {
              type: newType,
              value: newType === 'cd' ? 4 : 1, // Reset to defaults
            },
          };
        }
        return c;
      }),
    }));
  };

  const handleDurationChange = (id, amount) => {
    setCharacter((prev) => ({
      ...prev,
      conditions: prev.conditions.map((c) => {
        if (c.id === id) {
          let newValue = c.duration.value;
          if (c.duration.type === 'rounds') {
            newValue = Math.max(1, c.duration.value + amount); // Min 1
          } else {
            // 'cd'
            const currentIndex = dieSizes.indexOf(c.duration.value);
            const newIndex = Math.max(
              0, // Min index (Cd4)
              Math.min(currentIndex + amount, dieSizes.length - 1) // Max index (Cd20)
            );
            newValue = dieSizes[newIndex];
          }
          return { ...c, duration: { ...c.duration, value: newValue } };
        }
        return c;
      }),
    }));
  };

  const renderConditionItem = (condition, onSelectCallback) => (
    <ItemButton key={condition.Condition} onClick={onSelectCallback}>
      <strong>{condition.Condition}</strong>
      <p>{condition.Effect}</p>
    </ItemButton>
  );

  const displayDuration = (duration) => {
    if (duration.type === 'cd') return `Cd${duration.value}`;
    return `${duration.value} ${duration.value === 1 ? 'Round' : 'Rounds'}`;
  };

  return (
    <TrackerContainer>
      <TrackerHeader>
        <h2>Conditions</h2>
        <Button className='add-btn' onClick={() => setIsModalOpen(true)}>
          +
        </Button>
      </TrackerHeader>
      <ConditionList>
        {(character.conditions || []).map((cond) => (
          <ConditionCard key={cond.id}>
            <CardHeader>
              <ConditionName>{cond.name}</ConditionName>
              <DurationControls>
                <label>Duration:</label>
                <Button className='secondary' onClick={() => handleDurationChange(cond.id, -1)}>
                  -
                </Button>
                <DurationDisplay
                  onClick={() => handleToggleType(cond.id)}
                  title='Click to toggle type (Rounds / Countdown Die)'
                >
                  {displayDuration(cond.duration)}
                </DurationDisplay>
                <Button className='secondary' onClick={() => handleDurationChange(cond.id, 1)}>
                  +
                </Button>
              </DurationControls>
              <DeleteButton
                $isDarkMode={theme === 'dark'}
                onClick={() => handleRemoveCondition(cond.id)}
              >
                <img src={trashIcon} alt='Delete' />
              </DeleteButton>
            </CardHeader>
            <ConditionEffect>{cond.effect}</ConditionEffect>
          </ConditionCard>
        ))}
      </ConditionList>

      <SelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title='Select a Condition'
        items={allConditions}
        onSelect={handleSelectCondition}
        renderItem={renderConditionItem}
        searchKeys={['Condition', 'Effect']}
        customActionSlot={
          <Button
            className='secondary'
            style={{ width: '100%' }}
            onClick={() => {
              setIsModalOpen(false);
              setIsCustomModalOpen(true);
            }}
          >
            + Add Custom Condition
          </Button>
        }
      />
      <CustomConditionModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSave={handleSaveCustom}
      />
    </TrackerContainer>
  );
};
