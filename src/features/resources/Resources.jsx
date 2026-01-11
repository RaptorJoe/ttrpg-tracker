import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useSystem } from '../../contexts/SystemContext';

const Grid = styled.section`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around; /* Changed to center for better alignment on wrap */
  //gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ResourceCard = styled.div`
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.md};

  /* Use flex-basis for responsive width */
  flex-grow: 1;
  flex-basis: 180px; /* Base size, allows 3-4 cards on a medium screen */
  max-width: 220px; /* Prevent cards from getting too large on wide screens */

  display: flex;
  flex-direction: column;
  border-radius: 8px; /* Added for consistency */

  /* Media query for smaller screens */
  @media (max-width: 690px) {
    flex-basis: 200px; /* Allow cards to be a bit smaller */
    padding: ${({ theme }) => theme.spacing.sm};
  }

  @media (max-width: 450px) {
    flex-basis: 100px; /* Even smaller for mobile */
  }
`;

const ResourceLabel = styled.h2`
  text-align: center;
  font-weight: bold;
  margin: 0;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MainDisplay = styled.div`
  display: grid; /* Use Grid for precise column control */
  grid-template-columns: 1fr auto; /* Create two columns */
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  flex-grow: 1;
`;

const ValueContainer = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
`;

const CurrentValue = styled.div`
  position: relative;
  font-size: 4rem; /* Base font size */
  font-weight: bold;
  line-height: 1;
  text-align: right;
  min-width: 70px;

  /* Responsive font size */
  @media (max-width: 690px) {
    font-size: 3.5rem;
    left: 0px;
    min-width: 60px;
  }
  @media (max-width: 450px) {
    font-size: 3rem;
    text-align: center;
    left: 5px;
    bottom: 10px;
    min-width: 50px;
  }
`;

const MaxValueContainer = styled.div`
  display: flex;
  position: absolute;
  bottom: -5px;
  right: 0px;
  font-size: 1.2rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.textSecondary};

  // @media (max-width: 690px) {
  //   left: 0px;
  //   min-width: 60px;
  // }
  @media (max-width: 450px) {
    bottom: -20px;
    left: 15px;
  }
  input {
    width: 35px;
    margin-left: -4px;
    text-align: left;
    font-size: 1.25rem;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};

    /* --- CORE STYLE CHANGES --- */
    background: transparent;
    border: 1px solid transparent; /* Invisible border to maintain layout */
    border-radius: 4px;
    padding: 4px;

    &:hover {
      border-color: ${({ theme }) => theme.colors.border}; /* Show border on hover */
    }

    &:focus {
      outline: none;
      background-color: ${({ theme }) => theme.colors.surface};
      border-color: ${({ theme }) => theme.colors.primary}; /* Highlight on focus */
    }

    /* Apply override color, but allow focus/hover to take priority */
    ${({ $isOverridden }) =>
      $isOverridden &&
      `
            color: #F39C12;
            &:not(:focus):hover {
                border-color: #F39C12;
            }
        `}
  }
`;

const ResetButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  margin-left: -5px;
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const ModButtons = styled.div`
  position: relative;
  right: 0px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  button {
    background-color: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.text};
    border-radius: 4px;
    width: 30px;
    height: 30px;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    &:hover {
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }
`;

const ProgressTrack = styled.div`
  grid-area: progress;
  height: 12px;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 6px;
  overflow: hidden;
  margin-top: 0.5rem;
`;

const ProgressFill = styled.div`
  height: 100%;
  border-radius: 6px;
  transition: width 0.3s ease-in-out;
