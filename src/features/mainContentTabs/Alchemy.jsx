import React, { useState } from 'react';
import styled from 'styled-components';
import { ItemCard } from '../../components/common/ItemCard';
import { Button } from '../../components/forms/Button';
import { SectionHeader } from '../../components/layout/SectionHeader';
import { SelectionModal } from '../../components/common/SelectionModal';
import { ItemButton } from '../../components/common/ItemButton';

const AlchemyContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;
const PlaceholderButton = styled(Button)`
  width: 100%; /* Make button fill the card space */
  background-color: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textSecondary};
  border: 2px dashed ${({ theme }) => theme.colors.border};
  text-align: center;
  font-style: italic;
  padding: ${({ theme }) => theme.spacing.lg}; /* Make it taller */

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
    opacity: 1; /* Override default button hover opacity */
    background-color: ${({ theme }) => theme.colors.background};
  }
`;

export const Alchemy = ({
  systemConfig,
  character,
  alchemyItems,
  setCharacter,
  calculations,
  onAddAlchemyClick,
}) => {
  const handleUpdateItem = (index, updatedItem) => {
    const newItems = [...alchemyItems];
    newItems[index] = updatedItem;
    setCharacter((prev) => ({ ...prev, alchemy: newItems }));
  };

  const handleDeleteItem = (index) => {
    setCharacter((prev) => ({ ...prev, alchemy: prev.alchemy.filter((_, i) => i !== index) }));
  };
  const formulaeKnown =
    calculations.calculateTabExtra('formulaeKnown', character, systemConfig) || 0;
  const currentFormulaCount = (alchemyItems || []).length;

  const placeholders = [];
  if (currentFormulaCount < formulaeKnown) {
    for (let i = currentFormulaCount + 1; i <= formulaeKnown; i++) {
      placeholders.push(i);
    }
  }
  return (
    <div>
      <AlchemyContainer>
        {(alchemyItems || []).map((item, index) => (
          <ItemCard
            key={item.id}
            item={item}
            itemType='Formula'
            // Use the config for alchemy traits
            traitsConfig={systemConfig.alchemy.alchemyTraits}
            onUpdate={(updatedItem) => handleUpdateItem(index, updatedItem)}
            onDelete={() => handleDeleteItem(index)}
            systemConfig={systemConfig}
          />
        ))}
        {placeholders.map((index) => (
          <PlaceholderButton key={index} onClick={onAddAlchemyClick}>
            + Add Formula ({index} of {formulaeKnown})
          </PlaceholderButton>
        ))}
      </AlchemyContainer>
    </div>
  );
};
