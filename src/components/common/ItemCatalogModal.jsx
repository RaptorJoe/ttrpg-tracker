import React, { useEffect, useMemo, useState } from 'react';
import { FiEdit3, FiMinus, FiPackage, FiPlus, FiShoppingBag, FiX } from 'react-icons/fi';
import {
  calculateTotalBaseValue,
  formatBaseToCoins,
  parseCostToBase,
} from '../../utils/currencyUtils';
import {
  generateRandomMagicItem,
  generateRandomTreasure,
  generateRandomLuxuryOrGem,
} from '../../utils/treasureGenerator';

const isBackpackItem = (item) =>
  item?.id === 'gear_backpack' || item?.name?.trim().toLowerCase() === 'backpack';
const isMagicItemEntry = (item) =>
  Boolean(
    item?.isMagicItem ||
    item?.isMagical ||
    (Number(item?.magicBonus) || 0) !== 0 ||
    String(item?.category || '').toLowerCase() === 'magic item',
  );

export const ItemCatalogModal = ({
  isOpen,
  lockedCategory = null, // e.g. 'Weapon', 'Armor', 'Magic Item', or null for all
  systemConfig = {},
  currencies = [],
  heldWealthMap = {},
  storedWealthMap = {},
  colorTheme = 'var(--theme-color)',
  onClose,
  onLootItem,
  onBuyItem,
  onOpenCustom, // (templateItemOrNull) => void
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilters, setCategoryFilters] = useState({});
  const [traitFilters, setTraitFilters] = useState({});
  const [filterLogic, setFilterLogic] = useState('OR');
  const [costRange, setCostRange] = useState({ min: '', max: '' });
  const [selectedItem, setSelectedItem] = useState(null);
  const [actionQtyInput, setActionQtyInput] = useState('1');
  const [priceInput, setPriceInput] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [activeMode, setActiveMode] = useState('catalog'); // 'catalog' | 'random'
  const [showMagicItems, setShowMagicItems] = useState(
    () => String(lockedCategory || '').toLowerCase() === 'magic item',
  );
  const [selectedTreasureTable, setSelectedTreasureTable] = useState('0-3');
  const [selectedMagicType, setSelectedMagicType] = useState('Random');
  const [rolledPreview, setRolledPreview] = useState(null);

  const refData = useMemo(() => systemConfig?.referenceData || {}, [systemConfig?.referenceData]);
  const treasureTables = useMemo(() => refData.treasureTables || {}, [refData]);
  const treasureTableKeys = useMemo(() => Object.keys(treasureTables), [treasureTables]);
  const magicItemTables = refData.magicItemTables || null;
  const hasRandomTables =
    treasureTableKeys.length > 0 ||
    Boolean(magicItemTables) ||
    Boolean(refData.gemstones) ||
    Boolean(refData.luxuryItems);

  const invConfig = useMemo(() => systemConfig?.inventory || {}, [systemConfig]);
  const encumbranceMode = invConfig.encumbranceMode || 'slots';
  const trackWealth =
    (systemConfig?.wealth?.trackWealth ?? currencies.length > 0) && currencies.length > 0;

  const allCatalogItems = useMemo(
    () => [
      ...(refData.items || []),
      ...(refData.weapons || []),
      ...(refData.armor || []),
      ...(refData.magicItems || []),
    ],
    [refData],
  );

  const catalogById = useMemo(
    () => new Map(allCatalogItems.filter((i) => i.id).map((i) => [i.id, i])),
    [allCatalogItems],
  );

  const isLockedToMagic = String(lockedCategory || '').toLowerCase() === 'magic item';

  const hasMagicItems = useMemo(() => allCatalogItems.some(isMagicItemEntry), [allCatalogItems]);

  const scopedCatalog = useMemo(() => {
    const baseList =
      isLockedToMagic || showMagicItems
        ? allCatalogItems
        : allCatalogItems.filter((item) => !isMagicItemEntry(item));

    if (!lockedCategory) return baseList;
    const target = lockedCategory.toLowerCase();
    return baseList.filter((item) => String(item.category || '').toLowerCase() === target);
  }, [allCatalogItems, lockedCategory, showMagicItems, isLockedToMagic]);
  const availableCategories = useMemo(() => {
    if (lockedCategory) return [];
    const set = new Set();
    scopedCatalog.forEach((item) => {
      const cat = item.category || item.type;
      if (cat) set.add(cat);
    });
    return [...set].sort();
  }, [scopedCatalog, lockedCategory]);

  const availableTraits = useMemo(() => {
    if (!lockedCategory) return [];
    const set = new Set();
    scopedCatalog.forEach((item) => {
      const props = Array.isArray(item.properties) ? item.properties : [];
      props.forEach((prop) => {
        if (prop && String(prop).trim()) set.add(String(prop).trim());
      });
    });
    return [...set].sort();
  }, [scopedCatalog, lockedCategory]);

  const filteredCatalog = useMemo(() => {
    return scopedCatalog
      .filter((item) => {
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          const haystack = [
            item.name,
            item.description,
            item.desc,
            item.benefit,
            item.curse,
            Array.isArray(item.properties) ? item.properties.join(' ') : '',
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        const itemBaseCost = parseCostToBase(item.value, currencies);
        if (costRange.min !== '' && !isNaN(parseFloat(costRange.min))) {
          if (itemBaseCost < parseFloat(costRange.min)) return false;
        }
        if (costRange.max !== '' && !isNaN(parseFloat(costRange.max))) {
          if (itemBaseCost > parseFloat(costRange.max)) return false;
        }

        const activeCategoryEntries = Object.entries(categoryFilters);
        if (!lockedCategory && activeCategoryEntries.length > 0) {
          const itemCat = item.category || item.type || '';
          const evaluateCat = ([cat, state]) =>
            state === 'include' ? itemCat === cat : itemCat !== cat;
          const passesCategories =
            filterLogic === 'AND'
              ? activeCategoryEntries.every(evaluateCat)
              : activeCategoryEntries.some(evaluateCat);
          if (!passesCategories) return false;
        }

        const activeTraitEntries = Object.entries(traitFilters);
        if (lockedCategory && activeTraitEntries.length > 0) {
          const itemProps = (Array.isArray(item.properties) ? item.properties : []).map((p) =>
            String(p).trim(),
          );
          const evaluateTrait = ([trait, state]) =>
            state === 'include' ? itemProps.includes(trait) : !itemProps.includes(trait);
          const passesTraits =
            filterLogic === 'AND'
              ? activeTraitEntries.every(evaluateTrait)
              : activeTraitEntries.some(evaluateTrait);
          if (!passesTraits) return false;
        }

        return true;
      })
      .sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''), undefined, {
          sensitivity: 'base',
        }),
      );
  }, [
    scopedCatalog,
    searchTerm,
    currencies,
    costRange.min,
    costRange.max,
    categoryFilters,
    traitFilters,
    lockedCategory,
    filterLogic,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    setSearchTerm('');
    setCategoryFilters({});
    setCostRange({ min: '', max: '' });
    setSelectedItem(null);
    setActionQtyInput('1');
    setPriceInput('');
    setFeedbackMsg(null);
    setTraitFilters({});
    setActiveMode('catalog');
    setRolledPreview(null);
    setShowMagicItems(String(lockedCategory || '').toLowerCase() === 'magic item');
    if (treasureTableKeys.length > 0 && !treasureTableKeys.includes(selectedTreasureTable)) {
      setSelectedTreasureTable(treasureTableKeys[0]);
    }
  }, [isOpen, lockedCategory, treasureTableKeys, selectedTreasureTable]);

  useEffect(() => {
    if (!selectedItem) {
      setPriceInput('');
      return;
    }
    setPriceInput(selectedItem.value || selectedItem.cost || '');
    setFeedbackMsg(null);
  }, [selectedItem]);

  if (!isOpen) return null;

  const parsedActionQty = Math.max(1, parseInt(actionQtyInput, 10) || 1);
  const categoryLabel = lockedCategory || 'Item';

  const handleRollTreasure = () => {
    const tableKey = treasureTableKeys.includes(selectedTreasureTable)
      ? selectedTreasureTable
      : treasureTableKeys[0];
    const item = generateRandomTreasure(systemConfig, tableKey);
    if (item) {
      setRolledPreview(item);
      setFeedbackMsg(null);
    }
  };

  const handleRollMagicItem = () => {
    const item = generateRandomMagicItem(systemConfig, {
      type: selectedMagicType === 'Random' ? undefined : selectedMagicType,
    });
    if (item) {
      setRolledPreview(item);
      setFeedbackMsg(null);
    }
  };

  const handleRollMundane = (kind) => {
    const item = generateRandomLuxuryOrGem(systemConfig, kind);
    if (item) {
      setRolledPreview(item);
      setFeedbackMsg(null);
    }
  };

  const handleAcceptRolled = () => {
    if (!rolledPreview || !onLootItem) return;
    const qty = Math.max(1, Number(rolledPreview.quantity) || 1);
    onLootItem(rolledPreview, qty);
    setFeedbackMsg({
      type: 'success',
      text: `Looted ${qty}x ${rolledPreview.name}`,
    });
    setRolledPreview(null);
  };

  const toggleCategoryTag = (cat) => {
    setCategoryFilters((prev) => {
      const next = { ...prev };
      if (next[cat] === 'include') next[cat] = 'exclude';
      else if (next[cat] === 'exclude') delete next[cat];
      else next[cat] = 'include';
      return next;
    });
  };

  const toggleTraitTag = (trait) => {
    setTraitFilters((prev) => {
      const next = { ...prev };
      if (next[trait] === 'include') next[trait] = 'exclude';
      else if (next[trait] === 'exclude') delete next[trait];
      else next[trait] = 'include';
      return next;
    });
  };

  // Expands equipment packs (e.g., Crawling Kit) or applies bundle multiples (e.g., Rations (3))
  const resolvePurchaseGrant = (catalogItem, bundleCount) => {
    if (Array.isArray(catalogItem.contents) && catalogItem.contents.length > 0) {
      return catalogItem.contents
        .map((entry) => {
          const childTemplate = catalogById.get(entry.itemId);
          if (!childTemplate) return null;
          const { slots: _ignoredPackSlots, ...cleanTemplate } = childTemplate;
          return {
            item: cleanTemplate,
            totalQty: (Number(entry.quantity) || 1) * bundleCount,
          };
        })
        .filter(Boolean);
    }

    const packMultiplier = Math.max(1, Number(catalogItem.quantity) || 1);
    return [{ item: catalogItem, totalQty: bundleCount * packMultiplier }];
  };

  const handleConfirmLoot = () => {
    if (!selectedItem || !onLootItem) return;
    const qty = parsedActionQty;
    setActionQtyInput(String(qty));

    const itemWithPrice = {
      ...selectedItem,
      value: priceInput.trim() || selectedItem.value || '',
    };
    const grants = resolvePurchaseGrant(itemWithPrice, qty);
    grants.forEach(({ item, totalQty }) => onLootItem(item, totalQty));

    const totalAdded = grants.reduce((sum, g) => sum + g.totalQty, 0);
    setFeedbackMsg({
      type: 'success',
      text:
        grants.length > 1
          ? `Looted ${qty}x ${selectedItem.name} (${totalAdded} items added)`
          : totalAdded !== qty
            ? `Looted ${qty}x ${selectedItem.name} (+${totalAdded})`
            : `Looted ${qty}x ${selectedItem.name}`,
    });
  };

  const handleConfirmBuy = () => {
    if (!selectedItem || !onBuyItem) return;
    const qty = parsedActionQty;
    setActionQtyInput(String(qty));

    const unitCostStr = priceInput.trim();
    const totalCostBase = parseCostToBase(unitCostStr, currencies) * qty;
    const carriedBase = calculateTotalBaseValue(heldWealthMap, currencies);
    const stashBase = calculateTotalBaseValue(storedWealthMap, currencies);

    if (totalCostBase > 0 && carriedBase + stashBase < totalCostBase) {
      setFeedbackMsg({
        type: 'error',
        text: 'Insufficient funds across carried wealth and stash.',
      });
      return;
    }

    const usedStash = totalCostBase > carriedBase;
    const itemToBuy = { ...selectedItem, value: unitCostStr, cost: unitCostStr };
    const ok = onBuyItem(itemToBuy, qty);
    if (ok === false) {
      setFeedbackMsg({
        type: 'error',
        text: 'Insufficient funds for that purchase.',
      });
      return;
    }

    const grants = resolvePurchaseGrant(itemToBuy, qty);
    const totalAdded = grants.reduce((sum, g) => sum + g.totalQty, 0);
    const detailSuffix =
      grants.length > 1 ? ` (${totalAdded} items)` : totalAdded !== qty ? ` (+${totalAdded})` : '';

    setFeedbackMsg({
      type: 'success',
      text: `Purchased ${qty}x ${selectedItem.name}${detailSuffix}${usedStash ? ' — pulled remainder from Stash' : ''}`,
    });
  };

  const handleOpenCustom = () => {
    const payload = selectedItem
      ? {
          ...selectedItem,
          value: priceInput.trim() || selectedItem.value || selectedItem.cost || '',
        }
      : null;
    onOpenCustom?.(payload);
  };

  const totalPriceLabel = priceInput.trim()
    ? formatBaseToCoins(parseCostToBase(priceInput, currencies) * parsedActionQty, currencies)
    : '';

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: 'var(--spacing-md)',
    },
    modalCard: {
      backgroundColor: 'var(--bg-panel)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      width: '100%',
      maxWidth: '640px',
      maxHeight: '85vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 'var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
      gap: 'var(--spacing-sm)',
    },
    modeBar: {
      display: 'flex',
      gap: '8px',
      padding: '8px var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
    },
    modeTab: (isActive) => ({
      padding: '6px 12px',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isActive ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isActive ? colorTheme : 'var(--bg-panel)',
      color: isActive ? '#fff' : 'var(--text-primary)',
      fontSize: '0.85rem',
      fontWeight: isActive ? 'bold' : 'normal',
      cursor: 'pointer',
    }),
    modalBody: {
      padding: 'var(--spacing-md)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',
    },
    input: {
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.95rem',
      width: '100%',
      boxSizing: 'border-box',
    },
    select: {
      padding: '7px 10px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.9rem',
    },
    secondaryBtn: {
      padding: '7px 12px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    qtyStepperBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '32px',
      height: '36px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      flexShrink: 0,
    },
    tagBtn: (state) => ({
      padding: '4px 8px',
      borderRadius: 'var(--radius-sm)',
      fontSize: '0.8rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      border: '1px solid var(--border-color)',
      backgroundColor:
        state === 'include'
          ? 'var(--color-buff, #27ae60)'
          : state === 'exclude'
            ? 'var(--color-debuff, #e53935)'
            : 'var(--bg-surface)',
      color: state ? '#fff' : 'var(--text-primary)',
    }),
    catalogItem: (isSelected) => ({
      padding: 'var(--spacing-sm) var(--spacing-md)',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isSelected ? `${colorTheme}18` : 'var(--bg-surface)',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    }),
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center' }}>
            {/* Mode Switcher */}
            {hasRandomTables && (
              <div>
                <button
                  type='button'
                  onClick={() => {
                    setActiveMode('catalog');
                    setFeedbackMsg(null);
                  }}
                  style={styles.modeTab(activeMode === 'catalog')}
                >
                  System Catalog ({scopedCatalog.length})
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setActiveMode('random');
                    setFeedbackMsg(null);
                  }}
                  style={styles.modeTab(activeMode === 'random')}
                >
                  🎲 Random Treasure
                </button>
              </div>
            )}
            {onOpenCustom && (
              <button
                type='button'
                onClick={handleOpenCustom}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                <FiPlus size={15} />
                Custom {categoryLabel}
              </button>
            )}
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label='Close Modal'
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={styles.modalBody}>
          {feedbackMsg && (
            <div
              style={{
                padding: 'var(--spacing-xs) var(--spacing-sm)',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                backgroundColor:
                  feedbackMsg.type === 'error'
                    ? 'rgba(229, 57, 53, 0.15)'
                    : 'rgba(39, 174, 96, 0.15)',
                color:
                  feedbackMsg.type === 'error'
                    ? 'var(--color-debuff, #e53935)'
                    : 'var(--color-buff, #27ae60)',
              }}
            >
              {feedbackMsg.text}
            </div>
          )}

          {/* === RANDOM GENERATOR MODE === */}
          {activeMode === 'random' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {treasureTableKeys.length > 0 && (
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}
                >
                  <select
                    value={selectedTreasureTable}
                    onChange={(e) => setSelectedTreasureTable(e.target.value)}
                    style={styles.select}
                  >
                    {treasureTableKeys.map((key) => (
                      <option key={key} value={key}>
                        {treasureTables[key]?.label || key}
                      </option>
                    ))}
                  </select>
                  <button type='button' onClick={handleRollTreasure} style={styles.secondaryBtn}>
                    Roll Treasure
                  </button>
                </div>
              )}

              {magicItemTables && (
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}
                >
                  <select
                    value={selectedMagicType}
                    onChange={(e) => setSelectedMagicType(e.target.value)}
                    style={styles.select}
                  >
                    <option value='Random'>Random Magic Type</option>
                    {(magicItemTables.types || []).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <button type='button' onClick={handleRollMagicItem} style={styles.secondaryBtn}>
                    Roll Magic Item
                  </button>
                </div>
              )}

              {(refData.gemstones || refData.luxuryItems) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {refData.gemstones && (
                    <button
                      type='button'
                      onClick={() => handleRollMundane('gem')}
                      style={styles.secondaryBtn}
                    >
                      Roll Gemstone
                    </button>
                  )}
                  {refData.luxuryItems && (
                    <button
                      type='button'
                      onClick={() => handleRollMundane('luxury')}
                      style={styles.secondaryBtn}
                    >
                      Roll Luxury Item
                    </button>
                  )}
                </div>
              )}

              {rolledPreview && (
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${colorTheme}`,
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <div
                    style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}
                  >
                    {rolledPreview.name}
                  </div>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '6px',
                    }}
                  >
                    {rolledPreview.category}
                    {rolledPreview.value ? ` • ${rolledPreview.value}` : ''}
                  </div>
                  {rolledPreview.description && (
                    <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>
                      {rolledPreview.description}
                    </p>
                  )}
                  {rolledPreview.benefit && (
                    <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>
                      <strong style={{ color: colorTheme }}>Benefit:</strong>{' '}
                      {rolledPreview.benefit}
                    </p>
                  )}
                  {rolledPreview.curse && (
                    <p style={{ margin: '4px 0', color: 'var(--color-debuff, #e53935)' }}>
                      <strong>Curse:</strong> {rolledPreview.curse}
                    </p>
                  )}
                  {rolledPreview.personality && (
                    <p style={{ margin: '4px 0', color: 'var(--text-secondary)' }}>
                      <strong>Personality:</strong> {rolledPreview.personality}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    {onLootItem && (
                      <button
                        type='button'
                        onClick={handleAcceptRolled}
                        style={{
                          backgroundColor: colorTheme,
                          color: '#fff',
                          border: 'none',
                          fontWeight: 'bold',
                          padding: '6px 12px',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                        }}
                      >
                        Add to Inventory
                      </button>
                    )}
                    <button
                      type='button'
                      onClick={() => setRolledPreview(null)}
                      style={styles.secondaryBtn}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === CATALOG MODE === */}
          {activeMode === 'catalog' && (
            <>
              {/* Search & Cost Range */}
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                <input
                  type='text'
                  placeholder={`Search ${categoryLabel.toLowerCase()}s by name or description...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ ...styles.input, flex: '2 1 200px' }}
                />
                {trackWealth && (
                  <div
                    style={{ display: 'flex', gap: '4px', flex: '1 1 140px', alignItems: 'center' }}
                  >
                    <input
                      type='number'
                      placeholder='Min Cost'
                      value={costRange.min}
                      onChange={(e) => setCostRange((p) => ({ ...p, min: e.target.value }))}
                      style={styles.input}
                    />
                    <span style={{ color: 'var(--text-secondary)' }}>–</span>
                    <input
                      type='number'
                      placeholder='Max Cost'
                      value={costRange.max}
                      onChange={(e) => setCostRange((p) => ({ ...p, max: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                )}
              </div>
              {hasMagicItems && !isLockedToMagic && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type='button'
                    onClick={() => {
                      setShowMagicItems((prev) => !prev);
                      setSelectedItem(null);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${showMagicItems ? colorTheme : 'var(--border-color)'}`,
                      backgroundColor: showMagicItems ? `${colorTheme}22` : 'var(--bg-surface)',
                      color: showMagicItems ? colorTheme : 'var(--text-primary)',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type='checkbox'
                      checked={showMagicItems}
                      readOnly
                      style={{ margin: 0, cursor: 'pointer' }}
                    />
                    <span>Show Magic Items</span>
                  </button>
                </div>
              )}
              {/* Category Filter Tags (only when un-locked) */}
              {availableCategories.length > 0 && (
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}
                >
                  <button
                    type='button'
                    onClick={() => setFilterLogic((l) => (l === 'OR' ? 'AND' : 'OR'))}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Match: {filterLogic}
                  </button>
                  {availableCategories.map((cat) => {
                    const state = categoryFilters[cat];
                    const prefix = state === 'include' ? '[+] ' : state === 'exclude' ? '[−] ' : '';
                    return (
                      <button
                        key={cat}
                        type='button'
                        style={styles.tagBtn(state)}
                        onClick={() => toggleCategoryTag(cat)}
                      >
                        {prefix}
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Trait Filter Tags (only when locked to a category) */}
              {availableTraits.length > 0 && (
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}
                >
                  <button
                    type='button'
                    onClick={() => setFilterLogic((l) => (l === 'OR' ? 'AND' : 'OR'))}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Match: {filterLogic}
                  </button>
                  {availableTraits.map((trait) => {
                    const state = traitFilters[trait];
                    const prefix = state === 'include' ? '[+] ' : state === 'exclude' ? '[−] ' : '';
                    return (
                      <button
                        key={trait}
                        type='button'
                        style={styles.tagBtn(state)}
                        onClick={() => toggleTraitTag(trait)}
                      >
                        {prefix}
                        {trait}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Catalog List */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--spacing-xs)',
                  maxHeight: '50vh',
                  overflowY: 'auto',
                }}
              >
                {filteredCatalog.length === 0 ? (
                  <div
                    style={{
                      color: 'var(--text-secondary)',
                      textAlign: 'center',
                      padding: 'var(--spacing-md)',
                    }}
                  >
                    No matching {categoryLabel.toLowerCase()}s found.
                  </div>
                ) : (
                  filteredCatalog.map((item, idx) => {
                    const isSelected = selectedItem === item;
                    const sizeLabel =
                      encumbranceMode === 'slots'
                        ? isBackpackItem(item)
                          ? '0 slots (1st)'
                          : item.perSlot
                            ? `1 slot per ${item.perSlot}`
                            : `${item.slots ?? 1} ${(item.slots ?? 1) === 1 ? 'slot' : 'slots'}`
                        : `${item.weight ?? 0} wt`;

                    return (
                      <div
                        key={item.id ?? item.name ?? idx}
                        style={styles.catalogItem(isSelected)}
                        onClick={() => {
                          setSelectedItem(item);
                          setFeedbackMsg(null);
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontWeight: 'bold',
                          }}
                        >
                          <span style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                          <span style={{ color: colorTheme, fontSize: '0.9rem' }}>
                            {item.value || 'Free'} • {sizeLabel}
                          </span>
                        </div>
                        {(item.description || item.desc) && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {item.description || item.desc}
                          </div>
                        )}
                        {item.benefit && (
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            <strong style={{ color: colorTheme }}>Benefit:</strong> {item.benefit}
                          </div>
                        )}
                        {item.curse && (
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            <strong style={{ color: 'var(--color-debuff, #e53935)' }}>
                              Curse:
                            </strong>{' '}
                            {item.curse}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Bottom Action Bar: Qty, Editable Price, Customize, Loot, Buy */}
              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: 'var(--spacing-sm)',
                  display: 'flex',
                  gap: 'var(--spacing-sm)',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <label
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 'bold',
                      color: 'var(--text-secondary)',
                      marginRight: '2px',
                    }}
                  >
                    Qty:
                  </label>
                  <button
                    type='button'
                    onClick={() => setActionQtyInput(String(Math.max(1, parsedActionQty - 1)))}
                    aria-label='Decrease quantity'
                    style={styles.qtyStepperBtn}
                  >
                    <FiMinus size={14} />
                  </button>
                  <input
                    type='number'
                    min='1'
                    value={actionQtyInput}
                    onChange={(e) => setActionQtyInput(e.target.value)}
                    onBlur={() => setActionQtyInput(String(parsedActionQty))}
                    style={{ ...styles.input, width: '58px', textAlign: 'center' }}
                  />
                  <button
                    type='button'
                    onClick={() => setActionQtyInput(String(parsedActionQty + 1))}
                    aria-label='Increase quantity'
                    style={styles.qtyStepperBtn}
                  >
                    <FiPlus size={14} />
                  </button>
                </div>

                {trackWealth && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <label
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 'bold',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Price:
                    </label>
                    <input
                      type='text'
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      disabled={!selectedItem}
                      placeholder='e.g. 10 gp'
                      style={{ ...styles.input, width: '92px' }}
                    />
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    flex: '1 1 240px',
                    justifyContent: 'flex-end',
                  }}
                >
                  {onOpenCustom && (
                    <button
                      type='button'
                      disabled={!selectedItem}
                      onClick={handleOpenCustom}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: 'var(--spacing-sm) 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontWeight: 'bold',
                        cursor: selectedItem ? 'pointer' : 'not-allowed',
                        opacity: selectedItem ? 1 : 0.5,
                      }}
                    >
                      <FiEdit3 size={15} />
                      Customize
                    </button>
                  )}

                  {onLootItem && (
                    <button
                      type='button'
                      disabled={!selectedItem}
                      onClick={handleConfirmLoot}
                      style={{
                        flex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: 'var(--spacing-sm)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontWeight: 'bold',
                        cursor: selectedItem ? 'pointer' : 'not-allowed',
                        opacity: selectedItem ? 1 : 0.5,
                      }}
                    >
                      <FiPackage size={16} />
                      Loot
                    </button>
                  )}

                  {trackWealth && onBuyItem && (
                    <button
                      type='button'
                      disabled={!selectedItem}
                      onClick={handleConfirmBuy}
                      style={{
                        flex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: 'var(--spacing-sm)',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        backgroundColor: colorTheme,
                        color: '#fff',
                        fontWeight: 'bold',
                        cursor: selectedItem ? 'pointer' : 'not-allowed',
                        opacity: selectedItem ? 1 : 0.5,
                      }}
                    >
                      <FiShoppingBag size={16} />
                      Buy{totalPriceLabel ? ` (${totalPriceLabel})` : ''}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
