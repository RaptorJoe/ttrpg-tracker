import React, { useState, useMemo, useEffect, useContext } from 'react';
import {
  FiMenu,
  FiPlus,
  FiMinus,
  FiArchive,
  FiDollarSign,
  FiTrash2,
  FiShoppingBag,
  FiPackage,
  FiArrowRight,
  FiArrowLeft,
  FiRotateCcw,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiAlertCircle,
} from 'react-icons/fi';
import { calculateItemEncumbrance, calculateCoinEncumbrance } from '../utils/encumbranceUtils';
import {
  parseCostToBase,
  formatBaseToCoins,
  normalizeWealthMap,
  calculateTotalBaseValue,
} from '../utils/currencyUtils';
import { ModalContext } from '../contexts/ModalContext';
import { CustomEquipmentModal } from '../components/common/CustomEquipmentModal';

const RESALE_TIERS = [
  { label: '100% (Full Value)', mult: 1 },
  { label: '75%', mult: 0.75 },
  { label: '50% (Standard)', mult: 0.5 },
  { label: '25%', mult: 0.25 },
];

const isBackpackItem = (item) =>
  item?.id === 'gear_backpack' || item?.name?.trim().toLowerCase() === 'backpack';

const getEffectiveItemSlots = (item, encumbranceMode, isFirstBackpack = false) => {
  if (encumbranceMode === 'weight') {
    return calculateItemEncumbrance(item, 'weight');
  }
  if (isBackpackItem(item)) {
    const qty = Math.max(0, Number(item.quantity) || 1);
    return isFirstBackpack ? Math.max(0, qty - 1) : qty;
  }
  return calculateItemEncumbrance(item, 'slots');
};

// --- INLINE EDITABLE MAX ENCUMBRANCE INPUT ---
const MaxEncumbranceInput = ({ value, isOverridden, onCommit }) => {
  const [draft, setDraft] = useState(String(value ?? 10));

  useEffect(() => {
    setDraft(String(value ?? 10));
  }, [value]);

  const commit = () => {
    const parsed = parseFloat(draft);
    if (isNaN(parsed) || parsed < 0) {
      setDraft(String(value ?? 10));
      return;
    }
    if (parsed !== value && onCommit) {
      onCommit(parsed);
    }
  };

  return (
    <input
      type='number'
      min='0'
      step='1'
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label='Maximum Encumbrance'
      style={{
        width: '54px',
        fontSize: '0.95rem',
        fontWeight: 'bold',
        textAlign: 'center',
        padding: '2px var(--spacing-xs)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-app)',
        color: isOverridden ? 'var(--color-warning, #f39c12)' : 'var(--text-primary)',
      }}
    />
  );
};

