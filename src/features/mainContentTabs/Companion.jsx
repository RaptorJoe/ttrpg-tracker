import React, { useState, useMemo, useContext } from 'react';
import styled from 'styled-components';
import { SelectionModal } from '../../components/common/SelectionModal';
import { ItemButton } from '../../components/common/ItemButton';
import { Button } from '../../components/forms/Button';
import { Input } from '../../components/forms/Input';
import { ThemeContext } from '../../contexts/ThemeContext';
import trashIcon from '../../assets/trash.png';

const CompanionContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const StatBlock = styled.div`
  width: 100%;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md};
`;

const StatHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start; /* Align top */
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  gap: ${({ theme }) => theme.spacing.md};
`;
const HeaderNameArea = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1; /* Take up available space */
  min-width: 0; /* Allow shrinking */
`;

const NameInputWrapper = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing.sm};

  h2 {
    margin: 0;
    color: ${({ theme }) => theme.colors.primary};
    white-space: nowrap;
  }
`;
const NicknameInput = styled.input`
  font-size: 1.5em;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.primary};
  background: transparent;
  border: none;
  padding: 0 4px;
  width: 100%;
  min-width: 0;

  &:focus {
    outline: none;
    border-bottom: 2px dashed ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-weight: normal;
    font-style: italic;
  }
`;
const Subheader = styled.em`
  font-size: 0.9em;
  color: ${({ theme }) => theme.colors.textSecondary};

  margin-top: 4px;
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const StatItem = styled.div`
  h4 {
    margin: 0 0 4px 0;
    font-size: 0.8em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-transform: uppercase;
  }
  p {
    margin: 0;
    font-size: 1.1em;
  }
`;

const SectionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-top: ${({ theme }) => theme.spacing.md};

  h4 {
    margin: 0 0 4px 0;
    font-size: 0.8em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-transform: uppercase;
  }
