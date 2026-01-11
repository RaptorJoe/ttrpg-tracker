import React, { useMemo, useState, useEffect, useContext } from 'react';
import styled from 'styled-components';
import { SelectionModal } from '../../components/common/SelectionModal';
import { Modal } from '../../components/modal/Modal';
import { WealthModal } from './WealthModal';
import { ItemButton } from '../../components/common/ItemButton';
import { Input } from '../../components/forms/Input';
import { Button } from '../../components/forms/Button';
import { ItemCard } from '../../components/common/ItemCard';
import { ThemeContext } from '../../contexts/ThemeContext';
import trashIcon from '../../assets/trash.png';

const InventoryContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;
const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  flex-wrap: wrap; /* Allow stacking on small screens */
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const WealthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`;

const WealthCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const WealthHeader = styled.div`
  font-size: 1.1em;
  font-weight: bold;
  color: ${(props) => props.$color || props.theme.colors.text};
  text-align: center;
`;

const WealthDisplay = styled.input`
  font-size: 2em;
  font-weight: bold;
  width: 100%;
  text-align: center;
  background: transparent;
  border: none;
  color: ${(props) => props.$color || props.theme.colors.text};
  padding: 0;

  &:focus {
    outline: none;
    background-color: ${({ theme }) => theme.colors.background};
  }
`;

const WealthControls = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.sm};

  button {
    padding: ${({ theme }) => theme.spacing.xs};
    font-size: 1.2em;
    line-height: 1;
  }
`;

const ItemRow = styled.div`
  display: grid;
  /* "Name", "Qty", "Slots", "Value", "Delete" */
  grid-template-columns: 3fr 0.5fr 0.5fr 0.5fr max-content; /* 1. The default 5-column layout */
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.sm};

  /* Adjust grid if columns are hidden */
  ${({ $trackSlots, $trackValue }) =>
    $trackSlots &&
    !$trackValue &&
    `
    grid-template-columns: 3fr 0.5fr 0.5fr max-content; /* 2. Slots, no Value */
  `}
  ${({ $trackSlots }) =>
    !$trackSlots &&
    `
    grid-template-columns: 3fr 0.5fr 0.5fr max-content; /* 3. No Slots, has Value */
  `}
  ${({ $trackSlots, $trackValue }) =>
    !$trackSlots &&
    !$trackValue &&
    `
    grid-template-columns: 3fr 0.5fr max-content; /* 4. No Slots, no Value */
  `}
`;

const ItemHeader = styled(ItemRow)`
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  padding-bottom: 8px;
  margin-bottom: 8px;

  strong {
    font-size: 0.9em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const RelicWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};

  .bound-check {
    margin-top: ${({ theme }) => theme.spacing.md};
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;

    label {
      font-size: 0.7em;
      font-weight: bold;
      text-transform: uppercase;
      color: ${({ theme }) => theme.colors.textSecondary};
    }

    input {
      cursor: pointer;
      width: 18px;
      height: 18px;
    }
  }

  .card-container {
    flex-grow: 1;
  }
`;

const EncumbranceContainer = styled.div`
  display: flex;
  align-items: baseline; /* Aligns text nicely */
  gap: 0.5rem;
  white-space: nowrap;

  input {
    width: 50px;
    font-size: 1rem;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.text};
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
    padding: 4px;
    text-align: center;

    &:hover {
      border-color: ${({ theme }) => theme.colors.border};
    }
    &:focus {
      outline: none;
      background-color: ${({ theme }) => theme.colors.surface};
      border-color: ${({ theme }) => theme.colors.primary};
    }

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
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;
const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 20px;
    height: 20px;
    /* This is the magic for dark mode */
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
  }
`;

const BankContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.lg};
  height: 60vh;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    height: auto;
  }
`;

const BankColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: ${({ theme }) => theme.spacing.md};
  overflow-y: auto;
  max-height: 100%;
`;

const BankItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  &:last-child {
    border-bottom: none;
  }

  .details {
    display: flex;
    flex-direction: column;
    span.sub {
      font-size: 0.8em;
      color: ${({ theme }) => theme.colors.textSecondary};
    }
  }
`;

const BankButton = styled(Button)`
  background-color: #27ae60; /* Green color for money/bank */
  padding: 4px 8px;
  color: white;
  &:hover {
    background-color: #219150;
  }
`;

const TransferButton = styled(Button)`
  padding: 4px 8px;
  font-size: 0.8em;
`;

const MaxBulkInput = ({ value, onValidate }) => {
  const [internalBulk, setInternalBulk] = useState(value ?? '');
  useEffect(() => {
    setInternalBulk(value ?? '');
  }, [value]);

  const handleBlur = () => {
    const val = parseInt(internalBulk, 10);
    onValidate(val);
  };

  return (
    <input
      type='text'
      value={internalBulk}
      onChange={(e) => setInternalBulk(e.target.value)}
      onBlur={handleBlur}
    />
  );
};

export const Inventory = ({ systemConfig, character, calculations, setCharacter }) => {
  const { wealth, items, maxBulk, relics = [], bank = [] } = character;
  const [isPackModalOpen, setIsPackModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isWealthModalOpen, setIsWealthModalOpen] = useState(false);
  const [isAddRelicModalOpen, setIsAddRelicModalOpen] = useState(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const { theme } = useContext(ThemeContext);

  // --- HELPER: Parse Cost for Filtering ---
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

  // --- ENCUMBRANCE CALCULATION FIX ---
  const currentBulk = useMemo(() => {
    if (!systemConfig.inventory.trackEncumbrance) return 0;

    let standardBulk = 0;
    let zeroSlotCount = 0;

    items.forEach((item) => {
      const qty = parseInt(item.qty, 10) || 0;
      const bulkPerItem = parseFloat(item.bulk) || 0;

      // Special Backpack Rule: First one is free (if bulkPerItem is 0), others are 1 slot
      if (item.name.toLowerCase() === 'backpack') {
        const backpackBulk = Math.max(0, qty - 1) * 1 + (qty > 0 ? bulkPerItem : 0);
        standardBulk += Math.ceil(backpackBulk);
        return;
      }

      // Group 0-slot items separately
      if (bulkPerItem === 0) {
        zeroSlotCount += qty;
      } else {
        // Standard items: ceiling of (Qty * UnitBulk)
        // e.g., 4 torches (0.33 ea) = 1.32 -> 2 slots
        standardBulk += Math.ceil(qty * bulkPerItem);
      }
    });

    // 0-slot items fit 10 in 1 slot cumulatively
    const zeroSlotBulk = Math.ceil(zeroSlotCount / 10);

    const relicsBulk = relics.reduce((sum, relic) => sum + (parseFloat(relic.slots) || 0), 0);

    return standardBulk + zeroSlotBulk + relicsBulk;
  }, [items, relics, systemConfig.inventory.trackEncumbrance]);

  const boundRelicsCount = relics.filter((r) => r.isBound).length;
  const calculatedMaxBulk = calculations.calculateSecondaryStat('maxBulk', character);
  const isOverridden = calculatedMaxBulk !== null && maxBulk !== calculatedMaxBulk;

  // --- WEALTH FUNCTIONS
  const sortedCurrencies = useMemo(
    () => [...(systemConfig.inventory.currencies || [])].sort((a, b) => b.exchange - a.exchange),
    [systemConfig.inventory.currencies]
  );
  const handleWealthChange = (currency, value) => {
    const numValue = parseInt(value, 10);
    setCharacter((prev) => ({
      ...prev,
      wealth: {
        ...prev.wealth,
        [currency]: isNaN(numValue) ? 0 : numValue, // Default to 0 if NaN
      },
    }));
  };
  const adjustWealth = (currency, amount) => {
    const currentAmount = parseInt(wealth[currency], 10) || 0;
    const newAmount = Math.max(0, currentAmount + amount); // Ensure it doesn't go below 0
    setCharacter((prev) => ({
      ...prev,
      wealth: { ...prev.wealth, [currency]: newAmount },
    }));
  };

  const handleSimplify = () => {
    const newWealth = calculations.simplifyWealth(wealth, systemConfig.inventory.currencies);
    setCharacter((prev) => ({ ...prev, wealth: newWealth }));
  };
  const handleAdjustWealth = (adjustments, operation) => {
    const newWealth = calculations.adjustCharacterWealth(
      character,
      adjustments,
      operation,
      systemConfig
    );

    if (newWealth === null) {
      alert("You don't have enough funds to lose that amount.");
      return;
    }

    setCharacter((prev) => ({ ...prev, wealth: newWealth }));
  };

  // --- RELIC
  const allRelicsList = useMemo(
    () => systemConfig.referenceData.relics?.items || [],
    [systemConfig]
  );

  const handleAddRelic = (selectedRelic) => {
    if (!selectedRelic) return;
    const relicId = Date.now();

    const newRelic = {
      ...selectedRelic,
      id: relicId,
      isBound: false,
      type: selectedRelic.type || 'item',
      slots: selectedRelic.slots || 0,
    };

    setCharacter((prev) => {
      const currentRelics = prev.relics || [];
      const updated = { ...prev, relics: [newRelic, ...currentRelics] };

      if (newRelic.type === 'weapon') {
        const newWeapon = {
          id: relicId,
          name: newRelic.name,
          description: `Relic Weapon: ${newRelic.lore || ''}`,
          traits: newRelic.traits || {},
          isRelic: true,
        };
        updated.weapons = [...(prev.weapons || []), newWeapon];
      } else if (newRelic.type === 'armor') {
        const newArmor = {
          id: relicId,
          name: newRelic.name,
          description: `Relic Armor: ${newRelic.lore || ''}`,
          traits: newRelic.traits || {},
          isRelic: true,
        };
        updated.armor = [...(prev.armor || []), newArmor];
      }

      return updated;
    });

    setIsAddRelicModalOpen(false);
  };

  const handleRemoveRelic = (relicIndex, relicId) => {
    setCharacter((prev) => {
      const currentRelics = prev.relics || [];
      const relicToRemove = currentRelics[relicIndex];
      const updated = {
        ...prev,
        relics: currentRelics.filter((_, i) => i !== relicIndex),
      };

      if (relicToRemove?.type === 'weapon') {
        updated.weapons = (prev.weapons || []).filter(
          (w) => w.id !== relicId && w.name !== relicToRemove.name
        );
      } else if (relicToRemove?.type === 'armor') {
        updated.armor = (prev.armor || []).filter(
          (a) => a.id !== relicId && a.name !== relicToRemove.name
        );
      }

      return updated;
    });
  };

  const handleToggleBound = (index) => {
    const newRelics = [...(relics || [])];
    if (newRelics[index]) {
      newRelics[index].isBound = !newRelics[index].isBound;
      setCharacter((prev) => ({ ...prev, relics: newRelics }));
    }
  };

  // Display for the Modal
  const renderRelicItem = (relic, onSelect, index, isSelected) => (
    <ItemButton key={relic.name + index} onClick={onSelect} $isSelected={isSelected}>
      <strong>{relic.name}</strong>
      {/* Updated to show Lore in subheader as requested */}
      <span style={{ fontSize: '0.85em', color: '#888' }}>
        {relic.type.toUpperCase()} | {relic.slots} SLOTS | {relic.lore}
      </span>
      <p>{relic.powers?.map((p) => p.name).join(', ')}</p>
    </ItemButton>
  );

  // Configuration for the ItemCard subheader
  const relicTraitsConfig = [
    { id: 'type', label: 'Type', isImportant: true },
    { id: 'slots', label: 'Slots', isImportant: true },
    { id: 'lore', label: 'Lore', isImportant: true },
  ];

  // --- ITEM FUNCTIONS
  const handleItemChange = (index, field, value) => {
    const newItems = items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setCharacter((prev) => ({ ...prev, items: newItems }));
  };
  const handleAddCustomItem = () => {
    const newItem = { id: Date.now(), name: '', bulk: 1, value: '', qty: 1 };
    setCharacter((prev) => ({
      ...prev,
      items: [newItem, ...(prev.items || [])],
    }));
    setIsAddItemModalOpen(false); // Close modal
  };

  const handleRemoveItem = (index) => {
    setCharacter((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index), // Filter the items array
    }));
  };

  const allItemsList = useMemo(
    () => calculations.getAllPurchasableItems(systemConfig),
    [systemConfig, calculations]
  );

  const renderItemSelectItem = (item, onSelectCallback, index, isSelected) => (
    <ItemButton
      key={item.id}
      onClick={onSelectCallback}
      $isSelected={isSelected} // Pass selected state
    >
      <strong>{item.name}</strong>
      <span style={{ fontSize: '0.9em', color: '#95A5A6', fontWeight: 'bold' }}>
        {item.value || '0s'} | {item.slots} Slots
      </span>
      <p>{item.desc}</p>
    </ItemButton>
  );

  const addLootOrBoughtItem = (itemToAdd, newWealth = null) => {
    setCharacter((prev) => {
      // Check if a stack of this item already exists and is not linked
      const existingStackIndex = prev.items.findIndex(
        (item) => item.name === itemToAdd.name && !item.linkedEquipmentId
      );

      let newItems;

      if (existingStackIndex > -1) {
        // Increment quantity on existing stack
        newItems = prev.items.map((item, index) => {
          if (index === existingStackIndex) {
            return { ...item, qty: (parseInt(item.qty, 10) || 0) + 1 };
          }
          return item;
        });
      } else {
        // Add new item to the list
        const newItem = {
          id: Date.now(),
          name: itemToAdd.name,
          bulk: itemToAdd.slots,
          value: itemToAdd.value,
          qty: 1,
          linkedEquipmentId: null,
        };
        newItems = [newItem, ...prev.items];
      }

      return {
        ...prev,
        items: newItems,
        // Only update wealth if newWealth was passed (i.e., we bought it)
        wealth: newWealth || prev.wealth,
      };
    });
    setIsAddItemModalOpen(false);
  };

  const handleLootItem = (selectedItem) => {
    if (!selectedItem) return;
    addLootOrBoughtItem(selectedItem, null);
  };

  const handleBuyItem = (selectedItem) => {
    if (!selectedItem) return;

    const newWealth = calculations.buyItem(character, selectedItem, systemConfig);

    if (newWealth === null) {
      alert('You cannot afford this item.');
      return;
    }

    addLootOrBoughtItem(selectedItem, newWealth);
  };

  // --- ENCUMBRANCE FUNCTIONS
  const handleSetMaxBulk = (value) => {
    setCharacter((prev) => ({ ...prev, maxBulk: value }));
  };

  const handleMaxBulkValidation = (parsedValue) => {
    const calculatedMaxBulk = calculations.calculateSecondaryStat('maxBulk', character);
    if (isNaN(parsedValue) || parsedValue < 0) {
      handleSetMaxBulk(calculatedMaxBulk ?? 10);
    } else {
      handleSetMaxBulk(parsedValue);
    }
  };

  const handleResetMaxBulk = () => {
    if (calculatedMaxBulk !== null) {
      handleSetMaxBulk(calculatedMaxBulk);
    }
  };

  // --- STARTING PACKS LOGIC ---

  // 1. Get ALL packs (was allPacks)
  const rawPacks = useMemo(
    () => systemConfig.referenceData.startingPacks?.rows || [],
    [systemConfig]
  );

  // 2. Get RECOMMENDED packs based on class (was availablePacks)
  const recommendedPacks = useMemo(
    () => calculations.getAvailableStartingPacks(character, systemConfig),
    [character, systemConfig, calculations]
  );

  const allPacksWithMeta = useMemo(() => {
    return rawPacks.map((pack) => {
      const isRecommended = recommendedPacks.some((p) => p.Pack === pack.Pack);
      return {
        ...pack,
        type: isRecommended ? 'Recommended' : null,
      };
    });
  }, [rawPacks, recommendedPacks]);

  const renderPackItem = (pack, onSelectCallback) => {
    const isRecommended = recommendedPacks.some((p) => p.Pack === pack.Pack);
    const redColor = '#E74C3C';

    return (
      <ItemButton
        key={pack.Pack}
        onClick={onSelectCallback}
        style={isRecommended ? { border: `2px solid ${redColor}` } : {}}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <strong>{pack.Pack}</strong>
          {isRecommended && (
            <span style={{ color: redColor, fontWeight: 'bold', fontSize: '0.9em' }}>
              (Recommended)
            </span>
          )}
        </div>
        <span>{pack.Contents}</span>
        <p>Wealth Left: {pack['Wealth Left']}</p>
      </ItemButton>
    );
  };

  const handleSelectPack = (pack) => {
    const packContents = calculations.getItemsFromStartingPack(pack, systemConfig);
    let foundFirstBackpack = false;
    const finalItems = packContents.items.map((item) => {
      if (item.name.toLowerCase() === 'backpack') {
        if (!foundFirstBackpack) {
          foundFirstBackpack = true;
          return { ...item, bulk: 0 }; // First one is 0 bulk
        }
        return { ...item, bulk: 1 }; // Others are 1 bulk
      }
      return item;
    });
    // Create a temporary "next character" state to calculate new maxBulk
    const tempCharacter = {
      ...character,
      items: finalItems,
      weapons: [...character.weapons, ...packContents.weapons],
      armor: [...character.armor, ...packContents.armor],
    };
    // Calculate the new maxBulk based on the *new* items list
    const newMaxBulk = calculations.calculateSecondaryStat('maxBulk', tempCharacter, systemConfig);

    setCharacter((prev) => ({
      ...prev,
      items: finalItems,
      weapons: packContents.weapons,
      armor: packContents.armor,
      wealth: packContents.wealth,
      maxBulk: newMaxBulk,
    }));

    setIsPackModalOpen(false);
  };

  // --- BANK
  const handleDeposit = (index) => {
    setCharacter((prev) => {
      const itemToDeposit = prev.items[index];
      const newItems = prev.items.filter((_, i) => i !== index);

      let itemData = { ...itemToDeposit };
      let newWeapons = [...(prev.weapons || [])];
      let newArmor = [...(prev.armor || [])];

      // If it's linked equipment, remove it from active lists and save the stats
      if (itemData.linkedEquipmentId) {
        const linkedWeaponIndex = newWeapons.findIndex((w) => w.id === itemData.linkedEquipmentId);
        if (linkedWeaponIndex > -1) {
          itemData.savedEquipmentData = { ...newWeapons[linkedWeaponIndex], type: 'weapon' };
          newWeapons.splice(linkedWeaponIndex, 1);
        } else {
          const linkedArmorIndex = newArmor.findIndex((a) => a.id === itemData.linkedEquipmentId);
          if (linkedArmorIndex > -1) {
            itemData.savedEquipmentData = { ...newArmor[linkedArmorIndex], type: 'armor' };
            newArmor.splice(linkedArmorIndex, 1);
          }
        }
      }

      const newBank = [itemData, ...(prev.bank || [])];

      return {
        ...prev,
        items: newItems,
        weapons: newWeapons,
        armor: newArmor,
        bank: newBank,
      };
    });
  };

  const handleWithdraw = (index) => {
    setCharacter((prev) => {
      const itemToWithdraw = prev.bank[index];
      const newBank = prev.bank.filter((_, i) => i !== index);

      let itemData = { ...itemToWithdraw };
      let newWeapons = [...(prev.weapons || [])];
      let newArmor = [...(prev.armor || [])];

      // Restore equipment if data was saved
      if (itemData.savedEquipmentData) {
        const equipmentData = itemData.savedEquipmentData;

        // Re-inject into the correct array
        if (equipmentData.type === 'weapon') {
          newWeapons.push(equipmentData);
        } else if (equipmentData.type === 'armor') {
          newArmor.push(equipmentData);
        }

        // Cleanup the storage object before putting back in inventory
        delete itemData.savedEquipmentData;
      }

      const newItems = [itemData, ...(prev.items || [])];

      return {
        ...prev,
        items: newItems,
        weapons: newWeapons,
        armor: newArmor,
        bank: newBank,
      };
    });
  };

  const isClassSelected = !!character.header.class;

  return (
    <InventoryContainer>
      {systemConfig.inventory.trackWealth && (
        <Section>
          <SectionHeader>
            <h2>Wealth</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button onClick={() => setIsWealthModalOpen(true)} className='secondary'>
                Adjust Wealth
              </Button>
              <Button onClick={handleSimplify} className='secondary'>
                Simplify Coins
              </Button>
            </div>
          </SectionHeader>
          <WealthGrid>
            {sortedCurrencies.map((currency) => (
              <WealthCard key={currency.id}>
                <WealthHeader $color={currency.color}>{currency.name}</WealthHeader>
                <WealthDisplay
                  type='text'
                  value={wealth[currency.id] || 0}
                  onChange={(e) => handleWealthChange(currency.id, e.target.value)}
                  $color={currency.color}
                />
                <WealthControls>
                  <Button onClick={() => adjustWealth(currency.id, -10)}>-10</Button>
                  <Button onClick={() => adjustWealth(currency.id, -1)}>-</Button>
                  <Button onClick={() => adjustWealth(currency.id, 1)}>+</Button>
                  <Button onClick={() => adjustWealth(currency.id, 10)}>+10</Button>
                </WealthControls>
              </WealthCard>
            ))}
          </WealthGrid>
        </Section>
      )}

      {/* --- RELICS SECTION --- */}
      <Section>
        <SectionHeader>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <h2>Relics</h2>
            <Button className='add-btn' onClick={() => setIsAddRelicModalOpen(true)}>
              +
            </Button>
          </div>
          <EncumbranceContainer>
            <span style={{ color: boundRelicsCount > 3 ? '#E74C3C' : 'inherit' }}>Bound: </span>
            <strong style={{ color: boundRelicsCount > 3 ? '#E74C3C' : 'inherit' }}>
              {boundRelicsCount}
            </strong>
            <span>/</span>
            <span>3</span>
          </EncumbranceContainer>
        </SectionHeader>

        {(!relics || relics.length === 0) && (
          <div style={{ fontStyle: 'italic', color: '#999' }}>No relics collected.</div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {(relics || []).map((relic, index) => {
            const powersDesc = (relic.powers || [])
              .map((p) => `**${p.name}**: ${p.desc}`)
              .join('\n\n');
            const canBind = relic.lore && relic.lore.includes('(Bound)');
            const displayItem = {
              ...relic,
              description: powersDesc,
              traits: {
                type: { value: relic.type },
                slots: { value: relic.slots },
                lore: { value: relic.lore },
              },
            };

            return (
              <RelicWrapper key={relic.id || index}>
                <div className='bound-check'>
                  {canBind && (
                    <>
                      <label>Bind</label>
                      <input
                        type='checkbox'
                        checked={relic.isBound || false}
                        onChange={() => handleToggleBound(index)}
                      />
                    </>
                  )}
                </div>
                <div className='card-container'>
                  <ItemCard
                    item={displayItem}
                    itemType='Relic'
                    traitsConfig={relicTraitsConfig}
                    useDescription={true}
                    isEditable={true}
                    onUpdate={(updated) => {
                      const newRelics = [...relics];
                      newRelics[index] = { ...updated, isBound: relic.isBound, id: relic.id };
                      setCharacter((prev) => ({ ...prev, relics: newRelics }));
                    }}
                    onDelete={() => handleRemoveRelic(index, relic.id)}
                    systemConfig={systemConfig}
                  />
                </div>
              </RelicWrapper>
            );
          })}
        </div>
      </Section>

      {/* --- ITEMS SECTION --- */}
      <Section>
        <SectionHeader>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <h2>Items</h2>
            {items.length === 0 ? (
              <div
                title={!isClassSelected ? 'Choose Class First' : ''}
                onClick={() => !isClassSelected && alert('Choose Class First')}
                style={{ display: 'inline-block' }}
              >
                <Button
                  onClick={() => isClassSelected && setIsPackModalOpen(true)}
                  disabled={!isClassSelected}
                  style={!isClassSelected ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                >
                  Choose Starting Pack
                </Button>
              </div>
            ) : (
              <>
                <Button className='add-btn' onClick={() => setIsAddItemModalOpen(true)}>
                  +
                </Button>
                {/* --- BANK BUTTON --- */}
                <BankButton onClick={() => setIsBankModalOpen(true)} title='Open Bank'>
                  🏦 Bank
                </BankButton>
              </>
            )}
          </div>
          {systemConfig.inventory.trackEncumbrance && (
            <EncumbranceContainer $isOverridden={isOverridden}>
              <span>Slots:</span>
              <strong style={{ color: currentBulk > maxBulk ? '#E74C3C' : 'inherit' }}>
                {currentBulk.toFixed(0)}
              </strong>
              <span>/</span>
              <MaxBulkInput value={maxBulk} onValidate={handleMaxBulkValidation} />
              {isOverridden && (
                <ResetButton
                  title={`Reset to calculated value (${calculatedMaxBulk})`}
                  onClick={handleResetMaxBulk}
                >
                  ↺
                </ResetButton>
              )}
            </EncumbranceContainer>
          )}
        </SectionHeader>
        <ItemHeader
          as='div'
          $trackSlots={systemConfig.inventory.trackEncumbrance}
          $trackValue={systemConfig.inventory.trackWealth}
        >
          <strong>Name</strong>
          <strong>Qty</strong>
          {systemConfig.inventory.trackEncumbrance && <strong>Slots</strong>}
          {systemConfig.inventory.trackWealth && <strong>Value</strong>}
          <span />
        </ItemHeader>
        <div>
          {items.map((item, index) => {
            const qty = parseFloat(item.qty) || 1;
            const unitBulk = parseFloat(item.bulk) || 0;
            const isZeroSlot = unitBulk === 0;
            const isBackpack = item.name.toLowerCase() === 'backpack';
            let totalBulkDisplay = 0;
            if (isBackpack) {
              totalBulkDisplay = Math.max(0, qty - 1) * 1 + (qty > 0 ? unitBulk : 0);
            } else if (isZeroSlot) {
              totalBulkDisplay = Math.ceil(qty / 10);
            } else {
              totalBulkDisplay = Math.ceil(qty * unitBulk);
            }

            return (
              <ItemRow
                key={item.id}
                $trackSlots={systemConfig.inventory.trackEncumbrance}
                $trackValue={systemConfig.inventory.trackWealth}
              >
                <Input
                  placeholder='Item Name'
                  value={item.name}
                  onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                />
                <Input
                  type='number'
                  placeholder='Qty'
                  min='1'
                  value={item.qty}
                  onChange={(e) => handleItemChange(index, 'qty', e.target.value)}
                />
                {systemConfig.inventory.trackEncumbrance && (
                  <Input
                    type='number'
                    placeholder='Slots'
                    min='0'
                    value={totalBulkDisplay}
                    onChange={(e) => {
                      const newTotalBulk = parseFloat(e.target.value) || 0;
                      const newUnitBulk = newTotalBulk / (qty || 1);
                      handleItemChange(index, 'bulk', newUnitBulk);
                    }}
                  />
                )}
                {systemConfig.inventory.trackWealth && (
                  <Input
                    placeholder='Value'
                    value={item.value}
                    onChange={(e) => handleItemChange(index, 'value', e.target.value)}
                  />
                )}
                <DeleteButton
                  $isDarkMode={theme === 'dark'}
                  onClick={() => handleRemoveItem(index)}
                >
                  <img src={trashIcon} alt='Delete Item' />
                </DeleteButton>
              </ItemRow>
            );
          })}
        </div>
      </Section>
      <SelectionModal
        isOpen={isPackModalOpen}
        onClose={() => setIsPackModalOpen(false)}
        title='Choose Starting Pack'
        items={allPacksWithMeta}
        onSelect={handleSelectPack}
        renderItem={renderPackItem}
        searchKeys={['Pack', 'Contents']}
        filterConfig={[{ key: 'type', label: 'Filter' }]}
      />
      <SelectionModal
        isOpen={isAddItemModalOpen}
        onClose={() => setIsAddItemModalOpen(false)}
        title='Add an Item'
        items={allItemsList}
        onSelect={() => {}}
        renderItem={renderItemSelectItem}
        searchKeys={['name', 'desc']}
        filterConfig={[
          { key: 'value', label: 'Value (Copper)', type: 'range', parseValue: parseCost },
          { key: 'type', label: 'Item Type' },
        ]}
        enableSelection={true}
        customActionsOnSelect={(selectedItem) => (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              onClick={() => handleLootItem(selectedItem)}
              disabled={!selectedItem}
              className='secondary'
              style={{ flex: 1 }}
            >
              Loot Item
            </Button>
            <Button
              onClick={() => handleBuyItem(selectedItem)}
              disabled={!selectedItem}
              style={{ flex: 1 }}
            >
              Buy Item
            </Button>
          </div>
        )}
        customActionSlot={
          <Button onClick={handleAddCustomItem} className='secondary' style={{ width: '100%' }}>
            + Add Custom Blank Item
          </Button>
        }
      />
      <WealthModal
        isOpen={isWealthModalOpen}
        onClose={() => setIsWealthModalOpen(false)}
        onAdjust={handleAdjustWealth}
        currencies={systemConfig.inventory.currencies}
      />
      <SelectionModal
        isOpen={isAddRelicModalOpen}
        onClose={() => setIsAddRelicModalOpen(false)}
        title='Add Relic'
        items={allRelicsList}
        onSelect={handleAddRelic}
        renderItem={renderRelicItem}
        searchKeys={['name', 'lore']}
      />

      {/* --- BANK MODAL --- */}
      <Modal
        isOpen={isBankModalOpen}
        onClose={() => setIsBankModalOpen(false)}
        title='Bank Storage'
      >
        <BankContainer>
          {/* Left Column: Inventory */}
          <BankColumn>
            <h3>Inventory ({items.length})</h3>
            {items.length === 0 ? (
              <p style={{ fontStyle: 'italic', color: '#888' }}>Empty</p>
            ) : (
              items.map((item, index) => (
                <BankItemRow key={item.id}>
                  <div className='details'>
                    <strong>{item.name}</strong>
                    <span className='sub'>
                      Qty: {item.qty} | Slots: {item.bulk}
                    </span>
                  </div>
                  <TransferButton onClick={() => handleDeposit(index)}>
                    Deposit &rarr;
                  </TransferButton>
                </BankItemRow>
              ))
            )}
          </BankColumn>

          {/* Right Column: Bank */}
          <BankColumn>
            <h3>Bank Storage ({bank.length})</h3>
            {bank.length === 0 ? (
              <p style={{ fontStyle: 'italic', color: '#888' }}>Empty</p>
            ) : (
              bank.map((item, index) => (
                <BankItemRow key={item.id}>
                  <TransferButton onClick={() => handleWithdraw(index)}>
                    &larr; Withdraw
                  </TransferButton>
                  <div className='details' style={{ textAlign: 'right' }}>
                    <strong>{item.name}</strong>
                    <span className='sub'>Qty: {item.qty}</span>
                  </div>
                </BankItemRow>
              ))
            )}
          </BankColumn>
        </BankContainer>
      </Modal>
    </InventoryContainer>
  );
};
