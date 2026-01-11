import React, { useState, useMemo, useRef } from 'react';
import styled, { css } from 'styled-components';
import { Modal } from '../modal/Modal';
import { Input } from '../forms/Input';
import { Button } from '../forms/Button';
import { useOnClickOutside } from '../../hooks/useOnClickOutside';

const ModalContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  max-height: 80vh;
  min-height: 50vh;
`;

const SearchWrapper = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  justify-content: space-between;
`;

const FilterControls = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const FilterButton = styled.button`
  padding: 0 ${({ theme }) => theme.spacing.md};
  font-size: 0.9em;
  font-weight: bold;
  background-color: ${({ theme, $hasActiveFilters }) =>
    $hasActiveFilters ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $hasActiveFilters }) => ($hasActiveFilters ? 'white' : theme.colors.text)};
  border: 1px solid
    ${({ theme, $hasActiveFilters }) =>
      $hasActiveFilters ? theme.colors.primary : theme.colors.border};
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    opacity: 0.9;
  }
`;

const FilterFlyout = styled.div`
  position: absolute;
  top: 130px;
  right: ${({ theme }) => theme.spacing.lg};
  width: 350px;
  max-height: 400px;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1100;
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const FilterLogicToggle = styled.div`
  display: flex;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  overflow: hidden;

  button {
    flex: 1;
    padding: ${({ theme }) => theme.spacing.sm};
    border: none;
    cursor: pointer;
    background-color: transparent;
    color: ${({ theme }) => theme.colors.textSecondary};
    font-weight: bold;

    &.${(props) => props.$activeClassName} {
      background-color: ${({ theme }) => theme.colors.primary};
      color: white;
    }
  }
`;

const FilterGroup = styled.div`
  h5 {
    font-size: 0.8em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-bottom: ${({ theme }) => theme.spacing.sm};
  }
`;

const FilterOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const FilterTag = styled.button`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.9em;
  cursor: pointer;
  background-color: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};

  ${({ $state }) =>
    $state === 'include' &&
    css`
      background-color: ${({ theme }) => theme.colors.success};
      border-color: ${({ theme }) => theme.colors.success};
      color: white;
    `}

  ${({ $state }) =>
    $state === 'exclude' &&
    css`
      background-color: ${({ theme }) => theme.colors.danger};
      border-color: ${({ theme }) => theme.colors.danger};
      color: white;
    `}
`;

const ItemList = styled.div`
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-right: ${({ theme }) => theme.spacing.sm};
`;

const CustomActionContainer = styled.div`
  padding-top: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

// --- NEW: Styled for Range Inputs ---
const RangeInputGroup = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;

  input {
    width: 100%;
    padding: 6px;
    background-color: ${({ theme }) => theme.colors.surface};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 4px;
    color: ${({ theme }) => theme.colors.text};
    font-size: 0.9em;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }

  span {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-weight: bold;
  }
