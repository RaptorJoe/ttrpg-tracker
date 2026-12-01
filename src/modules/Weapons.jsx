import React, { useState, useMemo, useContext } from 'react';
import {
  FiCrosshair,
  FiPlus,
  FiMinus,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiInfo,
} from 'react-icons/fi';
import { FaFistRaised } from 'react-icons/fa';

import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';

const WeaponCard = ({
  weapon,
  weaponId,
  traitDefinitions = {},
  allowEquip = true,
  isCompactMode = false,
  colorTheme = 'var(--theme-color)',
  onEquipToggle,
  onAdjustAmmo,
  onTrigger,
}) => {
  const { openLedger } = useContext(ModalContext) || {};
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTrait, setActiveTrait] = useState(null);

  const isEquipped = !allowEquip || Boolean(weapon.equipped);
  const showEquippedHighlight = allowEquip && Boolean(weapon.equipped);

  const properties = Array.isArray(weapon.properties)
    ? weapon.properties
    : typeof weapon.properties === 'string' && weapon.properties.trim()
      ? weapon.properties.split(',').map((p) => p.trim())
      : [];

  const attackDisplay = weapon.attackDisplay || weapon.attackFormula || '1d20';
  const damageDisplay = weapon.damageDisplay || weapon.damage;
  const versatileDisplay = weapon.versatileDamageDisplay || weapon.versatileDamage;

  const handleRollAttack = (e) => {
    e.stopPropagation();
    if (!onTrigger) return;
    onTrigger({
      actionName: `${weapon.name} — Attack`,
      rollFormula: weapon.attackFormula || '1d20',
    });
  };

  const handleInspectAttack = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (openLedger && weapon.attackLedger?.length > 0) {
      openLedger({
        title: `${weapon.name} — Attack`,
        totalValue: attackDisplay,
        ledger: weapon.attackLedger,
        colorTheme,
      });
    }
  };

  const handleRollDamage = (e, isVersatile = false) => {
    e.stopPropagation();
    if (!onTrigger) return;
    const formula = isVersatile ? weapon.versatileDamage : weapon.damage;
    const typeSuffix = weapon.damageType ? ` (${weapon.damageType})` : '';
    onTrigger({
      actionName: `${weapon.name}${isVersatile ? ' [2H]' : ''} — Damage${typeSuffix}`,
      rollFormula: formula,
    });
  };

  const handleInspectDamage = (e, isVersatile = false) => {
    e.preventDefault();
    e.stopPropagation();
    if (!openLedger) return;

    const activeLedger = isVersatile
      ? weapon.versatileDamageLedger ||
        (weapon.damageLedger?.length > 0
          ? [
              {
                source: `Base Weapon Die (2H)`,
                value: String(weapon.versatileDamage || '')
                  .split(/[+-]/)[0]
                  .trim(),
              },
              ...weapon.damageLedger.slice(1),
            ]
          : [])
      : weapon.damageLedger;

    if (activeLedger?.length > 0) {
      openLedger({
        title: `${weapon.name}${isVersatile ? ' [2H]' : ''} — Damage`,
        totalValue: isVersatile ? versatileDisplay : damageDisplay,
        ledger: activeLedger,
        colorTheme,
      });
    }
  };

  const metaChips = [
    weapon.type && { label: 'Mode', value: weapon.type },
    weapon.range && { label: 'Range', value: weapon.range },
    weapon.hands && { label: 'Grip', value: weapon.hands },
    weapon.damageType && { label: 'Type', value: weapon.damageType },
    Number(weapon.slots) > 1 && { label: 'Size', value: `${weapon.slots} slots` },
  ].filter(Boolean);

  const styles = {
    card: {
      border: `1px solid ${showEquippedHighlight ? colorTheme : 'var(--border-color)'}`,
      borderLeft: `4px solid ${showEquippedHighlight ? colorTheme : 'var(--border-color)'}`,
      borderRadius: 'var(--radius-md)',
      backgroundColor: showEquippedHighlight ? `${colorTheme}10` : 'var(--bg-surface)',
      opacity: isEquipped ? 1 : 0.75,
      overflow: 'hidden',
    },
    mainRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: isCompactMode
        ? 'var(--spacing-xs) var(--spacing-sm)'
        : 'var(--spacing-sm) var(--spacing-md)',
      gap: 'var(--spacing-sm)',
      cursor: weapon.description ? 'pointer' : 'default',
      flexWrap: 'wrap',
    },
    leftCol: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 'var(--spacing-sm)',
      flex: '1 1 240px',
      minWidth: 0,
    },
    titleRow: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      flexWrap: 'wrap',
    },
    name: {
      fontSize: isCompactMode ? '1rem' : '1.12rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
    },
    metaGrid: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '6px',
      marginTop: '6px',
    },
    metaChip: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 8px',
      borderRadius: 'var(--radius-sm)',
      backgroundColor: 'var(--bg-app)',
      border: '1px solid var(--border-color)',
      fontSize: '0.78rem',
      color: 'var(--text-secondary)',
    },
    traitRow: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '5px',
      marginTop: '6px',
    },
    traitPill: (isSelected, hasRule) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
      padding: '2px 8px',
      borderRadius: '999px',
      border: `1px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isSelected ? `${colorTheme}22` : 'var(--bg-panel)',
      color: isSelected ? colorTheme : 'var(--text-primary)',
      fontSize: '0.75rem',
      fontWeight: 600,
      cursor: hasRule ? 'pointer' : 'default',
    }),
    rightCol: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      flexWrap: 'wrap',
    },
    attackBtn: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '68px',
      padding: '5px 10px',
      borderRadius: 'var(--radius-sm)',
      border: `1.5px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-panel)',
      color: colorTheme,
      fontWeight: 'bold',
      cursor: 'pointer',
      lineHeight: 1.15,
    },
    damageBtn: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '76px',
      padding: '5px 10px',
      borderRadius: 'var(--radius-sm)',
      border: 'none',
      backgroundColor: colorTheme,
      color: '#fff',
      fontWeight: 'bold',
      cursor: 'pointer',
      lineHeight: 1.15,
    },
    btnCaption: {
      fontSize: '0.65rem',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      opacity: 0.85,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
    },
    btnValue: {
      fontSize: '0.95rem',
      fontWeight: 800,
    },
    ammoBox: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      fontSize: '0.8rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
    },
    ammoStepBtn: {
      background: 'transparent',
      border: 'none',
      color: 'var(--text-secondary)',
      cursor: 'pointer',
      padding: '1px',
      display: 'inline-flex',
    },
  };

  return (
    <div style={styles.card}>
      <div
        style={styles.mainRow}
        onClick={() => weapon.description && setIsExpanded((prev) => !prev)}
      >
        <div style={styles.leftCol}>
          {allowEquip && onEquipToggle && (
            <input
              type='checkbox'
              checked={Boolean(weapon.equipped)}
              onChange={(e) => onEquipToggle(weaponId, e.target.checked)}
              onClick={(e) => e.stopPropagation()}
              title={weapon.equipped ? 'Equipped (Readied)' : 'Sheathed / Unequipped'}
              aria-label={`Equip ${weapon.name}`}
              style={{
                width: '18px',
                height: '18px',
                marginTop: '3px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
          )}

          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={styles.titleRow}>
              <span style={styles.name}>{weapon.name}</span>
              {Number(weapon.quantity) > 1 && (
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  ×{weapon.quantity}
                </span>
              )}
              {weapon.description && (
                <span style={{ display: 'inline-flex', color: 'var(--text-secondary)' }}>
                  {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                </span>
              )}
            </div>

            {metaChips.length > 0 && (
              <div style={styles.metaGrid}>
                {metaChips.map((chip) => (
                  <span key={chip.label} style={styles.metaChip}>
                    <span>{chip.label}:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{chip.value}</strong>
                  </span>
                ))}
              </div>
            )}

            {properties.length > 0 && (
              <div style={styles.traitRow} onClick={(e) => e.stopPropagation()}>
                {properties.map((prop) => {
                  const hasRule = Boolean(traitDefinitions[prop]);
                  const isSelected = activeTrait === prop;
                  return (
                    <button
                      key={prop}
                      type='button'
                      onClick={() =>
                        hasRule && setActiveTrait((prev) => (prev === prop ? null : prop))
                      }
                      style={styles.traitPill(isSelected, hasRule)}
                      title={traitDefinitions[prop] || prop}
                    >
                      <span>{prop}</span>
                      {hasRule && <FiInfo size={11} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div style={styles.rightCol} onClick={(e) => e.stopPropagation()}>
          {weapon.acDisplay && (
            <div
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (openLedger && weapon.acLedger?.length > 0) {
                  openLedger({
                    title: `${weapon.name} — Armor Class`,
                    totalValue: weapon.acDisplay,
                    ledger: weapon.acLedger,
                    colorTheme,
                  });
                }
              }}
              title={
                weapon.acLedger?.length > 0
                  ? `${weapon.acDisplay} — Right-click for breakdown`
                  : weapon.acDisplay
              }
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '72px',
                padding: '5px 10px',
                borderRadius: 'var(--radius-sm)',
                border: `1.5px solid ${colorTheme}`,
                backgroundColor: 'var(--bg-panel)',
                color: colorTheme,
                fontWeight: 'bold',
                lineHeight: 1.15,
              }}
            >
              <span style={styles.btnCaption}>Defense</span>
              <span style={styles.btnValue}>{weapon.acDisplay}</span>
            </div>
          )}
          {weapon.ammo && (
            <div style={styles.ammoBox} title={weapon.ammo.label || 'Ammunition'}>
              {onAdjustAmmo && (
                <button
                  type='button'
                  style={styles.ammoStepBtn}
                  onClick={() => onAdjustAmmo(weaponId, -1)}
                  aria-label='Spend ammunition'
                >
                  <FiMinus size={12} />
                </button>
              )}
              <span>
                {weapon.ammo.label ? `${weapon.ammo.label}: ` : ''}
                {weapon.ammo.current}
                {weapon.ammo.max ? `/${weapon.ammo.max}` : ''}
              </span>
              {onAdjustAmmo && (
                <button
                  type='button'
                  style={styles.ammoStepBtn}
                  onClick={() => onAdjustAmmo(weaponId, 1)}
                  aria-label='Recover ammunition'
                >
                  <FiPlus size={12} />
                </button>
              )}
            </div>
          )}

          {weapon.attackFormula && (
            <button
              type='button'
              className='interactive-item'
              style={styles.attackBtn}
              onClick={handleRollAttack}
              onContextMenu={handleInspectAttack}
              title={`Roll Attack (${weapon.attackFormula}) — Right-click for breakdown`}
            >
              <span style={styles.btnCaption}>
                <FiCrosshair size={10} /> Attack
              </span>
              <span style={styles.btnValue}>{attackDisplay}</span>
            </button>
          )}

          {damageDisplay && (
            <button
              type='button'
              className='interactive-item'
              style={styles.damageBtn}
              onClick={(e) => handleRollDamage(e, false)}
              onContextMenu={(e) => handleInspectDamage(e, false)}
              title={`Roll Damage (${weapon.damage}) — Right-click for breakdown`}
            >
              <span style={styles.btnCaption}>
                <FaFistRaised size={10} /> {versatileDisplay ? '1H Dmg' : 'Damage'}
              </span>
              <span style={styles.btnValue}>{damageDisplay}</span>
            </button>
          )}

          {versatileDisplay && (
            <button
              type='button'
              className='interactive-item'
              style={styles.damageBtn}
              onClick={(e) => handleRollDamage(e, true)}
              onContextMenu={(e) => handleInspectDamage(e, true)}
              title={`Roll Two-Handed Damage (${weapon.versatileDamage}) — Right-click for breakdown`}
            >
              <span style={styles.btnCaption}>
                <FaFistRaised size={10} /> 2H Dmg
              </span>
              <span style={styles.btnValue}>{versatileDisplay}</span>
            </button>
          )}
        </div>
      </div>

      {activeTrait && traitDefinitions[activeTrait] && (
        <div
          style={{
            padding: 'var(--spacing-xs) var(--spacing-md)',
            backgroundColor: `${colorTheme}14`,
            borderTop: '1px dashed var(--border-color)',
            fontSize: '0.84rem',
            color: 'var(--text-primary)',
          }}
        >
          <strong>{activeTrait}:</strong> {traitDefinitions[activeTrait]}
        </div>
      )}

      {isExpanded && weapon.description && (
        <div
          style={{
            padding: 'var(--spacing-sm) var(--spacing-md)',
            backgroundColor: 'var(--bg-panel)',
            borderTop: '1px dashed var(--border-color)',
            fontSize: '0.9rem',
            lineHeight: 1.45,
            color: 'var(--text-secondary)',
          }}
        >
          {weapon.description}
        </div>
      )}
    </div>
  );
};

export const Weapons = ({
  data = [],
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  itemType = 'weapon',
  onEquipToggle,
  onAdjustWeaponAmmo,
  onLootItem,
  onTrigger,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;
  const isArmorMode = itemType === 'armor';

  const [equippedOnly, setEquippedOnly] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const items = useMemo(() => {
    const list = Array.isArray(data)
      ? data
      : Object.entries(data || {}).map(([id, w]) => ({ id, ...w }));

    if (!allowEquip) return list;
    return [...list].sort((a, b) => Number(Boolean(b.equipped)) - Number(Boolean(a.equipped)));
  }, [data, allowEquip]);

  const traitDefinitions = useMemo(
    () => systemConfig?.referenceData?.weaponTraits || {},
    [systemConfig],
  );

  const visibleItems = useMemo(
    () => (allowEquip && equippedOnly ? items.filter((w) => w.equipped) : items),
    [items, allowEquip, equippedOnly],
  );

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',
    },
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      flexWrap: 'wrap',
    },
    pillBtn: (isSelected) => ({
      padding: '3px var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isSelected ? colorTheme : 'var(--bg-surface)',
      color: isSelected ? '#fff' : 'var(--text-secondary)',
      fontSize: '0.78rem',
      fontWeight: 'bold',
      cursor: 'pointer',
    }),
    addBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: colorTheme,
      color: '#fff',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
      marginLeft: 'auto',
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
      maxWidth: '500px',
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
  };

  const countLabel = isArmorMode
    ? `Armor & Shields (${items.length})`
    : `Weapons (${items.length})`;
  const customBtnLabel = isArmorMode ? 'Custom Armor' : 'Custom Weapon';

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 'bold',
              color: 'var(--text-secondary)',
            }}
          >
            {countLabel}
          </span>
          {allowEquip && items.length > 0 && (
            <button
              type='button'
              style={styles.pillBtn(equippedOnly)}
              onClick={() => setEquippedOnly((prev) => !prev)}
            >
              Equipped Only
            </button>
          )}
        </div>

        {onLootItem && (
          <button
            type='button'
            className='interactive-item'
            style={styles.addBtn}
            onClick={() => setIsCustomModalOpen(true)}
          >
            <FiPlus size={15} />
            <span>{customBtnLabel}</span>
          </button>
        )}
      </div>

      {visibleItems.length === 0 ? (
        <div
          style={{
            color: 'var(--text-secondary)',
            padding: 'var(--spacing-sm)',
            fontStyle: 'italic',
          }}
        >
          {allowEquip && equippedOnly
            ? `No ${isArmorMode ? 'armor' : 'weapons'} currently equipped.`
            : isArmorMode
              ? 'No armor or shields carried. Add armor in the Gear tab or create Custom Armor above.'
              : 'No weapons carried. Add weapons in the Gear tab or create a Custom Weapon above.'}
        </div>
      ) : (
        visibleItems.map((entry, idx) => {
          const entryId = entry.id ?? entry.name ?? idx;
          return (
            <WeaponCard
              key={entryId}
              weapon={entry}
              weaponId={entryId}
              traitDefinitions={traitDefinitions}
              allowEquip={allowEquip}
              isCompactMode={isCompactMode}
              colorTheme={colorTheme}
              onEquipToggle={onEquipToggle}
              onAdjustAmmo={onAdjustWeaponAmmo}
              onTrigger={onTrigger}
            />
          );
        })
      )}

      {isCustomModalOpen && onLootItem && (
        <CustomEquipmentModal
          isArmorMode={isArmorMode}
          allowEquip={allowEquip}
          traitDefinitions={traitDefinitions}
          colorTheme={colorTheme}
          onClose={() => setIsCustomModalOpen(false)}
          onSave={(newItem) => onLootItem(newItem, 1)}
        />
      )}
    </div>
  );
};