// --- INTERNAL ITEM ROW ---
const InventoryRow = ({
  item,
  itemId,
  isFirstBackpack = false,
  encumbranceMode,
  trackEncumbrance,
  trackWealth,
  allowEquip = true,
  colorTheme,
  isDraggable = false,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onQuantityChange,
  onPromptUseLast,
  onEquipToggle,
  onOpenActionModal,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasQuantity = item.quantity !== null && item.quantity !== undefined;
  const isEquipped = allowEquip && Boolean(item.equipped ?? item.isEquipped);
  const footprint = getEffectiveItemSlots(item, encumbranceMode, isFirstBackpack);

  const encumbranceBadgeText = useMemo(() => {
    if (!trackEncumbrance) return null;
    if (encumbranceMode === 'weight') {
      return `${footprint % 1 === 0 ? footprint : footprint.toFixed(1)} wt`;
    }
    if (isFirstBackpack && isBackpackItem(item)) {
      return `${footprint} ${footprint === 1 ? 'slot' : 'slots'} (1st free)`;
    }
    if (item.perSlot && Number(item.perSlot) > 1) {
      return `${footprint} ${footprint === 1 ? 'slot' : 'slots'} (${item.perSlot}/slot)`;
    }
    return `${footprint} ${footprint === 1 ? 'slot' : 'slots'}`;
  }, [trackEncumbrance, encumbranceMode, footprint, item, isFirstBackpack]);

  const handleDecrement = () => {
    const currentQty = Number(item.quantity) || 0;
    if (currentQty <= 1) {
      if (onPromptUseLast) {
        onPromptUseLast(item, itemId);
      } else if (onQuantityChange) {
        onQuantityChange(itemId, 0);
      }
      return;
    }

    if (onQuantityChange) {
      onQuantityChange(itemId, currentQty - 1);
    }
  };

  const iconActionBtn = (variant = 'default') => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    borderRadius: 'var(--radius-sm)',
    border: `1px solid ${
      variant === 'sell'
        ? 'var(--color-buff, #27ae60)'
        : variant === 'danger'
          ? 'var(--color-debuff, #e53935)'
          : 'var(--border-color)'
    }`,
    backgroundColor:
      variant === 'sell'
        ? 'rgba(39, 174, 96, 0.14)'
        : variant === 'danger'
          ? 'rgba(229, 57, 53, 0.14)'
          : 'var(--bg-surface)',
    color:
      variant === 'sell'
        ? 'var(--color-buff, #27ae60)'
        : variant === 'danger'
          ? 'var(--color-debuff, #e53935)'
          : 'var(--text-primary)',
    cursor: 'pointer',
    flexShrink: 0,
  });

  const stepperBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    cursor: 'pointer',
  };

  return (
    <div
      draggable={isDraggable}
      onDragStart={(e) => onDragStart && onDragStart(e, itemId)}
      onDragOver={(e) => onDragOver && onDragOver(e, itemId)}
      onDrop={(e) => onDrop && onDrop(e, itemId)}
      onDragEnd={onDragEnd}
      style={{
        borderTop: isDragOver ? `2px solid ${colorTheme}` : '2px solid transparent',
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: item.equipped ? `${colorTheme}15` : 'transparent',
        opacity: isDragging ? 0.45 : 1,
        transition: 'opacity 0.15s ease',
      }}
    >
      <div
        onClick={() => item.description && setIsExpanded((prev) => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--spacing-sm) var(--spacing-md)',
          gap: 'var(--spacing-sm)',
          cursor: item.description ? 'pointer' : 'default',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Drag Handle, Equip Checkbox & Name */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            flex: '1 1 180px',
            minWidth: 0,
          }}
        >
          {isDraggable && (
            <span
              title='Drag to reorder'
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                color: 'var(--text-secondary)',
                cursor: 'grab',
                flexShrink: 0,
              }}
            >
              <FiMenu size={16} />
            </span>
          )}

          {allowEquip && (
            <input
              type='checkbox'
              checked={isEquipped}
              onChange={(e) => onEquipToggle && onEquipToggle(itemId, e.target.checked)}
              aria-label={`Equip ${item.name}`}
              style={{
                width: '18px',
                height: '18px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
          )}
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '1.05rem',
                fontWeight: item.equipped && allowEquip ? 'bold' : 'normal',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-xs)',
              }}
            >
              <span>{item.name}</span>
              {item.description && (
                <span style={{ display: 'inline-flex', color: 'var(--text-secondary)' }}>
                  {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                </span>
              )}
            </div>
            {(item.category || item.value) && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {item.category && (
                  <span style={{ textTransform: 'uppercase', marginRight: 'var(--spacing-sm)' }}>
                    {item.category}
                  </span>
                )}
                {item.value && <span>Value: {item.value}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Right: Slots/Weight, Multiples, Sell, Trash */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            flexWrap: 'wrap',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {encumbranceBadgeText && (
            <span
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-color)',
                padding: '3px 7px',
                borderRadius: 'var(--radius-sm)',
                whiteSpace: 'nowrap',
              }}
            >
              {encumbranceBadgeText}
            </span>
          )}

          {hasQuantity && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
              <button
                type='button'
                className='interactive-item'
                style={stepperBtn}
                onClick={handleDecrement}
                title='Decrease quantity'
                aria-label='Decrease quantity'
              >
                <FiMinus size={14} />
              </button>
              <span
                style={{
                  minWidth: '24px',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  color: 'var(--text-primary)',
                }}
              >
                {item.quantity}
              </span>
              <button
                type='button'
                className='interactive-item'
                style={stepperBtn}
                onClick={() =>
                  onQuantityChange && onQuantityChange(itemId, (Number(item.quantity) || 0) + 1)
                }
                title='Increase quantity'
                aria-label='Increase quantity'
              >
                <FiPlus size={14} />
              </button>
            </div>
          )}

          {trackWealth && (
            <button
              type='button'
              className='interactive-item'
              style={iconActionBtn('sell')}
              onClick={() => onOpenActionModal && onOpenActionModal(item, itemId, 'sell')}
              title='Sell Item'
              aria-label={`Sell ${item.name}`}
            >
              <FiDollarSign size={15} />
            </button>
          )}

          <button
            type='button'
            className='interactive-item'
            style={iconActionBtn('danger')}
            onClick={() => onOpenActionModal && onOpenActionModal(item, itemId, 'trash')}
            title='Trash / Delete Item'
            aria-label={`Delete ${item.name}`}
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      </div>

      {/* Expandable Item Information */}
      {isExpanded && item.description && (
        <div
          style={{
            padding: 'var(--spacing-sm) var(--spacing-md)',
            fontSize: '0.9rem',
            lineHeight: 1.45,
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-panel)',
            borderTop: '1px dashed var(--border-color)',
          }}
        >
          {item.description}
        </div>
      )}
    </div>
  );
};

