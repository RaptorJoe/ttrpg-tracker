import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Input } from '../../components/forms/Input';
import { useSystem } from '../../contexts/SystemContext';

const Card = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md};
  text-align: center;
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-basis: 100px;
`;

const AttributeName = styled.h2`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0;
`;

const ScoreInput = styled.input`
  position: relative;
  font-size: 2.5rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.text};
  text-align: center;
  width: 100%;

  /* Make the input invisible until focused */
  background: none;
  border: none;
  padding: 0;

  &:focus {
    outline: none;
    background-color: ${({ theme }) => theme.colors.background};
  }
`;

const ModifierDisplay = styled.div`
  font-size: 1.25rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.primary};
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 50%;
  width: 40px;
  height: 40px;
  line-height: 40px; /* Vertically center the text */
  margin: 0 auto; /* Horizontally center the circle */
`;

export const AttributeCard = ({ attribute, score, onScoreChange }) => {
  const { systemConfig, calculations } = useSystem();
  const [internalScore, setInternalScore] = useState(score ?? '');

  useEffect(() => {
    setInternalScore(score ?? '');
  }, [score]);

  const modifier = systemConfig.hasModifiers
    ? calculations.calculateModifier(parseInt(score, 10))
    : null;
  const modifierDisplay = modifier !== null ? (modifier > 0 ? `+${modifier}` : modifier) : null;

  const handleBlur = (e) => {
    const scoreAsInt = parseInt(internalScore, 10);
    const min = attribute.min;
    const max = attribute.max;

    if (isNaN(scoreAsInt) || scoreAsInt < min) {
      onScoreChange(attribute.id, min);
    } else if (scoreAsInt > max) {
      onScoreChange(attribute.id, max);
    } else {
      onScoreChange(attribute.id, scoreAsInt); // Save the valid number
    }
  };

  return (
    <Card>
      <AttributeName>{attribute.shortName}</AttributeName>
      <ScoreInput
        type='text' // <-- Use text
        min={attribute.min}
        max={attribute.max}
        value={internalScore}
        onChange={(e) => setInternalScore(e.target.value)} // <-- Update internal state
        onBlur={handleBlur} // <-- Parse/validate on blur
      />
      {modifierDisplay !== null && <ModifierDisplay>{modifierDisplay}</ModifierDisplay>}
    </Card>
  );
};