`;

export const SelectionModal = ({
  isOpen,
  onClose,
  title,
  items = [],
  onSelect,
  renderItem,
  customActionSlot,
  searchKeys = ['name'],
  enableSelection = false,
  customActionsOnSelect = null,
  filterConfig = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterLogic, setFilterLogic] = useState('OR');

  // Categorical filters: { 'key': Map('value' => 'include'/'exclude') }
  const [activeFilters, setActiveFilters] = useState(new Map());

  // Range filters: { 'key': { min: number|string, max: number|string } }
  const [rangeFilters, setRangeFilters] = useState({});

  const filterFlyoutRef = useRef();
  useOnClickOutside(filterFlyoutRef, () => setIsFilterOpen(false));

  // --- 1. Populate Available Categorical Filters ---
  const availableFilters = useMemo(() => {
    const options = new Map();
    // Only process non-range filters for tag generation
    const categoricalConfigs = filterConfig.filter((c) => c.type !== 'range');

    for (const config of categoricalConfigs) {
      options.set(config.key, { label: config.label, values: new Set() });
    }

    const safeItems = Array.isArray(items) ? items : [];

    for (const item of safeItems) {
      for (const config of categoricalConfigs) {
        const itemValue = item[config.key];
        if (config.isArray && Array.isArray(itemValue)) {
          itemValue.forEach((v) => v && options.get(config.key).values.add(v.trim()));
        } else if (typeof itemValue === 'string') {
          itemValue.split(',').forEach((v) => v && options.get(config.key).values.add(v.trim()));
        } else if (itemValue) {
          options.get(config.key).values.add(itemValue);
        }
      }
    }
    return options;
  }, [items, filterConfig]);

  // --- 2. Filter Items Logic ---
  const filteredItems = useMemo(() => {
    const filtersToApply = [];
    activeFilters.forEach((valueMap, key) => {
      valueMap.forEach((state, value) => {
        filtersToApply.push({ key, value, state });
      });
    });

    const safeItems = Array.isArray(items) ? items : [];

    let preFiltered = safeItems;

    // A. Apply Categorical & Range Filters
    if (filtersToApply.length > 0 || Object.keys(rangeFilters).length > 0) {
      preFiltered = items.filter((item) => {
        // 1. Check Range Filters (AND logic always applies to these)
        for (const [key, range] of Object.entries(rangeFilters)) {
          const config = filterConfig.find((c) => c.key === key);
          if (!config) continue;

          const rawValue = item[key];
          // Use custom parser if provided, otherwise standard Number()
          const value = config.parseValue ? config.parseValue(rawValue) : Number(rawValue);

          if (range.min !== '' && !isNaN(parseFloat(range.min))) {
            if (value < parseFloat(range.min)) return false;
          }
          if (range.max !== '' && !isNaN(parseFloat(range.max))) {
            if (value > parseFloat(range.max)) return false;
          }
        }

        // 2. Check Categorical Filters
        if (filtersToApply.length === 0) return true;

        const checkItem = (filter) => {
          const itemValue = item[filter.key];
          const config = filterConfig.find((c) => c.key === filter.key) || {};
          let hasValue = false;

          if (config.isArray && Array.isArray(itemValue)) {
            hasValue = itemValue.map((v) => v.trim()).includes(filter.value);
          } else if (typeof itemValue === 'string') {
            hasValue = itemValue
              .split(',')
              .map((s) => s.trim())
              .includes(filter.value);
          } else {
            hasValue = itemValue === filter.value;
          }

          return filter.state === 'include' ? hasValue : !hasValue;
        };

        if (filterLogic === 'AND') {
          return filtersToApply.every(checkItem);
        } else {
          return filtersToApply.some(checkItem);
        }
      });
    }

    // B. Apply Search Term
    if (!searchTerm) return preFiltered;
    const lowerSearch = searchTerm.toLowerCase();

    return preFiltered.filter((item) => {
      return searchKeys.some((key) => item[key]?.toString().toLowerCase().includes(lowerSearch));
    });
  }, [items, searchTerm, activeFilters, rangeFilters, filterLogic, filterConfig, searchKeys]);

  const handleSelect = (item) => {
    if (enableSelection) {
      setSelectedItem(item);
    }
    onSelect(item);
  };

  const handleFilterToggle = (key, value) => {
    const newFilters = new Map(activeFilters);
    const keyFilters = new Map(newFilters.get(key));
    const currentState = keyFilters.get(value);

    if (currentState === 'include') {
      keyFilters.set(value, 'exclude');
    } else if (currentState === 'exclude') {
      keyFilters.delete(value);
    } else {
      keyFilters.set(value, 'include');
    }

    if (keyFilters.size === 0) {
      newFilters.delete(key);
    } else {
      newFilters.set(key, keyFilters);
    }
    setActiveFilters(newFilters);
  };

  const handleRangeChange = (key, field, value) => {
    setRangeFilters((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleResetFilters = () => {
    setActiveFilters(new Map());
    setRangeFilters({});
  };

  const getTagState = (key, value) => {
    return activeFilters.get(key)?.get(value);
  };

  const getTagLabel = (value, state) => {
    if (state === 'include') return `[+] ${value}`;
    if (state === 'exclude') return `[–] ${value}`;
    return value;
  };

  const activeClassName = 'filter-active';
  const hasRangeFilters = Object.values(rangeFilters).some((r) => r.min || r.max);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <h2>{title}</h2>
        <SearchWrapper>
          <div style={{ flexGrow: 1 }}>
            <Input
              label='Search'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {filterConfig.length > 0 && (
            <FilterButton
              onClick={() => setIsFilterOpen((o) => !o)}
              $hasActiveFilters={activeFilters.size > 0 || hasRangeFilters}
            >
              Filter
            </FilterButton>
          )}
        </SearchWrapper>

        {isFilterOpen && (
          <FilterFlyout ref={filterFlyoutRef}>
            <FilterControls>
              <FilterLogicToggle $activeClassName={activeClassName}>
                <button
                  className={filterLogic === 'OR' ? activeClassName : ''}
                  onClick={() => setFilterLogic('OR')}
                >
                  Match ANY (OR)
                </button>
                <button
                  className={filterLogic === 'AND' ? activeClassName : ''}
                  onClick={() => setFilterLogic('AND')}
                >
                  Match ALL (AND)
                </button>
              </FilterLogicToggle>
              <Button
                className='secondary'
                onClick={handleResetFilters}
                style={{ padding: '8px 12px', fontSize: '0.9em' }}
              >
                Reset
              </Button>
            </FilterControls>

            {/* Iterate over filterConfig to maintain order and handle types */}
            {filterConfig.map((config) => {
              // --- RENDER RANGE FILTER ---
              if (config.type === 'range') {
                return (
                  <FilterGroup key={config.key}>
                    <h5>{config.label}</h5>
                    <RangeInputGroup>
                      <input
                        type='number'
                        placeholder='Min'
                        value={rangeFilters[config.key]?.min ?? ''}
                        onChange={(e) => handleRangeChange(config.key, 'min', e.target.value)}
                      />
                      <span>-</span>
                      <input
                        type='number'
                        placeholder='Max'
                        value={rangeFilters[config.key]?.max ?? ''}
                        onChange={(e) => handleRangeChange(config.key, 'max', e.target.value)}
                      />
                    </RangeInputGroup>
                  </FilterGroup>
                );
              }

              // --- RENDER CATEGORICAL FILTER (Tags) ---
              const options = availableFilters.get(config.key);
              if (!options || options.values.size === 0) return null;

              return (
                <FilterGroup key={config.key}>
                  <h5>{options.label}</h5>
                  <FilterOptions>
                    {[...options.values].sort().map((value) => {
                      const state = getTagState(config.key, value);
                      return (
                        <FilterTag
                          key={value}
                          $state={state}
                          onClick={() => handleFilterToggle(config.key, value)}
                        >
                          {getTagLabel(value, state)}
                        </FilterTag>
                      );
                    })}
                  </FilterOptions>
                </FilterGroup>
              );
            })}
          </FilterFlyout>
        )}

        <ItemList>
          {filteredItems.map((item, index) =>
            renderItem(
              item,
              () => handleSelect(item),
              index,
              enableSelection && selectedItem && item.id === selectedItem.id
            )
          )}
        </ItemList>
        {customActionSlot && <CustomActionContainer>{customActionSlot}</CustomActionContainer>}
        {customActionsOnSelect && (
          <CustomActionContainer>{customActionsOnSelect(selectedItem)}</CustomActionContainer>
        )}
      </ModalContent>
    </Modal>
  );
};
