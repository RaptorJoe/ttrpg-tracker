import React, { useState, useMemo, useEffect } from 'react';
import styled from 'styled-components';
import { Button } from '../../components/forms/Button';
import { ItemCard } from '../../components/common/ItemCard';

const SpellsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;
const PlaceholderCardWrapper = styled.div`
  display: flex; /* To align button if needed, though button fills width */
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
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

export const Spells = ({
  systemConfig,
  character,
  calculations,
  setCharacter,
  onAddSpellClick,
}) => {
  const { spells } = character;
  const spellsKnown = calculations.calculateTabExtra
    ? calculations.calculateTabExtra('spellsKnown', character, systemConfig)
    : 0;
  const knownSpellCount = spells?.length || 0;

  // 2. Get the names of mandated spells (e.g. ['Polymorph'])
  const mandatedSpellNames = useMemo(
    () => calculations.getMandatedSpells(character.header.class),
    [character.header.class, calculations]
  );

  // 3. Construct full spell objects for the mandated spells using Reference Data
  const mandatedSpellsData = useMemo(() => {
    if (!mandatedSpellNames.length || !systemConfig.referenceData?.spells?.items) return [];

    return mandatedSpellNames.map((name) => {
      // Find details in vagabond.js config
      const refData = systemConfig.referenceData.spells.items.find((s) => s.name === name);

      // Return a constructed spell object
      return {
        id: `mandated-${name}`,
        name: name,
        desc: refData?.desc || 'Description not found in reference data.',
        traits: {
          dmgType: { value: refData?.damage_type || '' },
          crit: { value: refData?.crit || '' },
        },
        isMandated: true,
      };
    });
  }, [mandatedSpellNames, systemConfig.referenceData]);

  const handleUpdateSpell = (index, updatedSpell) => {
    const newSpells = [...spells];
    newSpells[index] = updatedSpell;
    setCharacter((prev) => ({ ...prev, spells: newSpells }));
  };

  const handleDeleteSpell = (index) => {
    setCharacter((prev) => ({ ...prev, spells: prev.spells.filter((_, i) => i !== index) }));
  };

  const mandatedCount = mandatedSpellsData.length;
  const placeholderCount = Math.max(0, spellsKnown - knownSpellCount - mandatedCount);

  return (
    <div>
      <SpellsContainer>
        {mandatedSpellsData.length > 0 && (
          <>
            {mandatedSpellsData.map((spell) => (
              <ItemCard
                key={spell.id}
                item={spell}
                itemType='Spell'
                traitsConfig={systemConfig.spells.spellTraits}
                systemConfig={systemConfig}
                // These cannot be edited or deleted
                isEditable={false}
                // No-op functions in case ItemCard tries to call them
                onUpdate={() => {}}
                onDelete={() => {}}
              />
            ))}
          </>
        )}
        {(spells || []).map((spell, index) => {
          // Optional: If user accidentally added a mandated spell manually,
          // you could hide it here using a filter, but showing it allows them to delete the duplicate.
          return (
            <ItemCard
              key={spell.id || index}
              item={spell}
              itemType='Spell'
              traitsConfig={systemConfig.spells.spellTraits}
              onUpdate={(updatedSpell) => handleUpdateSpell(index, updatedSpell)}
              onDelete={() => handleDeleteSpell(index)}
              systemConfig={systemConfig}
              isEditable={true}
            />
          );
        })}

        {/* SECTION C: EMPTY SLOTS */}
        {spellsKnown > 0 &&
          Array.from({ length: placeholderCount }).map((_, index) => {
            // Calculate correct spell number (Mandated + User Existing + Current Placeholder Index + 1)
            const currentSpellNumber = mandatedCount + knownSpellCount + index + 1;

            return (
              <PlaceholderCardWrapper key={`placeholder-${index}`}>
                <PlaceholderButton onClick={onAddSpellClick}>
                  Add Spell ({currentSpellNumber} of {spellsKnown})
                </PlaceholderButton>
              </PlaceholderCardWrapper>
            );
          })}
      </SpellsContainer>
    </div>
  );
};