// --- MAIN EXPORTED INVENTORY MODULE ---
export const Inventory = ({
  data = [],
  vaultItems = [],
  vaultWealth = {},
  characterData = {},
  uiData = null,
  maxEncumbranceOverride = null,
  systemConfig = {},
  currencies = [],
  colorTheme = null,
  onQuantityChange,
  onEquipToggle,
  onReorderInventory,
  onLootItem,
  onBuyItem,
  onSellItem,
  onDepositItem,
  onWithdrawItem,
  onDepositWealth,
  onWithdrawWealth,
  onSetMaxEncumbrance,
}) => {
  const { openLedger } = useContext(ModalContext) || {};
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCustomCreatorOpen, setIsCustomCreatorOpen] = useState(false);
  const [modalMode, setModalMode] = useState('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilters, setCategoryFilters] = useState({});
  const [filterLogic, setFilterLogic] = useState('OR');
  const [costRange, setCostRange] = useState({ min: '', max: '' });
  const [selectedCatalogItem, setSelectedCatalogItem] = useState(null);
  const [actionQtyInput, setActionQtyInput] = useState('1');
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  // Vault Modal state
  const [isVaultModalOpen, setIsVaultModalOpen] = useState(false);

  // "Use your last [Item]?" confirmation modal state
  const [lastItemTarget, setLastItemTarget] = useState(null);

  // Custom item form state
  const [customForm, setCustomForm] = useState({
    name: '',
    category: 'gear',
    quantity: '1',
    slots: '1',
    perSlot: '',
    weight: '0',
    value: '',
    description: '',
  });

  // Resale / Trash Modal state
  const [itemActionTarget, setItemActionTarget] = useState(null);
  const [actionTargetQtyInput, setActionTargetQtyInput] = useState('1');

  // Drag-and-drop reorder state
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);

  const parsedActionQty = Math.max(1, parseInt(actionQtyInput, 10) || 1);

  const handleDragStart = (e, itemId) => {
    setDraggedItemId(itemId);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(itemId));
    }
  };

  const handleDragOver = (e, itemId) => {
    e.preventDefault();
    if (draggedItemId && draggedItemId !== itemId && dragOverItemId !== itemId) {
      setDragOverItemId(itemId);
    }
  };

  const handleDrop = (e, targetItemId) => {
    e.preventDefault();
    if (draggedItemId && draggedItemId !== targetItemId && onReorderInventory) {
      onReorderInventory(draggedItemId, targetItemId);
    }
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  const items = Array.isArray(data)
    ? data
    : Object.entries(data || {}).map(([id, item]) => ({ id, ...item }));

  const vaultList = Array.isArray(vaultItems) ? vaultItems : [];

  // Track which item index is the first carried backpack (0 slots)
  const firstBackpackIndex = useMemo(
    () => items.findIndex((item) => isBackpackItem(item)),
    [items],
  );

  // System inventory configuration
  const invConfig = useMemo(() => systemConfig?.inventory || {}, [systemConfig]);
  const trackEncumbrance = invConfig.trackEncumbrance ?? true;
  const encumbranceMode = invConfig.encumbranceMode || 'slots';
  const allowVault = invConfig.allowVault ?? true;
  const vaultLabel = invConfig.vaultLabel || 'Vault';

  const engineMax = uiData?.maxEncumbrance;
  const baseMaxEncumbrance =
    engineMax !== undefined && engineMax !== null
      ? Number(typeof engineMax === 'object' ? engineMax.value : engineMax)
      : (invConfig.defaultMax ?? (encumbranceMode === 'slots' ? 10 : 150));

  const rawOverride =
    characterData?.overrides?.maxEncumbrance !== undefined
      ? characterData.overrides.maxEncumbrance
      : maxEncumbranceOverride;

  const isMaxOverridden = rawOverride !== null && rawOverride !== undefined;
  const effectiveMaxEncumbrance = isMaxOverridden ? Number(rawOverride) : baseMaxEncumbrance;

  const encumbranceLedger = isMaxOverridden
    ? [{ source: 'Manual Override', value: effectiveMaxEncumbrance }]
    : engineMax?.ledger || [{ source: 'Base Capacity', value: baseMaxEncumbrance }];

  const handleEncumbranceContextMenu = (e) => {
    e.preventDefault();
    if (openLedger) {
      openLedger({
        title: encumbranceMode === 'slots' ? 'Gear Slots' : 'Carry Capacity',
        totalValue: effectiveMaxEncumbrance,
        ledger: encumbranceLedger,
        colorTheme: colorTheme || 'var(--theme-color)',
      });
    }
  };

  const heldWealthMap = useMemo(
    () => normalizeWealthMap(characterData?.wealth, currencies),
    [characterData?.wealth, currencies],
  );

  const storedWealthMap = useMemo(
    () => normalizeWealthMap(vaultWealth || characterData?.bankWealth, currencies),
    [vaultWealth, characterData?.bankWealth, currencies],
  );

  const sortedCurrencies = useMemo(
    () => [...currencies].sort((a, b) => (b.exchange || 1) - (a.exchange || 1)),
    [currencies],
  );

  const coinFootprint = useMemo(
    () => calculateCoinEncumbrance(heldWealthMap, currencies, invConfig),
    [heldWealthMap, currencies, invConfig],
  );

  const totalStoredCoins = useMemo(
    () => Object.values(storedWealthMap).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [storedWealthMap],
  );

  const usedEncumbrance = useMemo(() => {
    if (!trackEncumbrance) return 0;
    const gearTotal = items.reduce(
      (sum, item, idx) =>
        sum + getEffectiveItemSlots(item, encumbranceMode, idx === firstBackpackIndex),
      0,
    );
    return gearTotal + (encumbranceMode === 'slots' ? coinFootprint.slots : 0);
  }, [items, trackEncumbrance, encumbranceMode, firstBackpackIndex, coinFootprint.slots]);

  const isOverEncumbered = trackEncumbrance && usedEncumbrance > effectiveMaxEncumbrance;

  const trackWealth =
    (systemConfig?.wealth?.trackWealth ?? currencies.length > 0) && currencies.length > 0;

  // Catalog items
  const catalogItems = useMemo(() => {
    const ref = systemConfig?.referenceData || {};
    return [
      ...(ref.items || []),
      ...(ref.gear || []),
      ...(ref.weapons || []),
      ...(ref.armor || []),
      ...(systemConfig?.catalog?.items || []),
    ];
  }, [systemConfig]);

  const catalogById = useMemo(
    () => new Map(catalogItems.filter((i) => i.id).map((i) => [i.id, i])),
    [catalogItems],
  );

  const availableCategories = useMemo(() => {
    const set = new Set();
    catalogItems.forEach((item) => {
      const cat = item.category || item.type;
      if (cat) set.add(cat);
    });
    return [...set].sort();
  }, [catalogItems]);

  const filteredCatalog = useMemo(() => {
    const activeEntries = Object.entries(categoryFilters);

    return catalogItems.filter((item) => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchesName = item.name?.toLowerCase().includes(q);
        const matchesDesc = (item.description || item.desc || '').toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) return false;
      }

      const itemBaseCost = parseCostToBase(item.value, currencies);
      if (costRange.min !== '' && !isNaN(parseFloat(costRange.min))) {
        if (itemBaseCost < parseFloat(costRange.min)) return false;
      }
      if (costRange.max !== '' && !isNaN(parseFloat(costRange.max))) {
        if (itemBaseCost > parseFloat(costRange.max)) return false;
      }

      if (activeEntries.length > 0) {
        const itemCat = item.category || item.type;
        const evaluate = ([cat, state]) =>
          state === 'include' ? itemCat === cat : itemCat !== cat;

        const passes =
          filterLogic === 'AND' ? activeEntries.every(evaluate) : activeEntries.some(evaluate);
        if (!passes) return false;
      }

      return true;
    });
  }, [catalogItems, searchTerm, categoryFilters, filterLogic, costRange, currencies]);

  const toggleCategoryTag = (cat) => {
    setCategoryFilters((prev) => {
      const next = { ...prev };
      if (next[cat] === 'include') next[cat] = 'exclude';
      else if (next[cat] === 'exclude') delete next[cat];
      else next[cat] = 'include';
      return next;
    });
  };

  const openAddModal = () => {
    setModalMode(catalogItems.length > 0 ? 'catalog' : 'custom');
    setSearchTerm('');
    setSelectedCatalogItem(null);
    setActionQtyInput('1');
    setFeedbackMsg(null);
    setIsAddModalOpen(true);
  };

  // Expands equipment packs (e.g., Crawling Kit) or applies bundle multiples (e.g., Rations (3), Arrows (20))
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
    return [
      {
        item: catalogItem,
        totalQty: bundleCount * packMultiplier,
      },
    ];
  };

  const handleConfirmLoot = () => {
    if (!selectedCatalogItem || !onLootItem) return;
    const qty = parsedActionQty;
    setActionQtyInput(String(qty));

    const grants = resolvePurchaseGrant(selectedCatalogItem, qty);
    grants.forEach(({ item, totalQty }) => {
      onLootItem(item, totalQty);
    });

    const totalAdded = grants.reduce((sum, g) => sum + g.totalQty, 0);
    setFeedbackMsg({
      type: 'success',
      text:
        grants.length > 1
          ? `Looted ${qty}x ${selectedCatalogItem.name} (${totalAdded} items added)`
          : totalAdded !== qty
            ? `Looted ${qty}x ${selectedCatalogItem.name} (+${totalAdded})`
            : `Looted ${qty}x ${selectedCatalogItem.name}`,
    });
  };

  const handleConfirmBuy = () => {
    if (!selectedCatalogItem || !onBuyItem) return;
    const qty = parsedActionQty;
    setActionQtyInput(String(qty));

    const totalCostBase = parseCostToBase(selectedCatalogItem.value, currencies) * qty;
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
    const ok = onBuyItem(selectedCatalogItem, qty);
    if (ok === false) {
      setFeedbackMsg({
        type: 'error',
        text: 'Insufficient funds for that purchase.',
      });
      return;
    }

    const grants = resolvePurchaseGrant(selectedCatalogItem, qty);
    const totalAdded = grants.reduce((sum, g) => sum + g.totalQty, 0);
    const detailSuffix =
      grants.length > 1 ? ` (${totalAdded} items)` : totalAdded !== qty ? ` (+${totalAdded})` : '';

    setFeedbackMsg({
      type: 'success',
      text: `Purchased ${qty}x ${selectedCatalogItem.name}${detailSuffix}${usedStash ? ' — pulled remainder from Stash' : ''}`,
    });
  };

  const handleCreateCustomItem = (e) => {
    e.preventDefault();
    if (!customForm.name.trim() || !onLootItem) return;
    const cleanQty = Math.max(1, parseInt(customForm.quantity, 10) || 1);
    onLootItem(
      {
        ...customForm,
        quantity: cleanQty,
        slots: customForm.perSlot ? 1 : Number(customForm.slots) || 0,
        perSlot: customForm.perSlot ? Math.max(2, parseInt(customForm.perSlot, 10)) : undefined,
        weight: parseFloat(customForm.weight) || 0,
        isCustom: true,
      },
      cleanQty,
    );
    setCustomForm({
      name: '',
      category: 'gear',
      quantity: '1',
      slots: '1',
      perSlot: '',
      weight: '0',
      value: '',
      description: '',
    });
    setIsAddModalOpen(false);
  };

  const handleConfirmUseLast = () => {
    if (!lastItemTarget) return;
    if (onQuantityChange) {
      onQuantityChange(lastItemTarget.itemId, 0);
    }
    setLastItemTarget(null);
  };

  const openActionModal = (item, itemId, mode) => {
    setItemActionTarget({ item, itemId, mode });
    setActionTargetQtyInput('1');
  };

  const parsedActionTargetQty = itemActionTarget
    ? Math.min(
        Number(itemActionTarget.item.quantity) || 1,
        Math.max(1, parseInt(actionTargetQtyInput, 10) || 1),
      )
    : 1;

  const handleConfirmItemAction = (multiplier) => {
    if (!itemActionTarget || !onSellItem) return;
    onSellItem(itemActionTarget.itemId, parsedActionTargetQty, multiplier);
    setItemActionTarget(null);
  };

  const styles = {
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 'var(--spacing-sm) var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
      gap: 'var(--spacing-sm)',
      flexWrap: 'wrap',
    },
    encumbranceMeter: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      fontSize: '0.9rem',
      fontWeight: 'bold',
      color: isOverEncumbered ? 'var(--color-debuff, #e53935)' : 'var(--text-secondary)',
    },
    toolbarBtnGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      marginLeft: 'auto',
    },
    vaultBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      border: `1px solid ${colorTheme}`,
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
    addBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: colorTheme || 'var(--bg-surface)',
      color: '#fff',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '0.9rem',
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
    },
    modalBody: {
      padding: 'var(--spacing-md)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',
    },
    vaultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: 'var(--spacing-md)',
    },
    vaultColumn: {
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--spacing-sm)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-xs)',
      maxHeight: '52vh',
      overflowY: 'auto',
    },
    vaultRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      borderBottom: '1px solid var(--border-color)',
    },
    transferBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-panel)',
      color: 'var(--text-primary)',
      fontSize: '0.85rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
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
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Top Toolbar: Encumbrance Meter, Vault Button, Add Item Button */}
      <div style={styles.toolbar}>
        {trackEncumbrance ? (
          <div
            style={styles.encumbranceMeter}
            onContextMenu={handleEncumbranceContextMenu}
            title='Right-click / long-press for capacity breakdown'
          >
            <span>{encumbranceMode === 'slots' ? 'Slots:' : 'Weight:'}</span>
            <span
              style={{
                color: isOverEncumbered ? 'var(--color-debuff, #e53935)' : 'var(--text-primary)',
              }}
            >
              {encumbranceMode === 'slots' ? usedEncumbrance : usedEncumbrance.toFixed(1)}
            </span>
            <span>/</span>
            {onSetMaxEncumbrance ? (
              <MaxEncumbranceInput
                value={effectiveMaxEncumbrance}
                isOverridden={isMaxOverridden}
                onCommit={onSetMaxEncumbrance}
              />
            ) : (
              <span>{effectiveMaxEncumbrance}</span>
            )}
            {encumbranceMode === 'weight' && <span>wt</span>}
            {isMaxOverridden && onSetMaxEncumbrance && (
              <button
                type='button'
                onClick={() => onSetMaxEncumbrance(null)}
                title={`Reset to default (${baseMaxEncumbrance})`}
                aria-label='Reset maximum encumbrance'
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  padding: '4px',
                }}
              >
                <FiRotateCcw size={14} />
              </button>
            )}
            {isOverEncumbered && (
              <span
                style={{
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(229, 57, 53, 0.15)',
                  color: 'var(--color-debuff, #e53935)',
                }}
              >
                Overburdened
              </span>
            )}
          </div>
        ) : (
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
            Backpack ({items.length})
          </span>
        )}

        <div style={styles.toolbarBtnGroup}>
          {allowVault && (
            <button
              type='button'
              className='interactive-item'
              style={styles.vaultBtn}
              onClick={() => setIsVaultModalOpen(true)}
              title={`Open ${vaultLabel}`}
              aria-label={`Open ${vaultLabel}`}
            >
              <FiArchive size={16} />
              <span>{vaultLabel}</span>
              <span
                style={{
                  backgroundColor: colorTheme || 'var(--accent)',
                  color: '#fff',
                  borderRadius: '999px',
                  padding: '1px 7px',
                  fontSize: '0.75rem',
                }}
              >
                {vaultList.length + (totalStoredCoins > 0 ? 1 : 0)}
              </span>
            </button>
          )}
          {onLootItem && (
            <button
              type='button'
              className='interactive-item'
              style={styles.addBtn}
              onClick={() => setIsCustomCreatorOpen(true)}
            >
              + Custom Item / Magic Gear
            </button>
          )}
          <button
            type='button'
            className='interactive-item'
            style={styles.addBtn}
            onClick={openAddModal}
          >
            <FiPlus size={16} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Carried Coins Encumbrance Row */}
      {trackEncumbrance && invConfig.trackCoinEncumbrance && coinFootprint.totalCoins > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            padding: 'var(--spacing-sm) var(--spacing-md)',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor:
              coinFootprint.slots > 0 ? `${colorTheme || 'var(--accent)'}10` : 'var(--bg-surface)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ minWidth: 0, flex: '1 1 200px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>
                Coins ({coinFootprint.totalCoins.toLocaleString()})
              </strong>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-color)',
                  color: coinFootprint.slots > 0 ? colorTheme : 'var(--text-secondary)',
                }}
              >
                {coinFootprint.slots} {coinFootprint.slots === 1 ? 'slot' : 'slots'} (first{' '}
                {coinFootprint.freeCoins} free, {invConfig.coinsPerSlot ?? 100}/slot)
              </span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {sortedCurrencies
                .filter((c) => (heldWealthMap[c.id] || 0) > 0)
                .map((c) => `${heldWealthMap[c.id].toLocaleString()} ${c.symbol || c.name}`)
                .join(' • ')}
            </div>
          </div>

          {allowVault && (
            <button
              type='button'
              className='interactive-item'
              onClick={() => setIsVaultModalOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${colorTheme}`,
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              <FiArchive size={13} />
              <span>Store Coins</span>
            </button>
          )}
        </div>
      )}

      {/* Carried Backpack List */}
      {items.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', padding: 'var(--spacing-md)' }}>
          Backpack is empty.
        </div>
      ) : (
        items.map((item, index) => {
          const itemId = item.id ?? item.name ?? index;
          return (
            <InventoryRow
              key={itemId}
              item={item}
              itemId={itemId}
              isFirstBackpack={index === firstBackpackIndex}
              allowEquip={allowEquip}
              encumbranceMode={encumbranceMode}
              trackEncumbrance={trackEncumbrance}
              trackWealth={trackWealth}
              colorTheme={colorTheme}
              isDraggable={Boolean(onReorderInventory) && items.length > 1}
              isDragging={draggedItemId === itemId}
              isDragOver={dragOverItemId === itemId}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              onQuantityChange={onQuantityChange}
              onPromptUseLast={(targetItem, targetId) =>
                setLastItemTarget({ item: targetItem, itemId: targetId })
              }
              onEquipToggle={onEquipToggle}
              onOpenActionModal={openActionModal}
            />
          );
        })
      )}

      {/* === CONFIRM USE LAST ITEM MODAL === */}
      {lastItemTarget && (
        <div style={styles.overlay} onClick={() => setLastItemTarget(null)}>
          <div
            style={{ ...styles.modalCard, maxWidth: '380px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <h3
                style={{
                  margin: 0,
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                }}
              >
                <FiAlertCircle size={18} style={{ color: colorTheme || 'var(--accent)' }} />
                Use Last Item?
              </h3>
              <button
                type='button'
                onClick={() => setLastItemTarget(null)}
                aria-label='Close'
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

            <div style={styles.modalBody}>
              <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                Do you wish to use your last <strong>{lastItemTarget.item.name}</strong>? It will be
                removed from your inventory.
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--spacing-sm)',
                  marginTop: 'var(--spacing-xs)',
                }}
              >
                <button
                  type='button'
                  onClick={() => setLastItemTarget(null)}
                  style={{
                    flex: 1,
                    padding: 'var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type='button'
                  onClick={handleConfirmUseLast}
                  style={{
                    flex: 1,
                    padding: 'var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: colorTheme || 'var(--accent)',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Use Last
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === VAULT / BANK TRANSFER MODAL === */}
      {isVaultModalOpen && (
        <div style={styles.overlay} onClick={() => setIsVaultModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3
                style={{
                  margin: 0,
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                }}
              >
                <FiArchive size={18} />
                {vaultLabel} Storage
              </h3>
              <button
                type='button'
                onClick={() => setIsVaultModalOpen(false)}
                aria-label='Close Vault'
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

            <div style={styles.modalBody}>
              {trackWealth && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '6px',
                    }}
                  >
                    <strong
                      style={{
                        fontSize: '0.82rem',
                        textTransform: 'uppercase',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Coin Storage (Carried: {coinFootprint.totalCoins.toLocaleString()} coins •{' '}
                      {coinFootprint.slots} {coinFootprint.slots === 1 ? 'slot' : 'slots'})
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      Stored in {vaultLabel}: {totalStoredCoins.toLocaleString()} coins (0 slots)
                    </span>
                  </div>

                  {sortedCurrencies.map((curr) => {
                    const held = heldWealthMap[curr.id] || 0;
                    const stored = storedWealthMap[curr.id] || 0;

                    return (
                      <div
                        key={curr.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 8px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-panel)',
                          border: '1px solid var(--border-color)',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              fontWeight: 'bold',
                              color: curr.color || 'var(--text-primary)',
                              minWidth: '88px',
                              fontSize: '0.85rem',
                            }}
                          >
                            {curr.name}: {held.toLocaleString()}
                          </span>

                          {held > 0 && onDepositWealth && (
                            <>
                              {[10, 100]
                                .filter((amt) => held > amt)
                                .map((amt) => (
                                  <button
                                    key={amt}
                                    type='button'
                                    style={styles.transferBtn}
                                    onClick={() => onDepositWealth(curr.id, amt)}
                                    title={`Store ${amt} ${curr.symbol || curr.name}`}
                                  >
                                    {amt} <FiArrowRight size={13} />
                                  </button>
                                ))}
                              <button
                                type='button'
                                style={styles.transferBtn}
                                onClick={() => onDepositWealth(curr.id, null)}
                                title={`Store All ${curr.symbol || curr.name}`}
                              >
                                All <FiArrowRight size={13} />
                              </button>
                            </>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {stored > 0 && onWithdrawWealth && (
                            <>
                              <button
                                type='button'
                                style={styles.transferBtn}
                                onClick={() => onWithdrawWealth(curr.id, null)}
                                title={`Withdraw All ${curr.symbol || curr.name}`}
                              >
                                <FiArrowLeft size={13} /> All
                              </button>
                              {[100, 10]
                                .filter((amt) => stored > amt)
                                .map((amt) => (
                                  <button
                                    key={amt}
                                    type='button'
                                    style={styles.transferBtn}
                                    onClick={() => onWithdrawWealth(curr.id, amt)}
                                    title={`Withdraw ${amt} ${curr.symbol || curr.name}`}
                                  >
                                    <FiArrowLeft size={13} /> {amt}
                                  </button>
                                ))}
                            </>
                          )}

                          <span
                            style={{
                              fontWeight: 'bold',
                              color:
                                stored > 0
                                  ? curr.color || 'var(--text-primary)'
                                  : 'var(--text-secondary)',
                              minWidth: '86px',
                              textAlign: 'right',
                              fontSize: '0.85rem',
                            }}
                          >
                            Vault: {stored.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={styles.vaultGrid}>
                {/* Left Column: Carried Backpack */}
                <div style={styles.vaultColumn}>
                  <strong
                    style={{
                      fontSize: '0.85rem',
                      textTransform: 'uppercase',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <FiPackage size={14} /> Backpack ({items.length})
                  </strong>
                  {items.length === 0 ? (
                    <span
                      style={{
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                        fontSize: '0.9rem',
                      }}
                    >
                      No carried items.
                    </span>
                  ) : (
                    items.map((item, idx) => {
                      const itemId = item.id ?? item.name ?? idx;
                      const qty = Number(item.quantity) || 1;
                      const slotCount = getEffectiveItemSlots(
                        item,
                        'slots',
                        idx === firstBackpackIndex,
                      );
                      return (
                        <div key={itemId} style={styles.vaultRow}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              Qty: {qty} •{' '}
                              {encumbranceMode === 'slots'
                                ? `${slotCount} ${slotCount === 1 ? 'slot' : 'slots'}`
                                : `${calculateItemEncumbrance(item, 'weight')} wt`}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                            {qty > 1 && (
                              <button
                                type='button'
                                style={styles.transferBtn}
                                onClick={() => onDepositItem && onDepositItem(itemId, 1)}
                                title='Store 1 in Vault'
                              >
                                1 <FiArrowRight size={14} />
                              </button>
                            )}
                            <button
                              type='button'
                              style={styles.transferBtn}
                              onClick={() => onDepositItem && onDepositItem(itemId, null)}
                              title='Store All in Vault'
                            >
                              {qty > 1 ? 'All' : ''} <FiArrowRight size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right Column: Vault / Bank */}
                <div style={styles.vaultColumn}>
                  <strong
                    style={{
                      fontSize: '0.85rem',
                      textTransform: 'uppercase',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <FiArchive size={14} /> {vaultLabel} ({vaultList.length})
                  </strong>
                  {vaultList.length === 0 ? (
                    <span
                      style={{
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                        fontSize: '0.9rem',
                      }}
                    >
                      {vaultLabel} is empty.
                    </span>
                  ) : (
                    vaultList.map((item, idx) => {
                      const vaultId = item.id ?? item.name ?? idx;
                      const qty = Number(item.quantity) || 1;
                      return (
                        <div key={vaultId} style={styles.vaultRow}>
                          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                            <button
                              type='button'
                              style={styles.transferBtn}
                              onClick={() => onWithdrawItem && onWithdrawItem(vaultId, null)}
                              title='Withdraw All to Backpack'
                            >
                              <FiArrowLeft size={14} /> {qty > 1 ? 'All' : ''}
                            </button>
                            {qty > 1 && (
                              <button
                                type='button'
                                style={styles.transferBtn}
                                onClick={() => onWithdrawItem && onWithdrawItem(vaultId, 1)}
                                title='Withdraw 1 to Backpack'
                              >
                                <FiArrowLeft size={14} /> 1
                              </button>
                            )}
                          </div>
                          <div style={{ textAlign: 'right', minWidth: 0 }}>
                            <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              Qty: {qty}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === ADD / SHOP / CUSTOM ITEM MODAL === */}
      {isAddModalOpen && (
        <div style={styles.overlay} onClick={() => setIsAddModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                {catalogItems.length > 0 && (
                  <button
                    type='button'
                    onClick={() => setModalMode('catalog')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${modalMode === 'catalog' ? colorTheme : 'var(--border-color)'}`,
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      backgroundColor: modalMode === 'catalog' ? colorTheme : 'var(--bg-surface)',
                      color: modalMode === 'catalog' ? '#fff' : 'var(--text-primary)',
                    }}
                  >
                    <FiShoppingBag size={15} />
                    Catalog
                  </button>
                )}
                <button
                  type='button'
                  onClick={() => setModalMode('custom')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${modalMode === 'custom' ? colorTheme : 'var(--border-color)'}`,
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: modalMode === 'custom' ? colorTheme : 'var(--bg-surface)',
                    color: modalMode === 'custom' ? '#fff' : 'var(--text-primary)',
                  }}
                >
                  <FiPlus size={15} />
                  Custom
                </button>
              </div>
              <button
                type='button'
                onClick={() => setIsAddModalOpen(false)}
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

              {modalMode === 'catalog' ? (
                <>
                  <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                    <input
                      type='text'
                      placeholder='Search items by name or description...'
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ ...styles.input, flex: '2 1 200px' }}
                    />
                    {trackWealth && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '4px',
                          flex: '1 1 140px',
                          alignItems: 'center',
                        }}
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

                  {availableCategories.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px',
                        alignItems: 'center',
                      }}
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
                        const prefix =
                          state === 'include' ? '[+] ' : state === 'exclude' ? '[−] ' : '';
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

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs)',
                      maxHeight: '280px',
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
                        No matching items found.
                      </div>
                    ) : (
                      filteredCatalog.map((item, idx) => {
                        const isSelected = selectedCatalogItem === item;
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
                              setSelectedCatalogItem(item);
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
                          </div>
                        );
                      })
                    )}
                  </div>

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
                    <label
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Qty:
                    </label>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type='button'
                        onClick={() => setActionQtyInput(String(Math.max(1, parsedActionQty - 1)))}
                        aria-label='Decrease purchase quantity'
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
                        style={{ ...styles.input, width: '64px', textAlign: 'center' }}
                      />
                      <button
                        type='button'
                        onClick={() => setActionQtyInput(String(parsedActionQty + 1))}
                        aria-label='Increase purchase quantity'
                        style={styles.qtyStepperBtn}
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>

                    <button
                      type='button'
                      disabled={!selectedCatalogItem}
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
                        cursor: selectedCatalogItem ? 'pointer' : 'not-allowed',
                        opacity: selectedCatalogItem ? 1 : 0.5,
                      }}
                    >
                      <FiPackage size={16} />
                      Loot
                    </button>

                    {trackWealth && (
                      <button
                        type='button'
                        disabled={!selectedCatalogItem}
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
                          backgroundColor: colorTheme || 'var(--accent)',
                          color: '#fff',
                          fontWeight: 'bold',
                          cursor: selectedCatalogItem ? 'pointer' : 'not-allowed',
                          opacity: selectedCatalogItem ? 1 : 0.5,
                        }}
                      >
                        <FiShoppingBag size={16} />
                        Buy{' '}
                        {selectedCatalogItem?.value
                          ? `(${formatBaseToCoins(
                              parseCostToBase(selectedCatalogItem.value, currencies) *
                                parsedActionQty,
                              currencies,
                            )})`
                          : ''}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* === CUSTOM ITEM BUILDER === */
                <form
                  onSubmit={handleCreateCustomItem}
                  style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}
                >
                  <input
                    type='text'
                    required
                    placeholder='Item Name (e.g., Grappling Hook)'
                    value={customForm.name}
                    onChange={(e) => setCustomForm((p) => ({ ...p, name: e.target.value }))}
                    style={styles.input}
                  />
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 'var(--spacing-sm)',
                    }}
                  >
                    <input
                      type='number'
                      min='1'
                      placeholder='Qty'
                      value={customForm.quantity}
                      onChange={(e) => setCustomForm((p) => ({ ...p, quantity: e.target.value }))}
                      onBlur={() =>
                        setCustomForm((p) => ({
                          ...p,
                          quantity: String(Math.max(1, parseInt(p.quantity, 10) || 1)),
                        }))
                      }
                      style={styles.input}
                    />
                    {encumbranceMode === 'slots' ? (
                      <>
                        <input
                          type='number'
                          min='0'
                          step='1'
                          disabled={Boolean(customForm.perSlot)}
                          placeholder='Slots (default 1)'
                          value={customForm.slots}
                          onChange={(e) => setCustomForm((p) => ({ ...p, slots: e.target.value }))}
                          style={styles.input}
                        />
                        <input
                          type='number'
                          min='2'
                          step='1'
                          placeholder='Or Qty / Slot'
                          value={customForm.perSlot}
                          onChange={(e) =>
                            setCustomForm((p) => ({ ...p, perSlot: e.target.value }))
                          }
                          style={styles.input}
                        />
                      </>
                    ) : (
                      <input
                        type='number'
                        step='0.1'
                        min='0'
                        placeholder='Weight (wt)'
                        value={customForm.weight}
                        onChange={(e) => setCustomForm((p) => ({ ...p, weight: e.target.value }))}
                        style={styles.input}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 'var(--spacing-sm)',
                    }}
                  >
                    <input
                      type='text'
                      placeholder='Value (e.g., 2 gp)'
                      value={customForm.value}
                      onChange={(e) => setCustomForm((p) => ({ ...p, value: e.target.value }))}
                      style={styles.input}
                    />
                    <input
                      type='text'
                      placeholder='Category (e.g., weapon, gear)'
                      value={customForm.category}
                      onChange={(e) => setCustomForm((p) => ({ ...p, category: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <textarea
                    rows='3'
                    placeholder='Item description / notes...'
                    value={customForm.description}
                    onChange={(e) => setCustomForm((p) => ({ ...p, description: e.target.value }))}
                    style={styles.input}
                  />
                  <button type='submit' style={styles.addBtn}>
                    <FiPlus size={16} />
                    Add Custom Item
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === RESALE / TRASH MODAL === */}
      {itemActionTarget && (
        <div style={styles.overlay} onClick={() => setItemActionTarget(null)}>
          <div
            style={{ ...styles.modalCard, maxWidth: '400px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <h3
                style={{
                  margin: 0,
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                }}
              >
                {itemActionTarget.mode === 'sell' ? (
                  <FiDollarSign size={18} />
                ) : (
                  <FiTrash2 size={18} />
                )}
                {itemActionTarget.mode === 'sell' ? 'Sell' : 'Trash'} {itemActionTarget.item.name}
              </h3>
              <button
                type='button'
                onClick={() => setItemActionTarget(null)}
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

            <div style={styles.modalBody}>
              {(Number(itemActionTarget.item.quantity) || 1) > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                  <label style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                    Quantity (Max {itemActionTarget.item.quantity}):
                  </label>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      type='button'
                      onClick={() =>
                        setActionTargetQtyInput(String(Math.max(1, parsedActionTargetQty - 1)))
                      }
                      aria-label='Decrease quantity'
                      style={styles.qtyStepperBtn}
                    >
                      <FiMinus size={14} />
                    </button>
                    <input
                      type='number'
                      min='1'
                      max={itemActionTarget.item.quantity}
                      value={actionTargetQtyInput}
                      onChange={(e) => setActionTargetQtyInput(e.target.value)}
                      onBlur={() => setActionTargetQtyInput(String(parsedActionTargetQty))}
                      style={{ ...styles.input, width: '72px', textAlign: 'center' }}
                    />
                    <button
                      type='button'
                      onClick={() =>
                        setActionTargetQtyInput(
                          String(
                            Math.min(
                              Number(itemActionTarget.item.quantity) || 1,
                              parsedActionTargetQty + 1,
                            ),
                          ),
                        )
                      }
                      aria-label='Increase quantity'
                      style={styles.qtyStepperBtn}
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>
                </div>
              )}

              {itemActionTarget.mode === 'sell' && trackWealth ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
                  {RESALE_TIERS.map((tier) => {
                    const totalBase =
                      parseCostToBase(itemActionTarget.item.value, currencies) *
                      parsedActionTargetQty;
                    const returnBase = Math.floor(totalBase * tier.mult);
                    const returnLabel = formatBaseToCoins(returnBase, currencies);

                    return (
                      <button
                        key={tier.mult}
                        type='button'
                        onClick={() => handleConfirmItemAction(tier.mult)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: 'var(--spacing-sm)',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          backgroundColor: colorTheme || 'var(--accent)',
                          color: '#fff',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        {tier.label}: {returnLabel}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <button
                  type='button'
                  onClick={() => handleConfirmItemAction(0)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: 'var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: 'var(--color-debuff, #e53935)',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  <FiTrash2 size={16} />
                  Confirm Trash
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <CustomEquipmentModal
        isOpen={isCustomCreatorOpen && Boolean(onLootItem)}
        allowedKinds={['Gear', 'Weapon', 'Armor', 'Magic Item']}
        defaultKind='Gear'
        allowEquip={allowEquip}
        systemConfig={systemConfig}
        colorTheme={colorTheme}
        onClose={() => setIsCustomCreatorOpen(false)}
        onSave={(newItem, qty = 1) => onLootItem?.(newItem, qty)}
      />
    </div>
  );
};
