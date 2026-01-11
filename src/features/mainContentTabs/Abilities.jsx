import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { ItemCard } from '../../components/common/ItemCard';
import { Button } from '../../components/forms/Button';
import { SectionHeader } from '../../components/layout/SectionHeader';
import { SelectionModal } from '../../components/common/SelectionModal';
import {
  ItemButton,
  ItemButtonHeader,
  CategoryTags,
  CategoryTag,
} from '../../components/common/ItemButton';
import { TabExtraSection } from '../../components/common/TabExtraSection';

const AbilitiesContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const AbilitiesHeader = styled(SectionHeader)`
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.md};
`;

const FilterTabs = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
  flex-wrap: wrap;
`;

const FilterTabButton = styled.button`
  background: ${({ theme, $isActive }) => ($isActive ? theme.colors.surface : 'transparent')};
  border: 1px solid
    ${({ theme, $isActive }) => ($isActive ? theme.colors.primary : theme.colors.border)};
  color: ${({ theme, $isActive }) =>
    $isActive ? theme.colors.primary : theme.colors.textSecondary};
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.md};
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surface};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Abilities = ({ systemConfig, character, calculations, setCharacter }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterTab, setFilterTab] = useState('All');
  const { abilities } = character;
  const sectionConfig = systemConfig.tabExtras?.abilities || [];

  // --- NEW: Dynamic Labels ---
  // Default to generic terms if systemConfig doesn't specify
  const labels = systemConfig.abilities?.labels || {
    ancestry: 'Ancestry',
    class: 'Class',
    manual: 'General',
  };

  // Build tabs using the configured labels
  const tabs = ['All', labels.ancestry, labels.class, labels.manual];

  const handleAddCustomAbility = () => {
    const newAbility = {
      id: Date.now(),
      name: 'New Ability',
      description: '',
      traits: {},
      source: 'manual',
      categories: [],
      selection: null,
    };
    setCharacter((prev) => ({ ...prev, abilities: [...(prev.abilities || []), newAbility] }));
    setIsModalOpen(false);
  };

  const handleSelectAbility = (selectedReference) => {
    const refSource =
      systemConfig.referenceData.perks?.items || systemConfig.referenceData.abilities?.items || [];
    const fullData = refSource.find((p) => p.name === selectedReference.name) || selectedReference;

    const newAbility = {
      ...fullData,
      id: Date.now(),
      source: 'manual',
      traits: {},
      ...(calculations.initializeSelection ? calculations.initializeSelection(fullData) : {}),
    };

    delete newAbility.reqString;
    delete newAbility.isSatisfied;

    setCharacter((prev) => ({ ...prev, abilities: [...(prev.abilities || []), newAbility] }));
    setIsModalOpen(false);
  };

  const processedModalItems = useMemo(() => {
    if (!isModalOpen) return [];

    const perks = systemConfig.referenceData.perks?.items || [];
    const genericAbilities = systemConfig.referenceData.abilities?.items || [];
    const allItems = [...perks, ...genericAbilities];

    const processed = allItems.map((item) => ({
      ...item,
      reqString: calculations.formatPerkRequirements
        ? calculations.formatPerkRequirements(item)
        : '',
      isSatisfied: calculations.checkPerkRequirements
        ? calculations.checkPerkRequirements(item, character, systemConfig)
        : true,
    }));

    processed.sort((a, b) => {
      if (a.isSatisfied && !b.isSatisfied) return -1;
      if (!a.isSatisfied && b.isSatisfied) return 1;
      return a.name.localeCompare(b.name);
    });

    return processed;
  }, [systemConfig, character, calculations, isModalOpen]);

  const renderModalItem = (item, onSelectCallback, index) => {
    const categories = item.categories || [];
    return (
      <ItemButton
        key={`${item.name}-${index}`}
        onClick={onSelectCallback}
        $isSatisfied={item.isSatisfied}
        disabled={!item.isSatisfied}
      >
        <ItemButtonHeader>
          <strong>{item.name}</strong>
          <CategoryTags>
            {categories.map((cat) => (
              <CategoryTag key={cat}>{cat}</CategoryTag>
            ))}
          </CategoryTags>
        </ItemButtonHeader>
        {item.reqString && <span className='req-string'>{item.reqString}</span>}
        <p>{item.desc || item.description}</p>
      </ItemButton>
    );
  };

  const handleUpdateAbility = (abilityId, updatedAbility) => {
    const newAbilities = abilities.map((ability) =>
      ability.id === abilityId ? updatedAbility : ability
    );
    setCharacter((prev) => ({ ...prev, abilities: newAbilities }));
  };

  const handleDeleteAbility = (abilityId) => {
    const abilityToDelete = abilities.find((a) => a.id === abilityId);
    if (!abilityToDelete) return;

    if (calculations.onAbilityRemove) {
      const updatedCharacter = calculations.onAbilityRemove(
        abilityToDelete,
        character,
        systemConfig
      );
      setCharacter(updatedCharacter);
    } else {
      const newAbilities = abilities.filter((a) => a.id !== abilityId);
      setCharacter((prev) => ({ ...prev, abilities: newAbilities }));
    }
  };

  const filteredAndSortedAbilities = useMemo(() => {
    const filtered = (abilities || []).filter((ability) => {
      if (!ability) return false;
      if (filterTab === 'All') return true;

      // Match the clicked tab label to the internal source
      if (filterTab === labels.ancestry) return ability.source === 'ancestry';
      if (filterTab === labels.class) return ability.source === 'class';
      if (filterTab === labels.manual) return ability.source === 'manual' || !ability.source;

      return true;
    });

    return filtered.sort((a, b) => {
      const aIsManual = a.source === 'manual' || !a.source;
      const bIsManual = b.source === 'manual' || !b.source;
      if (aIsManual && !bIsManual) return -1;
      if (!aIsManual && bIsManual) return 1;

      if (a.source === 'class' && b.source === 'ancestry') return -1;
      if (a.source === 'ancestry' && b.source === 'class') return 1;

      if (a.level && b.level) {
        return a.level - b.level;
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [abilities, filterTab, labels]);

  // Helper to determine display type for card
  const getAbilityTypeLabel = (ability) => {
    if (ability.source === 'ancestry') return labels.ancestry;
    if (ability.source === 'class') return labels.class;
    return labels.manual;
  };

  return (
    <div>
      <TabExtraSection
        sectionConfig={sectionConfig}
        character={character}
        systemConfig={systemConfig}
        calculations={calculations}
      />
      <AbilitiesHeader>
        <FilterTabs>
          {tabs.map((tab) => (
            <FilterTabButton
              key={tab}
              $isActive={filterTab === tab}
              onClick={() => setFilterTab(tab)}
            >
              {tab}
            </FilterTabButton>
          ))}
        </FilterTabs>
        <Button onClick={() => setIsModalOpen(true)}>+ Add {labels.manual}</Button>
      </AbilitiesHeader>
      <AbilitiesContainer>
        {filteredAndSortedAbilities.map((ability) => (
          <ItemCard
            key={ability.id}
            item={ability}
            itemType={getAbilityTypeLabel(ability)}
            traitsConfig={systemConfig.abilities.abilityTraits}
            onUpdate={(updatedAbility) => handleUpdateAbility(ability.id, updatedAbility)}
            onDelete={() => handleDeleteAbility(ability.id)}
            systemConfig={systemConfig}
            isEditable={ability.source === 'manual' || !ability.source}
          />
        ))}
      </AbilitiesContainer>
      <SelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Add ${labels.manual}`}
        items={processedModalItems}
        onSelect={handleSelectAbility}
        renderItem={renderModalItem}
        searchKeys={['name', 'desc', 'reqString']}
        filterConfig={[{ key: 'categories', label: 'Category', isArray: true }]}
        customActionSlot={
          <Button onClick={handleAddCustomAbility} className='secondary' style={{ width: '100%' }}>
            + Add Custom Blank {labels.manual}
          </Button>
        }
      />
    </div>
  );
};