const WEAPON_PRESETS = [
  {
    label: 'Melee (1H)',
    type: 'Melee',
    range: 'Close',
    hands: '1H',
    attackStat: 'STR',
    damage: '1d8',
    versatileDamage: '',
    damageType: 'Physical',
    slots: 1,
    properties: [],
  },
  {
    label: 'Versatile (1H/2H)',
    type: 'Melee',
    range: 'Close',
    hands: '1H / 2H',
    attackStat: 'STR',
    damage: '1d8',
    versatileDamage: '1d10',
    damageType: 'Physical',
    slots: 2,
    properties: ['Versatile'],
  },
  {
    label: 'Finesse / Thrown',
    type: 'Melee/Ranged',
    range: 'Close/Near',
    hands: '1H',
    attackStat: 'FINESSE',
    damage: '1d4',
    versatileDamage: '',
    damageType: 'Physical',
    slots: 1,
    properties: ['Finesse', 'Thrown'],
  },
  {
    label: 'Ranged',
    type: 'Ranged',
    range: 'Far',
    hands: '2H',
    attackStat: 'DEX',
    damage: '1d8',
    versatileDamage: '',
    damageType: 'Physical',
    slots: 1,
    properties: ['2H'],
  },
];

const ARMOR_PRESETS = [
  { label: 'Light (+DEX)', baseAc: '11', addsDex: true, acBonus: '0', slots: 1, properties: [] },
  {
    label: 'Medium (+DEX)',
    baseAc: '13',
    addsDex: true,
    acBonus: '0',
    slots: 2,
    properties: ['Disadv on stealth'],
  },
  {
    label: 'Heavy (No DEX)',
    baseAc: '15',
    addsDex: false,
    acBonus: '0',
    slots: 3,
    properties: ['No swim', 'Disadv on stealth'],
  },
  { label: 'Shield (+2 AC)', baseAc: '', addsDex: false, acBonus: '2', slots: 1, properties: [] },
];

