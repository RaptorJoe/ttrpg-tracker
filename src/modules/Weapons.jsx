import React, { useContext, useMemo, useState } from 'react';
import {
  FiPlus,
  FiShield,
  FiCrosshair,
  FiChevronDown,
  FiChevronUp,
  FiInfo,
  FiEdit2,
  FiX,
  FiStar,
  FiAlertTriangle,
  FiTrash2,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';
import { PipTracker } from './PipTracker';
import { CustomEquipmentModal } from '../components/common/CustomEquipmentModal';
import { ItemCatalogModal } from '../components/common/ItemCatalogModal';

const WeaponCard = ({
  weapon,
  weaponId,
  traitDefinitions = {},
  allowEquip = true,
  isCompactMode = false,
  colorTheme = 'var(--theme-color)',
  onEquipToggle,
  onRemoveItem,
  onEdit,
  onAdjustAmmo,
  onUpdateItemUses,
  onTrigger,
}) => {
  const handleDelete = onRemoveItem;
  const { openLedger } = useContext(ModalContext) || {};
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTrait, setActiveTrait] = useState(null);

  const isArmor = Boolean(weapon.isArmor) || (weapon.category || '').toLowerCase() === 'armor';
  const isWondrous = (weapon.category || '').toLowerCase() === 'magic item';
  const isEquipped = !allowEquip || Boolean(weapon.equipped);
  const showEquippedHighlight = allowEquip && Boolean(weapon.equipped);
  const magicBonus = Number(weapon.magicBonus) || 0;
  const isCursed = Boolean(weapon.isCursed || weapon.curse);
  const isMagical = Boolean(weapon.isMagical || magicBonus !== 0 || weapon.benefit);
  const hasDailyUses = Boolean(weapon.uses && Number(weapon.uses.max) > 0);
  const currentUses = hasDailyUses ? Math.max(0, Number(weapon.uses.current) || 0) : 0;
  const maxUses = hasDailyUses ? Math.max(1, Number(weapon.uses.max) || 1) : 0;

  const hasExpandableDetails = Boolean(
    weapon.description ||
    weapon.benefit ||
    weapon.curse ||
    weapon.alignmentRestriction ||
    weapon.personality?.trait ||
    (weapon.effects && weapon.effects.length > 0),
  );

  const attackDisplay = weapon.attackDisplay || weapon.attackFormula || '—';
  const damageDisplay = weapon.damageDisplay || weapon.damage || '';
  const versatileDisplay = weapon.versatileDamageDisplay || weapon.versatileDamage || '';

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

  const handleInspectDamage = (e, isVersatile = false) => {
    e.preventDefault();
    e.stopPropagation();
    const ledger = isVersatile ? weapon.versatileDamageLedger : weapon.damageLedger;
    const total = isVersatile ? versatileDisplay : damageDisplay;
    if (openLedger && ledger?.length > 0) {
      openLedger({
        title: `${weapon.name}${isVersatile ? ' [2H]' : ''} — Damage`,
        totalValue: total,
        ledger,
        colorTheme,
      });
    }
  };

  const handleInspectAc = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (openLedger && weapon.acLedger?.length > 0) {
      openLedger({
        title: `${weapon.name} — Armor Class`,
        totalValue: weapon.acDisplay || 'Armor',
        ledger: weapon.acLedger,
        colorTheme,
      });
    }
  };

  const handleRollAttack = (e) => {
    e.stopPropagation();
    if (!onTrigger) return;
    onTrigger({
      actionName: `${weapon.name} — Attack`,
      rollFormula: weapon.attackFormula || '1d20',
    });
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

  const handleRollAbility = (e) => {
    e.stopPropagation();
    if (!onTrigger || !weapon.attackFormula) return;
    onTrigger({
      actionName: `${weapon.name} — Special Ability`,
      rollFormula: weapon.attackFormula,
    });
  };

  const metaChips = [
    weapon.type && { label: 'Mode', value: weapon.type },
    weapon.range && { label: 'Range', value: weapon.range },
    weapon.hands && { label: 'Grip', value: weapon.hands },
    weapon.damageType && { label: 'Type', value: weapon.damageType },
    weapon.bonusDamage && {
      label: 'Bonus Dmg',
      value: `+${weapon.bonusDamage}${weapon.bonusDamageType ? ` ${weapon.bonusDamageType}` : ''}`,
    },
    Number(weapon.slots) > 1 && { label: 'Size', value: `${weapon.slots} slots` },
  ].filter(Boolean);

  const borderAccent = isCursed
    ? 'var(--color-debuff, #e53935)'
    : showEquippedHighlight
      ? colorTheme
      : 'var(--border-color)';

  const styles = {
    card: {
      border: `1px solid ${borderAccent}`,
      borderLeft: `4px solid ${borderAccent}`,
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
      cursor: hasExpandableDetails ? 'pointer' : 'default',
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
  };

  return (
    <div style={styles.card}>
      <div
        style={styles.mainRow}
        onClick={() => hasExpandableDetails && setIsExpanded((prev) => !prev)}
      >
        <div style={styles.leftCol}>
          {allowEquip && onEquipToggle && (
            <input
              type='checkbox'
              checked={Boolean(weapon.equipped)}
              onChange={(e) => onEquipToggle(weaponId, e.target.checked)}
              onClick={(e) => e.stopPropagation()}
              title={weapon.equipped ? 'Equipped (Active)' : 'Unequipped'}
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

              {isMagical && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    backgroundColor: `${colorTheme}20`,
                    border: `1px solid ${colorTheme}`,
                    color: colorTheme,
                    textTransform: 'uppercase',
                  }}
                >
                  <FiStar size={11} />
                  <span>
                    {magicBonus !== 0
                      ? `${magicBonus > 0 ? `+${magicBonus}` : magicBonus} Magic`
                      : 'Magic'}
                  </span>
                </span>
              )}

              {isCursed && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(229, 57, 53, 0.15)',
                    border: '1px solid var(--color-debuff, #e53935)',
                    color: 'var(--color-debuff, #e53935)',
                    textTransform: 'uppercase',
                  }}
                >
                  <FiAlertTriangle size={11} />
                  <span>Cursed</span>
                </span>
              )}

              {hasExpandableDetails && (
                <span style={{ display: 'inline-flex', color: 'var(--text-secondary)' }}>
                  {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                </span>
              )}
            </div>

            {metaChips.length > 0 && (
              <div style={styles.metaGrid}>
                {metaChips.map((chip) => (
                  <span key={chip.label} style={styles.metaChip}>
                    <strong style={{ color: 'var(--text-primary)' }}>{chip.label}:</strong>{' '}
                    {chip.value}
                  </span>
                ))}
              </div>
            )}

            {Array.isArray(weapon.properties) && weapon.properties.length > 0 && (
              <div style={styles.traitRow}>
                {weapon.properties.map((prop) => {
                  const ruleText = traitDefinitions[prop];
                  const isSelected = activeTrait === prop;
                  return (
                    <button
                      key={prop}
                      type='button'
                      style={styles.traitPill(isSelected, Boolean(ruleText))}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!ruleText) return;
                        setActiveTrait((prev) => (prev === prop ? null : prop));
                      }}
                    >
                      <span>{prop}</span>
                      {ruleText && <FiInfo size={11} />}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTrait && traitDefinitions[activeTrait] && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  marginTop: '6px',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-app)',
                  border: `1px solid ${colorTheme}`,
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <strong style={{ color: colorTheme }}>{activeTrait}:</strong>{' '}
                {traitDefinitions[activeTrait]}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div style={styles.rightCol} onClick={(e) => e.stopPropagation()}>
          {hasDailyUses && (
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
              }}
            >
              <PipTracker
                label={weapon.uses.label || `Charges (${currentUses}/${maxUses})`}
                currentValue={currentUses}
                maxValue={maxUses}
                colorTheme={colorTheme}
                onValueChange={(_, nextVal) =>
                  onUpdateItemUses && onUpdateItemUses(weaponId, nextVal)
                }
              />
            </div>
          )}

          {isArmor ? (
            <button
              type='button'
              style={styles.attackBtn}
              onClick={handleInspectAc}
              onContextMenu={handleInspectAc}
              title='Click to inspect AC calculation ledger'
            >
              <span style={styles.btnCaption}>
                <FiShield size={11} />
                <span>Armor Class</span>
              </span>
              <span style={styles.btnValue}>{weapon.acDisplay || 'Armor'}</span>
            </button>
          ) : isWondrous ? (
            weapon.attackFormula &&
            onTrigger && (
              <button type='button' style={styles.damageBtn} onClick={handleRollAbility}>
                <span style={styles.btnCaption}>Activate</span>
                <span style={styles.btnValue}>{weapon.attackFormula}</span>
              </button>
            )
          ) : (
            <>
              <button
                type='button'
                style={styles.attackBtn}
                onClick={handleRollAttack}
                onContextMenu={handleInspectAttack}
                title='Click to roll attack • Right-click for ledger'
              >
                <span style={styles.btnCaption}>
                  <FiCrosshair size={11} />
                  <span>Attack</span>
                </span>
                <span style={styles.btnValue}>{attackDisplay}</span>
              </button>

              {damageDisplay && (
                <button
                  type='button'
                  style={styles.damageBtn}
                  onClick={(e) => handleRollDamage(e, false)}
                  onContextMenu={(e) => handleInspectDamage(e, false)}
                  title='Click to roll damage • Right-click for ledger'
                >
                  <span style={styles.btnCaption}>
                    {versatileDisplay ? 'Damage (1H)' : 'Damage'}
                  </span>
                  <span style={styles.btnValue}>{damageDisplay}</span>
                </button>
              )}

              {versatileDisplay && (
                <button
                  type='button'
                  style={styles.damageBtn}
                  onClick={(e) => handleRollDamage(e, true)}
                  onContextMenu={(e) => handleInspectDamage(e, true)}
                  title='Click to roll 2-handed damage • Right-click for ledger'
                >
                  <span style={styles.btnCaption}>Damage (2H)</span>
                  <span style={styles.btnValue}>{versatileDisplay}</span>
                </button>
              )}
            </>
          )}

          {weapon.ammo && onAdjustAmmo && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                fontSize: '0.8rem',
                fontWeight: 'bold',
              }}
            >
              <span>
                {weapon.ammo.label || 'Ammo'}: {weapon.ammo.current ?? 0}
              </span>
              <button
                type='button'
                onClick={() => onAdjustAmmo(weaponId, -1)}
                style={{
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  fontWeight: 800,
                }}
              >
                -
              </button>
              <button
                type='button'
                onClick={() => onAdjustAmmo(weaponId, 1)}
                style={{
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  fontWeight: 800,
                }}
              >
                +
              </button>
            </div>
          )}
        </div>
        {onEdit && (
          <button
            type='button'
            onClick={() => onEdit(weapon)}
            title={`Edit ${weapon.name}`}
            aria-label={`Edit ${weapon.name}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <FiEdit2 size={13} />
          </button>
        )}
        {handleDelete && (
          <button
            type='button'
            onClick={() => handleDelete(weaponId)}
            title={`Delete ${weapon.name} (removes from inventory)`}
            aria-label={`Delete ${weapon.name}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '28px',
              height: '28px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--color-debuff, #e53935)',
              cursor: 'pointer',
            }}
          >
            <FiTrash2 size={14} />
          </button>
        )}
      </div>

      {/* Expandable Magic Qualities, Effects, Curse, Personality & Description */}
      {isExpanded && hasExpandableDetails && (
        <div
          style={{
            padding: 'var(--spacing-sm) var(--spacing-md)',
            borderTop: '1px dashed var(--border-color)',
            backgroundColor: 'var(--bg-panel)',
            fontSize: '0.86rem',
            lineHeight: 1.45,
            color: 'var(--text-secondary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {weapon.description && <div>{weapon.description}</div>}
          {weapon.benefit && (
            <div>
              <strong style={{ color: colorTheme }}>Benefit:</strong> {weapon.benefit}
            </div>
          )}
          {weapon.curse && (
            <div>
              <strong style={{ color: 'var(--color-debuff, #e53935)' }}>Curse:</strong>{' '}
              {weapon.curse}
            </div>
          )}
          {weapon.alignmentRestriction && (
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Restriction:</strong>{' '}
              {weapon.alignmentRestriction}
            </div>
          )}
          {weapon.personality?.trait && (
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Sentient Personality:</strong>{' '}
              {[
                weapon.personality.alignment && `Alignment: ${weapon.personality.alignment}`,
                weapon.personality.trait && `Trait: ${weapon.personality.trait}`,
                weapon.personality.virtue && `Virtue: ${weapon.personality.virtue}`,
                weapon.personality.flaw && `Flaw: ${weapon.personality.flaw}`,
              ]
                .filter(Boolean)
                .join(' • ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Weapons = ({
  data = [],
  characterData = {},
  systemConfig = {},
  currencies = [],
  colorTheme = 'var(--theme-color)',
  itemType = 'weapon',
  onEquipToggle,
  onRemoveItem,
  onAdjustWeaponAmmo,
  onUpdateItemUses,
  onLootItem,
  onBuyItem,
  onUpdateItem,
  onTrigger,
}) => {
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customSeedItem, setCustomSeedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const { isCompactMode } = useContext(ThemeContext) || {};
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;
  const isArmorMode = itemType === 'armor';
  const isMagicItemMode = itemType === 'magic_item';

  const singleKind = isArmorMode ? 'Armor' : isMagicItemMode ? 'Magic Item' : 'Weapon';

  const [equippedOnly, setEquippedOnly] = useState(false);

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
  const countLabel = isArmorMode
    ? `Armor & Shields (${items.length})`
    : isMagicItemMode
      ? `Magic Items (${items.length})`
      : `Weapons (${items.length})`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--spacing-sm)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
            {countLabel}
          </span>
          {allowEquip && items.length > 0 && (
            <button
              type='button'
              style={{
                padding: '3px var(--spacing-sm)',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${equippedOnly ? colorTheme : 'var(--border-color)'}`,
                backgroundColor: equippedOnly ? colorTheme : 'var(--bg-surface)',
                color: equippedOnly ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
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
            style={{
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
            }}
            onClick={() => setIsCatalogOpen(true)}
          >
            <span>Add {singleKind}</span>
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
              onRemoveItem={onRemoveItem}
              onEdit={onUpdateItem ? (w) => setEditingItem(w) : null}
              onAdjustAmmo={onAdjustWeaponAmmo}
              onUpdateItemUses={onUpdateItemUses}
              onTrigger={onTrigger}
            />
          );
        })
      )}
      <ItemCatalogModal
        isOpen={isCatalogOpen}
        lockedCategory={singleKind}
        systemConfig={systemConfig}
        currencies={currencies}
        heldWealthMap={characterData?.wealth || {}}
        storedWealthMap={characterData?.bankWealth || {}}
        colorTheme={colorTheme}
        onClose={() => setIsCatalogOpen(false)}
        onLootItem={onLootItem}
        onBuyItem={onBuyItem}
        onOpenCustom={(templateItem) => {
          setIsCatalogOpen(false);
          setCustomSeedItem(templateItem || null);
          setIsCustomModalOpen(true);
        }}
      />
      {editingItem && (onUpdateItem || onLootItem) && (
        <CustomEquipmentModal
          isOpen={Boolean(editingItem)}
          allowedKinds={[singleKind]}
          defaultKind={singleKind}
          initialItem={editingItem}
          isEditingExisting={true}
          allowEquip={allowEquip}
          systemConfig={systemConfig}
          colorTheme={colorTheme}
          onClose={() => setEditingItem(null)}
          onSave={(updatedItem) => {
            if (editingItem.isVirtual && onLootItem) {
              const abilityId =
                editingItem.grantedByAbilityId || editingItem.id.replace(/^virt_/, '');
              onLootItem(
                {
                  ...updatedItem,
                  isVirtual: false,
                  grantedByAbilityId: abilityId,
                  magicBonusByLevel: editingItem.magicBonusByLevel || null,
                  sourceFeature: editingItem.sourceFeature || '',
                },
                1,
              );
            } else {
              onUpdateItem?.(editingItem.id, updatedItem);
            }
            setEditingItem(null);
          }}
        />
      )}
      {isCustomModalOpen && (onLootItem || onBuyItem) && (
        <CustomEquipmentModal
          isOpen={isCustomModalOpen}
          allowedKinds={[singleKind]}
          defaultKind={singleKind}
          initialItem={customSeedItem}
          isEditingExisting={false}
          allowEquip={allowEquip}
          systemConfig={systemConfig}
          colorTheme={colorTheme}
          onClose={() => {
            setIsCustomModalOpen(false);
            setCustomSeedItem(null);
          }}
          onSave={(newItem) => {
            onLootItem?.(newItem, 1);
            setCustomSeedItem(null);
          }}
          onBuy={onBuyItem}
        />
      )}
    </div>
  );
};
