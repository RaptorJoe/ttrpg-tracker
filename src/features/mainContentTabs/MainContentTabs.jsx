import React, { useState } from 'react';
import { Tabs, Tab } from '../../components/tabs/Tabs';
import { Button } from '../../components/forms/Button';
import { ItemButton } from '../../components/common/ItemButton';
import { useSystem } from '../../contexts/SystemContext';
import { Skills } from './Skills';
import { Combat } from './Combat';
import { Inventory } from './Inventory';
import { Spells } from './Spells';
import { Alchemy } from './Alchemy';
import { Abilities } from './Abilities';
import { Companion } from './Companion';
import { Notes } from './Notes';
import { TabExtraSection } from '../../components/common/TabExtraSection';
import { SpellCastingModal } from './SpellCastingModal';
import { SelectionModal } from '../../components/common/SelectionModal';

export const MainContentTabs = ({ systemConfig, character, setCharacter }) => {
  const { calculations } = useSystem();
  const [isCastingModalOpen, setIsCastingModalOpen] = useState(false);
  const [isAddSpellModalOpen, setIsAddSpellModalOpen] = useState(false);
  const [isAddAlchemyModalOpen, setIsAddAlchemyModalOpen] = useState(false);

  const parseCost = (valueString) => {
    if (!valueString || typeof valueString !== 'string') return 0;

    // Get rates (e.g., gp=10000, sp=100, cp=1)
    const currencies = systemConfig.inventory.currencies || [];
    const goldRate = currencies.find((c) => c.id === 'gp')?.exchange || 0;
    const silverRate = currencies.find((c) => c.id === 'sp')?.exchange || 0;
    const copperRate = currencies.find((c) => c.id === 'cp')?.exchange || 1;

    let totalCopper = 0;
    const gMatch = valueString.match(/(\d+)g/);
    const sMatch = valueString.match(/(\d+)s/);
    const cMatch = valueString.match(/(\d+)c/);

    if (gMatch && goldRate) totalCopper += parseInt(gMatch[1], 10) * goldRate;
    if (sMatch && silverRate) totalCopper += parseInt(sMatch[1], 10) * silverRate;
    if (cMatch && copperRate) totalCopper += parseInt(cMatch[1], 10) * copperRate;

    // Handle plain numbers as silver (default)
    if (!gMatch && !sMatch && !cMatch && !isNaN(parseFloat(valueString))) {
      totalCopper += parseFloat(valueString) * silverRate;
    }

    return totalCopper;
  };

  const getExtraConfig = (tabLabel) => {
    return systemConfig.tabExtras?.[tabLabel.toLowerCase()] || [];
  };
  // --- SPELLS
  const handleCastSpell = (cost, isOvercharged) => {
    const currentMana = character.resources.mp?.current || 0;
    const newMana = Math.max(0, currentMana - cost);

    setCharacter((prev) => {
      let newFatigue = prev.secondaryStats.fatigue || 0;
      if (isOvercharged) {
        newFatigue += 2;
      }

      return {
        ...prev,
        resources: {
          ...prev.resources,
          mp: { ...prev.resources.mp, current: newMana },
        },
        secondaryStats: {
          ...prev.secondaryStats,
          fatigue: newFatigue,
        },
      };
    });
  };

  const handleAddSpellClick = () => {
    setIsAddSpellModalOpen(true);
  };

  const handleAddCustomSpell = () => {
    const newSpell = { id: Date.now(), name: 'New Spell', description: '', traits: {} };
    setCharacter((prev) => ({ ...prev, spells: [...(prev.spells || []), newSpell] }));
    setIsAddSpellModalOpen(false); // Close modal
  };

  const handleSelectSpell = (spell) => {
    const newSpell = {
      id: Date.now(),
      name: spell.name,
      description: spell.desc,
      // Pre-populate the traits based on the spell data
      traits: {
        dmgType: { value: spell.damage_type || '' },
        crit: { value: spell.crit || '' },
      },
    };
    setCharacter((prev) => ({ ...prev, spells: [...(prev.spells || []), newSpell] }));
    setIsAddSpellModalOpen(false); // Close modal
  };

  const renderSpellItem = (spell, onSelectCallback, index) => {
    // Build the info string for damage type and crit
    let infoParts = [];
    if (spell.damage_type && spell.damage_type !== '-')
      infoParts.push(`Type: ${spell.damage_type}`);
    if (spell.crit) infoParts.push(`Crit: ${spell.crit}`);

    return (
      <ItemButton key={`${spell.name}-${index}`} onClick={onSelectCallback}>
        <strong>{spell.name}</strong>
        {/* Display the info string if it's not empty */}
        {infoParts.length > 0 && <span>{infoParts.join(' | ')}</span>}
        <p>{spell.desc}</p>
      </ItemButton>
    );
  };

  // --- ALCHEMY
  const handleAddAlchemyClick = () => setIsAddAlchemyModalOpen(true);
  const handleAddCustomAlchemy = () => {
    const newItem = {
      id: Date.now(),
      name: 'New Formula',
      description: '',
      traits: {
        type: { value: 'Custom' },
        value: { value: '' },
        slots: { value: 1 },
      },
    };
    setCharacter((prev) => ({ ...prev, alchemy: [newItem, ...(prev.alchemy || [])] }));
    setIsAddAlchemyModalOpen(false);
  };

  const handleSelectAlchemy = (item) => {
    const newItem = {
      id: Date.now(),
      name: item.Item,
      description: item.Effect,
      traits: {
        type: { value: item.type || '' },
        value: { value: item.Value || '' },
        slots: { value: 1 },
      },
    };
    setCharacter((prev) => ({ ...prev, alchemy: [newItem, ...(prev.alchemy || [])] }));
    setIsAddAlchemyModalOpen(false);
  };

  const renderAlchemyItem = (item, onSelectCallback, index) => (
    <ItemButton key={`${item.Item}-${index}`} onClick={onSelectCallback}>
      <strong>{item.Item}</strong>
      {/* --- MODIFIED: Show Type and Value --- */}
      <span style={{ fontSize: '0.9em', color: '#95A5A6', fontWeight: 'bold' }}>
        {item.type} | {item.Value}
      </span>
      <p>{item.Effect}</p>
    </ItemButton>
  );

  // --- TABS GENERAL
  const renderTabContent = (tab) => {
    const extraConfig = getExtraConfig(tab.label);

    // This component will be passed into each tab
    const extraSection = (
      <TabExtraSection
        sectionConfig={extraConfig}
        character={character}
        systemConfig={systemConfig}
        calculations={calculations}
        // --- Conditionally add action buttons ---
        actionSlot={
          tab.id === 'spells' ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                alignItems: 'stretch',
              }}
            >
              <Button className='secondary' onClick={() => setIsCastingModalOpen(true)}>
                Cast Spell
              </Button>
              <Button onClick={handleAddSpellClick}>+ Add Spell</Button>
            </div>
          ) : tab.id === 'alchemy' ? ( // <-- 3. NEW: Add button for Alchemy
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                alignItems: 'stretch',
              }}
            >
              <Button onClick={handleAddAlchemyClick}>+ Add Formula</Button>
            </div>
          ) : null
        }
      />
    );

    // --- Switch statement to render the correct component ---
    switch (tab.id) {
      case 'skills':
        return (
          <>
            {/* <TabExtraSection {...extraSection.props} /> */}
            <Skills
              {...(Skills.propTypes || {})}
              systemConfig={systemConfig}
              setCharacter={setCharacter}
              character={character}
              calculations={calculations}
            />
          </>
        );
      case 'combat':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Combat
              {...(Combat.propTypes || {})}
              systemConfig={systemConfig}
              character={character}
              setCharacter={setCharacter}
              calculations={calculations}
            />
          </>
        );
      case 'inventory':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Inventory
              {...(Inventory.propTypes || {})}
              systemConfig={systemConfig}
              character={character}
              setCharacter={setCharacter}
              calculations={calculations}
            />
          </>
        );
      case 'spells':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Spells
              {...(Spells.propTypes || {})}
              systemConfig={systemConfig}
              setCharacter={setCharacter}
              character={character}
              calculations={calculations}
              onAddSpellClick={handleAddSpellClick}
            />
          </>
        );
      case 'alchemy':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Alchemy
              {...(Alchemy.propTypes || {})}
              systemConfig={systemConfig}
              character={character}
              alchemyItems={character.alchemy}
              setCharacter={setCharacter}
              calculations={calculations}
              onAddAlchemyClick={handleAddAlchemyClick}
            />
          </>
        );
      case 'abilities':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Abilities
              {...(Abilities.propTypes || {})}
              systemConfig={systemConfig}
              setCharacter={setCharacter}
              character={character}
              calculations={calculations}
            />
          </>
        );
      case 'companion':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Companion
              {...(Companion.propTypes || {})}
              systemConfig={systemConfig}
              character={character}
              setCharacter={setCharacter}
              calculations={calculations}
            />
          </>
        );
      case 'notes':
        return (
          <>
            <TabExtraSection {...extraSection.props} />
            <Notes
              {...(Notes.propTypes || {})}
              systemConfig={systemConfig}
              setCharacter={setCharacter}
              character={character}
              calculations={calculations}
            />
          </>
        );
      default:
        return null;
    }
  };
  return (
    <>
      <Tabs>
        {(systemConfig.tabs || []).map((tab) => {
          const isVisible = calculations.isTabVisible(
            tab.id,
            character,
            systemConfig,
            calculations
          );
          if (!isVisible) return null;

          return (
            <Tab label={tab.label} key={tab.id}>
              {renderTabContent(tab)}
            </Tab>
          );
        })}
      </Tabs>
      <SpellCastingModal
        isOpen={isCastingModalOpen}
        onClose={() => setIsCastingModalOpen(false)}
        onCast={handleCastSpell}
        character={character}
        systemConfig={systemConfig}
        calculations={calculations}
        setCharacter={setCharacter}
      />
      <SelectionModal
        isOpen={isAddSpellModalOpen}
        onClose={() => setIsAddSpellModalOpen(false)}
        title='Add a Spell'
        items={systemConfig.referenceData.spells?.items || []}
        onSelect={handleSelectSpell}
        renderItem={renderSpellItem}
        searchKeys={['name', 'desc', 'damage_type']}
        filterConfig={[{ key: 'damage_type', label: 'Damage Type' }]}
        customActionSlot={
          <Button onClick={handleAddCustomSpell} className='secondary' style={{ width: '100%' }}>
            Add Custom Blank Spell
          </Button>
        }
      />
      <SelectionModal
        isOpen={isAddAlchemyModalOpen}
        onClose={() => setIsAddAlchemyModalOpen(false)}
        title='Add a Formula'
        // Use the new calculation function to get the filtered list
        items={
          calculations?.getFilterableAlchemicalItems
            ? calculations.getFilterableAlchemicalItems(character, systemConfig)
            : null
        }
        onSelect={handleSelectAlchemy}
        renderItem={renderAlchemyItem}
        searchKeys={['Item', 'Effect']}
        filterConfig={[
          {
            key: 'value',
            label: 'Value (Copper)',
            type: 'range',
            parseValue: parseCost,
          },
          { key: 'type', label: 'Type' },
        ]}
        customActionSlot={
          <Button onClick={handleAddCustomAlchemy} className='secondary' style={{ width: '100%' }}>
            + Add Custom Formula
          </Button>
        }
      />
    </>
  );
};