`;

const ActionItem = styled.div`
  p {
    margin: 0;
    font-size: 0.9em;
    color: ${({ theme }) => theme.colors.text};

    strong {
      color: ${({ theme }) => theme.colors.text};
    }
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
  margin-left: auto; /* Push to the right in flex layouts */

  img {
    width: 20px;
    height: 20px;
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
  }
  &:hover img {
    opacity: 0.7;
  }
`;

export const Companion = ({ systemConfig, character, setCharacter, calculations }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { theme } = useContext(ThemeContext);
  const companion = character.companion;

  const processedCompanions = useMemo(() => {
    // HD <= half level (rounded down)
    const maxHd = Math.max(1, Math.floor((character.header.level || 1) / 2));
    const allCompanions = systemConfig.referenceData.companions?.items || [];

    return allCompanions
      .map((c) => ({
        ...c,
        isSatisfied: c.HD <= maxHd,
      }))
      .sort((a, b) => {
        if (a.isSatisfied && !b.isSatisfied) return -1;
        if (!a.isSatisfied && b.isSatisfied) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [character.header.level, systemConfig.referenceData.companions]);

  const handleSelectCompanion = (companionData) => {
    const newMaxHp = companionData.HP;
    const newCompanion = {
      ...companionData,
      nickname: '', // Add empty nickname
      isCustom: false, // Flag as not custom
    };
    setCharacter((prev) => ({
      ...prev,
      companion: newCompanion,
      resources: {
        ...prev.resources,
        b_hp: { ...prev.resources.b_hp, current: newMaxHp, max: newMaxHp },
      },
    }));
    setIsModalOpen(false);
  };

  const handleAddCustomCompanion = () => {
    const newHP = 5;
    setCharacter((prev) => ({
      ...prev,
      companion: {
        isCustom: true,
        name: 'Custom Companion',
        type: 'Beast',
        HD: 1,
        HP: newHP,
        Armor: '0',
        Speed: "30'",
        Zone: 'Midline',
        Senses: '',
        Immune: '',
        Weak: '',
        StatusImmunities: '',
        Actions: [{ id: Date.now(), name: 'New Action', desc: '' }],
        Abilities: [{ id: Date.now() + 1, name: 'New Ability', desc: '' }],
        nickname: '',
      },
      resources: {
        ...prev.resources,
        b_hp: { ...prev.resources.b_hp, current: newHP, max: newHP },
      },
    }));
    setIsModalOpen(false);
  };

  const handleCustomChange = (e) => {
    const { name, value } = e.target;

    setCharacter((prev) => {
      // Create a copy of the companion
      const newCompanion = { ...prev.companion, [name]: value };
      let newResources = prev.resources;

      // If HP changed, update the b_hp resource
      if (name === 'HP') {
        const newHP = parseInt(value, 10) || 0;
        newResources = {
          ...prev.resources,
          b_hp: {
            ...prev.resources.b_hp,
            current: newHP,
            max: newHP,
          },
        };
      }

      return { ...prev, companion: newCompanion, resources: newResources };
    });
  };

  const handleCustomArrayChange = (type, index, field, value) => {
    setCharacter((prev) => {
      const newArray = [...prev.companion[type]];
      newArray[index] = { ...newArray[index], [field]: value };
      return { ...prev, companion: { ...prev.companion, [type]: newArray } };
    });
  };

  const addCustomArrayItem = (type) => {
    const newItem = {
      id: Date.now(),
      name: `New ${type === 'Actions' ? 'Action' : 'Ability'}`,
      desc: '',
    };
    setCharacter((prev) => ({
      ...prev,
      companion: { ...prev.companion, [type]: [...prev.companion[type], newItem] },
    }));
  };

  const removeCustomArrayItem = (type, index) => {
    setCharacter((prev) => ({
      ...prev,
      companion: { ...prev.companion, [type]: prev.companion[type].filter((_, i) => i !== index) },
    }));
  };

  const handleRemoveCompanion = () => {
    if (window.confirm('Are you sure you want to dismiss this companion?')) {
      setCharacter((prev) => ({
        ...prev,
        companion: {}, // Clear the stat block
        resources: {
          ...prev.resources,
          b_hp: {
            // Reset b_hp
            ...prev.resources.b_hp,
            current: 0,
            max: null,
          },
        },
      }));
    }
  };

  const handleNicknameChange = (e) => {
    const newNickname = e.target.value;
    setCharacter((prev) => ({
      ...prev,
      companion: {
        ...prev.companion,
        nickname: newNickname,
      },
    }));
  };

  const renderCompanionItem = (companion, onSelectCallback) => (
    <ItemButton
      key={companion.name}
      onClick={onSelectCallback}
      $isSatisfied={companion.isSatisfied}
      disabled={!companion.isSatisfied}
    >
      <strong>{companion.name}</strong>
      <span>
        HD: {companion.HD} | HP: {companion.HP} | Armor: {companion.Armor}
      </span>
      <p>{(companion.Actions[0]?.desc || '').substring(0, 100)}...</p>
    </ItemButton>
  );

  if (!companion || (!companion.name && !companion.isCustom)) {
    return (
      <CompanionContainer>
        <Button onClick={() => setIsModalOpen(true)}>+ Add Animal Companion</Button>
        <SelectionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title='Select a Companion'
          items={processedCompanions}
          onSelect={handleSelectCompanion}
          renderItem={renderCompanionItem}
          searchKeys={['name', 'type']}
          filterConfig={[{ key: 'type', label: 'Type' }]}
          // --- NEW: Custom Action Button ---
          customActionSlot={
            <Button
              className='secondary'
              style={{ width: '100%' }}
              onClick={handleAddCustomCompanion}
            >
              + Add Custom Companion
            </Button>
          }
        />
      </CompanionContainer>
    );
  }

  // Case 2: Custom Companion (Editable)
  if (companion.isCustom) {
    return (
      <CompanionContainer>
        <StatBlock>
          <StatHeader>
            {/* The Name input is now full-width in the grid */}
            <h2>Custom Companion</h2>
            <Button $variant='danger' onClick={handleRemoveCompanion}>
              Dismiss
            </Button>
          </StatHeader>
          <StatGrid style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Input label='Name' name='name' value={companion.name} onChange={handleCustomChange} />
            <Input
              label='Nickname'
              name='nickname'
              value={companion.nickname}
              onChange={handleCustomChange}
            />
          </StatGrid>
          <StatGrid>
            <Input label='Name' name='name' value={companion.name} onChange={handleCustomChange} />
            <Input label='Type' name='type' value={companion.type} onChange={handleCustomChange} />
            <Input
              label='HD'
              name='HD'
              type='number'
              value={companion.HD}
              onChange={handleCustomChange}
            />
            <Input
              label='HP'
              name='HP'
              type='number'
              value={companion.HP}
              onChange={handleCustomChange}
            />
            <Input
              label='Armor'
              name='Armor'
              value={companion.Armor}
              onChange={handleCustomChange}
            />
            <Input
              label='Speed'
              name='Speed'
              value={companion.Speed}
              onChange={handleCustomChange}
            />
            <Input label='Zone' name='Zone' value={companion.Zone} onChange={handleCustomChange} />
            <Input
              label='Senses'
              name='Senses'
              value={companion.Senses}
              onChange={handleCustomChange}
            />
            <Input
              label='Immune'
              name='Immune'
              value={companion.Immune}
              onChange={handleCustomChange}
            />
            <Input label='Weak' name='Weak' value={companion.Weak} onChange={handleCustomChange} />
            <Input
              label='Status Immunities'
              name='StatusImmunities'
              value={companion.StatusImmunities}
              onChange={handleCustomChange}
            />
          </StatGrid>

          <SectionList>
            <h4 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Actions
              <Button
                className='secondary'
                style={{ padding: '4px 8px', fontSize: '1em' }}
                onClick={() => addCustomArrayItem('Actions')}
              >
                +
              </Button>
            </h4>
            {companion.Actions.map((action, index) => (
              <div
                key={action.id}
                style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}
              >
                <Input
                  label='Action Name'
                  value={action.name}
                  onChange={(e) =>
                    handleCustomArrayChange('Actions', index, 'name', e.target.value)
                  }
                />
                <Input
                  label='Description'
                  value={action.desc}
                  onChange={(e) =>
                    handleCustomArrayChange('Actions', index, 'desc', e.target.value)
                  }
                />
                <DeleteButton
                  $isDarkMode={theme === 'dark'}
                  onClick={() => removeCustomArrayItem('Actions', index)}
                >
                  <img src={trashIcon} alt='Delete' />
                </DeleteButton>
              </div>
            ))}
          </SectionList>

          <SectionList>
            <h4 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Abilities
              <Button
                className='secondary'
                style={{ padding: '4px 8px', fontSize: '1em' }}
                onClick={() => addCustomArrayItem('Abilities')}
              >
                +
              </Button>
            </h4>
            {companion.Abilities.map((ability, index) => (
              <div
                key={ability.id}
                style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}
              >
                <Input
                  label='Ability Name'
                  value={ability.name}
                  onChange={(e) =>
                    handleCustomArrayChange('Abilities', index, 'name', e.target.value)
                  }
                />
                <Input
                  label='Description'
                  value={ability.desc}
                  onChange={(e) =>
                    handleCustomArrayChange('Abilities', index, 'desc', e.target.value)
                  }
                />
                <DeleteButton
                  $isDarkMode={theme === 'dark'}
                  onClick={() => removeCustomArrayItem('Abilities', index)}
                >
                  <img src={trashIcon} alt='Delete' />
                </DeleteButton>
              </div>
            ))}
          </SectionList>
        </StatBlock>
      </CompanionContainer>
    );
  }

  // Case 3: Selected Companion (Static)
  return (
    <CompanionContainer>
      <StatBlock>
        <StatHeader>
          <HeaderNameArea>
            <NameInputWrapper>
              <h2>{companion.name}</h2>
              {/* This input will provide the "(Nickname)" part */}
              <NicknameInput
                placeholder='(Nickname)'
                value={companion.nickname ? `(${companion.nickname})` : ''}
                onChange={(e) => {
                  // This complex onChange removes the parentheses for saving
                  const value = e.target.value.replace(/[()]/g, '');
                  handleNicknameChange({ target: { value } });
                }}
              />
            </NameInputWrapper>
            <Subheader>
              {companion.type} (HD {companion.HD})
            </Subheader>
          </HeaderNameArea>

          <Button $variant='danger' onClick={handleRemoveCompanion}>
            Dismiss
          </Button>
        </StatHeader>
        <StatGrid>
          <StatItem>
            <h4>HP</h4>
            <p>{companion.HP}</p>
          </StatItem>
          <StatItem>
            <h4>Armor</h4>
            <p>{companion.Armor}</p>
          </StatItem>
          <StatItem>
            <h4>Speed</h4>
            <p>{companion.Speed}</p>
          </StatItem>
          <StatItem>
            <h4>Zone</h4>
            <p>{companion.Zone}</p>
          </StatItem>
        </StatGrid>

        <StatGrid>
          {companion.Senses && (
            <StatItem>
              <h4>Senses</h4>
              <p>{companion.Senses}</p>
            </StatItem>
          )}
          {companion.Immune && (
            <StatItem>
              <h4>Immune</h4>
              <p>{companion.Immune}</p>
            </StatItem>
          )}
          {companion.Weak && (
            <StatItem>
              <h4>Weak</h4>
              <p>{companion.Weak}</p>
            </StatItem>
          )}
          {companion.StatusImmunities && (
            <StatItem>
              <h4>Status Immunities</h4>
              <p>{companion.StatusImmunities}</p>
            </StatItem>
          )}
        </StatGrid>

        {companion.Actions?.length > 0 && (
          <SectionList>
            <h4>Actions</h4>
            {companion.Actions.map((action) => (
              <ActionItem key={action.name}>
                <p>
                  <strong>{action.name}:</strong> {action.desc}
                </p>
              </ActionItem>
            ))}
          </SectionList>
        )}

        {companion.Abilities?.length > 0 && (
          <SectionList>
            <h4>Abilities</h4>
            {companion.Abilities.map((ability) => (
              <ActionItem key={ability.name}>
                <p>
                  <strong>{ability.name}:</strong> {ability.desc}
                </p>
              </ActionItem>
            ))}
          </SectionList>
        )}
      </StatBlock>
    </CompanionContainer>
  );
};