const CustomEquipmentModal = ({
  isArmorMode,
  allowEquip,
  traitDefinitions = {},
  colorTheme = 'var(--theme-color)',
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState({
    name: '',
    type: 'Melee',
    range: 'Close',
    hands: '1H',
    attackStat: 'STR',
    customAttackFormula: '1d20+STR_MOD',
    damage: '1d8',
    versatileDamage: '',
    damageType: 'Physical',
    baseAc: '11',
    addsDex: true,
    acBonus: '0',
    slots: 1,
    equipped: allowEquip,
    selectedTraits: [],
    extraTraits: '',
    description: '',
  });

  const knownTraits = Object.keys(traitDefinitions);

  const applyWeaponPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      type: preset.type,
      range: preset.range,
      hands: preset.hands,
      attackStat: preset.attackStat,
      damage: preset.damage,
      versatileDamage: preset.versatileDamage,
      damageType: preset.damageType,
      slots: preset.slots,
      selectedTraits: preset.properties.filter((p) => knownTraits.includes(p)),
      extraTraits: preset.properties.filter((p) => !knownTraits.includes(p)).join(', '),
    }));
  };

  const applyArmorPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      baseAc: preset.baseAc,
      addsDex: preset.addsDex,
      acBonus: preset.acBonus,
      slots: preset.slots,
      selectedTraits: preset.properties.filter((p) => knownTraits.includes(p)),
      extraTraits: preset.properties.filter((p) => !knownTraits.includes(p)).join(', '),
    }));
  };

  const toggleTrait = (trait) => {
    setForm((prev) => ({
      ...prev,
      selectedTraits: prev.selectedTraits.includes(trait)
        ? prev.selectedTraits.filter((t) => t !== trait)
        : [...prev.selectedTraits, trait],
    }));
  };

  const resolvedAttackFormula =
    form.attackStat === 'STR'
      ? '1d20+STR_MOD'
      : form.attackStat === 'DEX'
        ? '1d20+DEX_MOD'
        : form.attackStat === 'FINESSE'
          ? '1d20+MAX(STR_MOD,DEX_MOD)'
          : form.customAttackFormula.trim() || '1d20';

  const combinedProperties = [
    ...form.selectedTraits,
    ...form.extraTraits
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !form.selectedTraits.includes(t)),
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (isArmorMode) {
      const parsedBaseAc = form.baseAc !== '' ? Number(form.baseAc) : null;
      const parsedAcBonus = Number(form.acBonus) || 0;

      onSave({
        name: form.name.trim(),
        category: 'Armor',
        equipped: Boolean(form.equipped),
        slots: Math.max(0, Number(form.slots) || 0),
        quantity: 1,
        baseAc: Number.isFinite(parsedBaseAc) ? parsedBaseAc : null,
        addsDex: Boolean(form.addsDex),
        acBonus: parsedAcBonus,
        properties: combinedProperties,
        description: form.description.trim(),
        isCustom: true,
      });
    } else {
      const isVersatile = form.hands === '1H / 2H' && form.versatileDamage.trim();
      onSave({
        name: form.name.trim(),
        category: 'Weapon',
        type: form.type,
        equipped: Boolean(form.equipped),
        slots: Math.max(0, Number(form.slots) || 0),
        quantity: 1,
        attackFormula: resolvedAttackFormula,
        damage: form.damage.trim() || '1d6',
        versatileDamage: isVersatile ? form.versatileDamage.trim() : '',
        damageType: form.damageType.trim() || 'Physical',
        range: form.range,
        hands: form.hands,
        properties: combinedProperties,
        description: form.description.trim(),
        isCustom: true,
      });
    }
    onClose();
  };

  const fieldLabel = {
    display: 'block',
    fontSize: '0.74rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--text-secondary)',
    marginBottom: '4px',
  };

  const inputStyle = {
    padding: '7px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    width: '100%',
    boxSizing: 'border-box',
  };

  const presetChip = {
    padding: '4px 10px',
    borderRadius: '999px',
    border: `1px solid ${colorTheme}`,
    backgroundColor: `${colorTheme}14`,
    color: colorTheme,
    fontSize: '0.78rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: 'var(--spacing-md)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '540px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--spacing-md)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>
            {isArmorMode ? 'Create Custom Armor / Shield' : 'Create Custom Weapon'}
          </h3>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close'
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: 'var(--spacing-md)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Quick Archetype Presets */}
          <div>
            <span style={fieldLabel}>Quick Start Template</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(isArmorMode ? ARMOR_PRESETS : WEAPON_PRESETS).map((preset) => (
                <button
                  key={preset.label}
                  type='button'
                  style={presetChip}
                  onClick={() =>
                    isArmorMode ? applyArmorPreset(preset) : applyWeaponPreset(preset)
                  }
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name + Gear Slots */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: '10px' }}>
            <div>
              <label style={fieldLabel}>
                {isArmorMode ? 'Armor / Shield Name *' : 'Weapon Name *'}
              </label>
              <input
                type='text'
                required
                placeholder={isArmorMode ? 'e.g., Mithral Chainmail' : 'e.g., Silver Longsword'}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={fieldLabel}>Gear Slots</label>
              <input
                type='number'
                min='0'
                step='1'
                value={form.slots}
                onChange={(e) => setForm((p) => ({ ...p, slots: e.target.value }))}
                style={inputStyle}
              />
            </div>
          </div>

          {isArmorMode ? (
            /* === ARMOR FIELDS === */
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={fieldLabel}>Base AC (blank for Shield)</label>
                  <input
                    type='number'
                    placeholder='e.g., 13'
                    value={form.baseAc}
                    onChange={(e) => setForm((p) => ({ ...p, baseAc: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={fieldLabel}>Flat AC Bonus (Shield / Magic)</label>
                  <input
                    type='number'
                    placeholder='e.g., 2'
                    value={form.acBonus}
                    onChange={(e) => setForm((p) => ({ ...p, acBonus: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              </div>

              {form.baseAc !== '' && (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.88rem',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type='checkbox'
                    checked={form.addsDex}
                    onChange={(e) => setForm((p) => ({ ...p, addsDex: e.target.checked }))}
                  />
                  Add DEX modifier to Base AC
                </label>
              )}
            </>
          ) : (
            /* === WEAPON FIELDS === */
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={fieldLabel}>Combat Mode</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value='Melee'>Melee</option>
                    <option value='Ranged'>Ranged</option>
                    <option value='Melee/Ranged'>Melee / Ranged</option>
                  </select>
                </div>

                <div>
                  <label style={fieldLabel}>Range</label>
                  <select
                    value={form.range}
                    onChange={(e) => setForm((p) => ({ ...p, range: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value='Close'>Close</option>
                    <option value='Near'>Near</option>
                    <option value='Far'>Far</option>
                    <option value='Close/Near'>Close / Near</option>
                    <option value='Close/Far'>Close / Far</option>
                  </select>
                </div>

                <div>
                  <label style={fieldLabel}>Grip / Hands</label>
                  <select
                    value={form.hands}
                    onChange={(e) => setForm((p) => ({ ...p, hands: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value='1H'>1H (One-Handed)</option>
                    <option value='2H'>2H (Two-Handed)</option>
                    <option value='1H / 2H'>1H / 2H (Versatile)</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: form.hands === '1H / 2H' ? '1fr 1fr 1fr' : '1fr 1fr',
                  gap: '10px',
                }}
              >
                <div>
                  <label style={fieldLabel}>Attack Scaling</label>
                  <select
                    value={form.attackStat}
                    onChange={(e) => setForm((p) => ({ ...p, attackStat: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value='STR'>Strength (STR)</option>
                    <option value='DEX'>Dexterity (DEX)</option>
                    <option value='FINESSE'>Finesse (STR or DEX)</option>
                    <option value='CUSTOM'>Custom Formula</option>
                  </select>
                </div>

                <div>
                  <label style={fieldLabel}>
                    {form.hands === '1H / 2H' ? '1H Damage Die' : 'Damage Die'}
                  </label>
                  <input
                    type='text'
                    placeholder='e.g., 1d8 or 1d8+1'
                    value={form.damage}
                    onChange={(e) => setForm((p) => ({ ...p, damage: e.target.value }))}
                    style={inputStyle}
                  />
                </div>

                {form.hands === '1H / 2H' && (
                  <div>
                    <label style={fieldLabel}>2H Damage Die</label>
                    <input
                      type='text'
                      placeholder='e.g., 1d10'
                      value={form.versatileDamage}
                      onChange={(e) => setForm((p) => ({ ...p, versatileDamage: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                )}
              </div>

              {form.attackStat === 'CUSTOM' && (
                <div>
                  <label style={fieldLabel}>Custom Attack Roll Formula</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d20+STR_MOD+2'
                    value={form.customAttackFormula}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, customAttackFormula: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
              )}
            </>
          )}

          {/* Clickable System Traits + Optional Custom Tags */}
          <div>
            <label style={fieldLabel}>Properties & Traits</label>
            {knownTraits.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                {knownTraits.map((trait) => {
                  const active = form.selectedTraits.includes(trait);
                  return (
                    <button
                      key={trait}
                      type='button'
                      onClick={() => toggleTrait(trait)}
                      title={traitDefinitions[trait]}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
                        backgroundColor: active ? colorTheme : 'var(--bg-surface)',
                        color: active ? '#fff' : 'var(--text-primary)',
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      {active ? `✓ ${trait}` : trait}
                    </button>
                  );
                })}
              </div>
            )}
            <input
              type='text'
              placeholder='Additional tags (comma-separated, e.g., Silvered, +1 Magic)'
              value={form.extraTraits}
              onChange={(e) => setForm((p) => ({ ...p, extraTraits: e.target.value }))}
              style={inputStyle}
            />
          </div>

          {/* Description */}
          <div>
            <label style={fieldLabel}>Notes / Special Effects</label>
            <textarea
              rows='2'
              placeholder='Optional special abilities, lore, or enchantments...'
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              style={inputStyle}
            />
          </div>

          {/* Live Summary Strip + Equip Toggle */}
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {form.name.trim() || (isArmorMode ? 'New Armor' : 'New Weapon')}
              </strong>{' '}
              •{' '}
              {isArmorMode
                ? form.baseAc !== ''
                  ? `AC ${form.baseAc}${form.addsDex ? ' + DEX' : ''}${Number(form.acBonus) ? ` + ${form.acBonus}` : ''}`
                  : `+${Number(form.acBonus) || 0} AC`
                : `${form.type} (${form.range}) • ${form.damage || '1d6'}${
                    form.hands === '1H / 2H' && form.versatileDamage
                      ? ` / 2H: ${form.versatileDamage}`
                      : ''
                  }`}
            </span>

            {allowEquip && (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-primary)',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                <input
                  type='checkbox'
                  checked={form.equipped}
                  onChange={(e) => setForm((p) => ({ ...p, equipped: e.target.checked }))}
                />
                Equip immediately
              </label>
            )}
          </div>

          <button
            type='submit'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <FiPlus size={16} />
            <span>Add {isArmorMode ? 'Armor / Shield' : 'Weapon'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
