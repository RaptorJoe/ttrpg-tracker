import React from 'react';
import styled from 'styled-components';
import { Button } from '../../components/forms/Button'; // Assuming you have this, or use a generic button

const Card = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  min-height: 48px; /* Ensure consistent height */

  @media (max-width: 450px) {
    padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  }
`;

const SkillInfo = styled.div`
  span {
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-left: ${({ theme }) => theme.spacing.sm};
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const RankDisplay = styled.div`
  min-width: 30px;
  text-align: center;
  font-size: 1.5rem;
  font-weight: bold;
  //color: ${({ theme }) => theme.colors.primary};

  @media (max-width: 650px) {
    min-width: 24px;
    font-size: 1.25rem;
  }
`;

const Checkbox = styled.input`
  width: 20px;
  height: 20px;
  cursor: pointer;
`;

export const SkillCard = ({
  skill,
  skillData,
  onUpdate,
  systemConfig,
  calculatedRank,
  attributeLabel, // Passed pre-calculated from parent
  isLocked = false,
  customActions, // Array of components/buttons to render
}) => {
  const showProficiency = systemConfig.skills?.allowProficiency ?? false;
  const showRank = systemConfig.skills?.allowSkillRanks ?? false;

  // Optional: Allow system to define a roll function/button
  const handleRoll = () => {
    // Future: Implement generic roll logic via callback
    console.log(`Rolling ${skill.name}`);
  };

  return (
    <Card>
      <Controls>
        {showProficiency && (
          <Checkbox
            type='checkbox'
            checked={skillData?.proficient || false}
            onChange={(e) => onUpdate(skill.id, 'proficient', e.target.checked)}
            disabled={isLocked}
            title={isLocked ? 'Proficiency locked by Class or Origin' : 'Toggle Proficiency'}
          />
        )}
        {showRank && <RankDisplay>{calculatedRank}</RankDisplay>}
      </Controls>

      <SkillInfo>
        <strong>{skill.name}</strong>
        {attributeLabel && <span className='sub-text'>({attributeLabel})</span>}
      </SkillInfo>

      {/* Placeholder for future action buttons (like a d20 icon) */}
      {customActions && <div style={{ marginLeft: '8px' }}>{customActions}</div>}
    </Card>
  );
};
