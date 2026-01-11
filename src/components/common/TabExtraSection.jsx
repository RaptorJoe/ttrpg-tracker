import React from 'react';
import styled from 'styled-components';

// --- MODIFIED: Use flexbox ---
const TabExtraContainer = styled.section`
  display: flex; /* 1. Use flex */
  justify-content: space-between; /* 2. Push items apart */
  align-items: center;
  flex-wrap: wrap; /* Allow stacking on small screens */
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

// --- NEW: Wrapper for the info boxes ---
const InfoBoxWrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  flex-grow: 1; /* Allows info boxes to fill space */
`;

const InfoBox = styled.div`
  text-align: center;

  h4 {
    margin: 0 0 4px 0;
    font-size: 0.85em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-transform: uppercase;
  }

  span {
    font-size: 1.5em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.primary};
  }
`;

/**
 * Renders a modular "extra" section at the top of a tab, based on systemConfig.
 */
export const TabExtraSection = ({
  sectionConfig,
  character,
  systemConfig,
  calculations,
  actionSlot,
}) => {
  // If there's no config for this tab, render nothing
  if (!sectionConfig || sectionConfig.length === 0) {
    return null;
  }

  const getCalculatedValue = (extra) => {
    return calculations.calculateTabExtra
      ? calculations.calculateTabExtra(extra.id, character, systemConfig)
      : 'N/A';
  };

  return (
    <TabExtraContainer>
      <InfoBoxWrapper>
        {sectionConfig.map((extra) => {
          if (extra.type === 'infoBox') {
            return (
              <InfoBox key={extra.id}>
                <h4>{extra.label}</h4>
                <span>{getCalculatedValue(extra)}</span>
              </InfoBox>
            );
          }
          return null;
        })}
      </InfoBoxWrapper>
      {actionSlot && <div>{actionSlot}</div>}
    </TabExtraContainer>
  );
};
