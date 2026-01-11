import React from 'react';
import styled from 'styled-components';
import { useSystem } from '../../contexts/SystemContext';

const Grid = styled.section`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.lg};

  @media (max-width: 450px) {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    justify-items: center;
    width: 100%; /* Ensure the grid uses the full width */
  }
`;

const StatCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md} 0;
  text-align: center;
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  width: 100px;
  min-height: 100px;

  label {
    font-size: 0.875rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-transform: uppercase;
  }

  input {
    font-size: 2rem;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.text};
    text-align: center;
    width: 100%;
    margin: 4px 0;
    background: none;
    border: none;
    &:focus {
      outline: none;
    }
  }
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.text};
  text-align: center;
  width: 100%;
  margin: 0;
  background: none;
  border: none;
`;

export const SecondaryStats = ({ systemConfig, character, setCharacter }) => {
  const { calculations } = useSystem();
  if (!character || !character.secondaryStats) {
    // Optionally return null or a loading indicator
    return 0; // Or <Grid>Loading stats...</Grid>
  }
  const { secondaryStats: stats } = character;

  const handleStatChange = (id, value) => {
    // Ensure value is parsed correctly, handle potential NaN
    const parsedValue = parseInt(value, 10);
    const finalValue = isNaN(parsedValue) ? 0 : parsedValue; // Default to 0 if input is bad

    setCharacter((prevCharacter) => ({
      ...prevCharacter,
      secondaryStats: {
        ...prevCharacter.secondaryStats,
        [id]: finalValue,
      },
    }));
  };

  return (
    <Grid>
      {(systemConfig?.resources?.secondaryStats || []).map((stat) => {
        const calculatedValue = calculations?.calculateSecondaryStat
          ? calculations.calculateSecondaryStat(stat.id, character)
          : null;

        return (
          <StatCard key={stat.id}>
            <label>{stat.label}</label>
            {calculatedValue !== null ? (
              <StatValue>{calculatedValue}</StatValue>
            ) : (
              <input
                type='text'
                inputMode='numeric'
                value={stats[stat.id] ?? 0}
                onChange={(e) => handleStatChange(stat.id, e.target.value)}
              />
            )}
          </StatCard>
        );
      })}
    </Grid>
  );
};