`;

const MaxInput = ({ value, onValidate }) => {
  // Use nullish coalescing to show empty string for null/undefined
  const [internalMax, setInternalMax] = useState(value ?? '');

  useEffect(() => {
    setInternalMax(value ?? '');
  }, [value]);

  const handleBlur = () => {
    const val = parseInt(internalMax, 10);
    // Pass both the parsed value AND the raw string value
    onValidate(val, internalMax);
  };

  return (
    <input
      type='text'
      value={internalMax}
      onChange={(e) => setInternalMax(e.target.value)}
      onBlur={handleBlur}
    />
  );
};

export const Resources = ({ systemConfig, character, setCharacter }) => {
  const { calculations } = useSystem();
  const { resources: resourceData } = character;
  const visibleResources = calculations?.getFilteredResources
    ? calculations.getFilteredResources(character, systemConfig, calculations)
    : systemConfig.resources.primaryResources || [];

  const handleUpdate = (id, field, value) => {
    setCharacter((prevCharacter) => ({
      ...prevCharacter,
      resources: {
        ...prevCharacter.resources,
        [id]: { ...(prevCharacter.resources[id] || {}), [field]: value },
      },
    }));
  };

  const handleIncrement = (id, amount, calculatedMax) => {
    const current = resourceData[id]?.current || 0;

    // Check if a max value exists (either calculated or stored)
    const storedMax = resourceData[id]?.max;
    const hasStoredMax = storedMax !== null && storedMax !== undefined && storedMax !== '';
    const hasMax = calculatedMax !== null || hasStoredMax;
    const finalMax = calculatedMax !== null ? calculatedMax : hasStoredMax ? storedMax : null;

    // Start with the base increment/decrement (min 0)
    let newValue = Math.max(0, current + amount);

    // *Only* apply the max if it exists
    if (hasMax) {
      newValue = Math.min(newValue, finalMax);
    }

    handleUpdate(id, 'current', newValue);
  };

  const handleResetMax = (resId) => {
    const calculatedMax = calculations.calculateMaxResource(resId, character, systemConfig);
    if (calculatedMax !== null) {
      handleUpdate(resId, 'max', calculatedMax);
    }
  };

  const handleMaxValidation = (resId, parsedValue, rawValue) => {
    // If user cleared the input, set max to null
    if (rawValue.trim() === '') {
      handleUpdate(resId, 'max', null);
      return;
    }

    const calculatedMax = calculations?.calculateMaxResource
      ? calculations.calculateMaxResource(resId, character, systemConfig)
      : null;
    if (isNaN(parsedValue) || parsedValue < 0) {
      handleUpdate(resId, 'max', calculatedMax ?? 10);
    } else {
      handleUpdate(resId, 'max', parsedValue);
    }
  };

  return (
    <Grid>
      {visibleResources.map((res) => {
        const current = resourceData[res.id]?.current || 0;
        const storedMax = resourceData[res.id]?.max;

        const calculatedMax = calculations?.calculateMaxResource
          ? calculations.calculateMaxResource(res.id, character, systemConfig)
          : null;

        // Check if a max is stored (is not null, undefined, or "")
        const hasStoredMax = storedMax !== null && storedMax !== undefined && storedMax !== '';
        // A resource has a max if it's calculated OR stored
        const hasMax = calculatedMax !== null || hasStoredMax;

        // Use calculated max if it exists, otherwise use stored max (which could be null)
        const finalMax = calculatedMax !== null ? calculatedMax : hasStoredMax ? storedMax : null;

        // An override only happens if there's a calculated max AND a *different* stored max
        const isOverridden = calculatedMax !== null && hasStoredMax && storedMax !== calculatedMax;

        let percentage = 0;
        if (hasMax) {
          percentage = finalMax > 0 ? (current / finalMax) * 100 : 0;
        } else {
          // Rule for max-less: 100% if > 0, 0% if 0
          percentage = current > 0 ? 100 : 0;
        }
        return (
          <ResourceCard key={res.id}>
            <ResourceLabel>{res.label}</ResourceLabel>
            <MainDisplay>
              <ValueContainer>
                <CurrentValue>{current}</CurrentValue>
                {hasMax && (
                  <MaxValueContainer $isOverridden={isOverridden}>
                    <span>/</span>
                    <MaxInput
                      value={finalMax} // Pass the finalMax (which could be null)
                      onValidate={(parsedValue, rawValue) =>
                        handleMaxValidation(res.id, parsedValue, rawValue)
                      }
                    />
                    {isOverridden && (
                      <ResetButton
                        title={`Reset to calculated value (${calculatedMax})`}
                        onClick={() => handleResetMax(res.id)}
                      >
                        ↺
                      </ResetButton>
                    )}
                  </MaxValueContainer>
                )}
              </ValueContainer>
              <ModButtons>
                <button onClick={() => handleIncrement(res.id, 1, calculatedMax)}>+</button>
                <button onClick={() => handleIncrement(res.id, -1, calculatedMax)}>−</button>{' '}
              </ModButtons>
            </MainDisplay>
            <ProgressTrack>
              <ProgressFill style={{ width: `${percentage}%`, backgroundColor: res.color }} />
            </ProgressTrack>
          </ResourceCard>
        );
      })}
    </Grid>
  );
};
