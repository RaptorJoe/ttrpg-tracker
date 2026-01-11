import React, { useState, useContext } from 'react';
import styled from 'styled-components';
import { ThemeContext } from '../../contexts/ThemeContext';
import { Input } from '../forms/Input';
import { TextArea } from '../forms/TextArea';
import trashIcon from '../../assets/trash.png';

const CardWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Card = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md};
  flex-grow: 1; /* Allow the card to take up all available space */
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  cursor: pointer;
`;

const ItemNameStatic = styled.strong`
  font-size: 1.1em;
  padding: ${({ theme }) => theme.spacing.sm};
  flex-grow: 1; /* Allow name to take up space */
  min-width: 0;
`;

const CategoryTags = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  margin-left: auto; /* Pushes tags to the right, before traits */
`;

const CategoryTag = styled.span`
  font-size: 0.7em;
  font-weight: bold;
  text-transform: uppercase;
  padding: 3px 6px;
  border-radius: 4px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ImportantTraitsDisplay = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: right;
  white-space: wrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1; /* Allow traits to shrink if name is long */
  min-width: 0;
`;

const DescriptionPreview = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.9em;
  margin: 0;

  /* Magic for multi-line ellipsis */
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  //-webkit-line-clamp: 4; /* Limit to 3 lines */
  -webkit-box-orient: vertical;
`;

const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  /* --- FIX: Prevent buttons from being pushed off-screen --- */
  flex-shrink: 0;
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: 50%; /* Make it a circle */
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surface};
  }

  img {
    width: 20px;
    height: 20px;
    /* This is the magic for dark mode */
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
  }
`;

const ExpandedView = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.md};
`;

const SelectionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  // border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: ${({ theme }) => theme.spacing.md};
`;

const SelectionGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  align-items: center;

  label {
    font-weight: bold;
    text-align: right;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const StyledSelect = styled.select`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  cursor: pointer;
  border-radius: 4px;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const SelectionNote = styled.div`
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 5px solid ${({ theme }) => theme.colors.primary};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: 4px;
  font-size: 0.9em;
  font-style: italic;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const TraitGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  align-items: center;
`;
export const ItemCard = ({
  item,
  itemType,
  traitsConfig,
  useDescription = true,
  onUpdate,
  onDelete,
  isEditable = true,
  systemConfig,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { theme } = useContext(ThemeContext);

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${item.name || `this ${itemType}`}"?`)) {
      onDelete();
    }
  };

  const handleInputChange = (field, value) => {
    onUpdate({ ...item, [field]: value });
  };

  const handleTraitChange = (traitId, value) => {
    const newTraits = { ...item.traits, [traitId]: { value: value } };
    onUpdate({ ...item, traits: newTraits });
  };

  const handleSelectionChange = (key, value) => {
    onUpdate({ ...item, [key]: value });
  };

  const handleMultiSelectionChange = (storeAs, key, value) => {
    const newSelections = { ...(item[storeAs] || {}), [key]: value };
    onUpdate({ ...item, [storeAs]: newSelections });
  };

  const importantTraits = (traitsConfig || [])
    .filter((trait) => trait.isImportant && item.traits[trait.id]?.value)
    .map((trait) => `${trait.label}: ${item.traits[trait.id].value}`)
    .join(' | ');

  // 1. Check for the "Select" category from the item prop
  const showSelectionNote = item.categories?.includes('select');

  // 2. Consolidate the description logic
  // Auto-abilities have `desc`, manual ones have `description`
  // This now correctly formats all types.
  let description = item.description || item.desc || '';
  if (item.level && item.desc) {
    description = `Level ${item.level}: ${item.desc}`;
  }

  const renderSelectionUI = () => {
    if (!item.selection) return null;

    const { type, label, dataKey, storeAs, options } = item.selection;

    if (!systemConfig) {
      console.error(`ItemCard for "${item.name}" is missing the 'systemConfig' prop.`);
      return null;
    }

    const referenceLists = systemConfig.referenceData || {};

    // 1. Single Dropdown Selection
    if (type === 'reference') {
      let list = [];
      if (dataKey === 'skills') {
        list = systemConfig.skills.skillList || [];
      } else if (dataKey === 'attributes') {
        list = systemConfig.attributes || [];
      } else {
        list = referenceLists[dataKey]?.items || [];
      }

      return (
        <SelectionGroup>
          <label htmlFor={`select-${item.id}`}>{label}</label>
          <StyledSelect
            id={`select-${item.id}`}
            value={item[storeAs] || ''}
            onChange={(e) => handleSelectionChange(storeAs, e.target.value)}
            // Dropdowns are always enabled to allow selection
          >
            <option value=''>-- Select --</option>
            {list.map((option) => (
              <option key={option.name || option.id} value={option.name || option.id}>
                {option.name}
              </option>
            ))}
          </StyledSelect>
        </SelectionGroup>
      );
    }

    // 2. Multiple Dropdown Selection
    if (type === 'multi' && options) {
      return (
        <>
          <h4>{label}</h4>
          {options.map((option) => {
            let list = [];
            if (option.dataKey === 'skills') {
              list = systemConfig.skills.skillList || [];
            } else if (option.dataKey === 'attributes') {
              list = systemConfig.attributes || [];
            } else {
              list = referenceLists[option.dataKey]?.items || [];
            }

            return (
              <SelectionGroup key={option.id}>
                <label htmlFor={`select-${item.id}-${option.id}`}>{option.label}</label>
                <StyledSelect
                  id={`select-${item.id}-${option.id}`}
                  value={(item[storeAs] && item[storeAs][option.id]) || ''}
                  onChange={(e) => handleMultiSelectionChange(storeAs, option.id, e.target.value)}
                  // Dropdowns are always enabled
                >
                  <option value=''>-- Select --</option>
                  {list.map((opt) => (
                    <option key={opt.name || opt.id} value={opt.name || opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </StyledSelect>
              </SelectionGroup>
            );
          })}
        </>
      );
    }
    // TODO: Add handler for 'multi' with 'count' (like Alchemist)

    return null;
  };

  return (
    <CardWrapper>
      <Card>
        <CardHeader
          onClick={() =>
            (isEditable ||
              description ||
              (traitsConfig && traitsConfig.length > 0) ||
              item.selection) &&
            setIsExpanded((prev) => !prev)
          }
        >
          {!isExpanded || !isEditable ? (
            <ItemNameStatic>{item.name || `New ${itemType}`}</ItemNameStatic>
          ) : (
            <div style={{ flexGrow: 1, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
              <Input
                label={`${itemType} Name`}
                name='name'
                value={item.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                disabled={!isEditable}
              />
            </div>
          )}

          <CategoryTags>
            {(item.categories || []).map((cat) => (
              <CategoryTag key={cat}>{cat}</CategoryTag>
            ))}
          </CategoryTags>

          <ImportantTraitsDisplay>{importantTraits}</ImportantTraitsDisplay>

          {(isEditable ||
            description ||
            (traitsConfig && traitsConfig.length > 0) ||
            item.selection) && <span>{isExpanded ? '▲' : '▼'}</span>}
        </CardHeader>

        {!isExpanded && useDescription && description && (
          <DescriptionPreview style={{ marginTop: '8px' }}>{description}</DescriptionPreview>
        )}

        {isExpanded && (
          <ExpandedView>
            {useDescription && (
              <TextArea
                placeholder='Description'
                value={description || ''} // Use the consolidated description
                onChange={(e) =>
                  handleInputChange(item.desc ? 'desc' : 'description', e.target.value)
                } // Update the correct prop
                disabled={!isEditable}
              />
            )}
            {useDescription && <hr />}
            {showSelectionNote && (
              <SelectionNote>
                Selection is for reference only. Please adjust your character manually.
              </SelectionNote>
            )}
            {item.selection && <SelectionContainer>{renderSelectionUI()}</SelectionContainer>}
            {traitsConfig && traitsConfig.length > 0 && (
              <TraitGrid>
                {traitsConfig.map((trait) => (
                  <React.Fragment key={trait.id}>
                    <Input
                      label={trait.label}
                      value={item.traits[trait.id]?.value || ''}
                      onChange={(e) => handleTraitChange(trait.id, e.target.value)}
                      disabled={!isEditable}
                    />
                  </React.Fragment>
                ))}
              </TraitGrid>
            )}
          </ExpandedView>
        )}
      </Card>

      {isEditable && (
        <DeleteButton
          $isDarkMode={theme === 'dark'}
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
        >
          <img src={trashIcon} alt='Delete Item' />
        </DeleteButton>
      )}
    </CardWrapper>
  );
};
