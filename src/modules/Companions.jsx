import React, { useState, useMemo } from 'react';
import {
  FiPlus,
  FiTrash2,
  FiShield,
  FiHeart,
  FiZap,
  FiPackage,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiEdit2,
  FiCheck,
} from 'react-icons/fi';

const formatMod = (val) => {
  const n = Number(val) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
};

const CompanionCard = ({
  companion,
  attributes = [],
  characterInventory = [],
  colorTheme,
  onUpdateCompanion,
  onRemoveCompanion,
  onTransferItemToCompanion,
  onRetrieveItemFromCompanion,
  onTrigger,
}) => {
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(companion.name || '');
  const [editAc, setEditAc] = useState(companion.ac ?? 10);
  const [editMaxHp, setEditMaxHp] = useState(companion.baseMaxHp ?? companion.hp?.max ?? 1);
  const [editNotes, setEditNotes] = useState(companion.notes || '');
  const [selectedTransferItemId, setSelectedTransferItemId] = useState('');

  const curHp = companion.hp?.current ?? 0;
  const maxHp = companion.hp?.max ?? 1;
  const isDown = curHp <= 0;
  const isMount = String(companion.role || '').toLowerCase() === 'mount';

  const adjustHp = (delta) => {
    const next = Math.min(maxHp, Math.max(0, curHp + delta));
    onUpdateCompanion?.(companion.id, { hp: { current: next } });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const cleanBaseMax = Math.max(1, Number(editMaxHp) || 1);
    onUpdateCompanion?.(companion.id, {
      name: editName.trim() || companion.name,
      ac: Number(editAc) || 10,
      baseMaxHp: cleanBaseMax,
      hp: { current: curHp, max: cleanBaseMax },
      notes: editNotes,
    });
    setIsEditing(false);
  };

  return (
    <div
      style={{
        border: `1.5px solid ${isDown ? 'var(--color-debuff, #e53935)' : 'var(--border-color)'}`,
        borderLeft: `4px solid ${isDown ? 'var(--color-debuff, #e53935)' : colorTheme}`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-surface)',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--text-primary)' }}>
              {companion.name}
            </h3>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: `${colorTheme}22`,
                color: colorTheme,
                textTransform: 'uppercase',
              }}
            >
              {companion.role || 'Companion'}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: '4px',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
              }}
            >
              LV {companion.effectiveLevel ?? companion.level ?? 0}
              {companion.bonusLevels > 0 ? ` (+${companion.bonusLevels} Class)` : ''}
            </span>
            {companion.species && companion.species !== companion.name && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                ({companion.species})
              </span>
            )}
          </div>
          <div
            style={{
              marginTop: '4px',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span>
              <strong>Move:</strong>{' '}
              {companion.hasWagon ? '4 Hexes/Day (Wagon)' : companion.movement || 'Near'}
            </span>
            {companion.alignment && (
              <span>
                <strong>Alignment:</strong> {companion.alignment}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {isMount && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 9px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${companion.isMounted ? colorTheme : 'var(--border-color)'}`,
                backgroundColor: companion.isMounted ? `${colorTheme}20` : 'var(--bg-panel)',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <input
                type='checkbox'
                checked={Boolean(companion.isMounted)}
                disabled={companion.hasWagon}
                onChange={(e) => onUpdateCompanion?.(companion.id, { isMounted: e.target.checked })}
              />
              <span>
                {companion.hasWagon
                  ? 'Pulling Wagon'
                  : companion.riderAcBonus > 0
                    ? `Mounted (+${companion.riderAcBonus} AC)`
                    : 'Mounted'}
              </span>
            </label>
          )}

          {onUpdateCompanion && (
            <button
              type='button'
              onClick={() => setIsEditing((p) => !p)}
              title='Edit Companion'
              style={{
                padding: '5px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <FiEdit2 size={14} />
            </button>
          )}

          {onRemoveCompanion && (
            <button
              type='button'
              onClick={() => onRemoveCompanion(companion.id)}
              title='Remove Companion'
              style={{
                padding: '5px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--color-debuff, #e53935)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <FiTrash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Inline Quick Edit Form */}
      {isEditing && (
        <form
          onSubmit={handleSaveEdit}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-panel)',
            border: `1px solid ${colorTheme}`,
            alignItems: 'center',
          }}
        >
          <input
            type='text'
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder='Name'
            style={{
              padding: '5px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-primary)',
              flex: '1 1 140px',
            }}
          />
          <label
            style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <span>AC</span>
            <input
              type='number'
              value={editAc}
              onChange={(e) => setEditAc(e.target.value)}
              style={{
                width: '56px',
                padding: '5px 6px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
              }}
            />
          </label>
          <label
            style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <span>Base Max HP</span>
            <input
              type='number'
              min={1}
              value={editMaxHp}
              onChange={(e) => setEditMaxHp(e.target.value)}
              style={{
                width: '64px',
                padding: '5px 6px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
              }}
            />
          </label>
          <input
            type='text'
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder='Notes / Saddle / Barding...'
            style={{
              padding: '5px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-primary)',
              flex: '2 1 180px',
            }}
          />
          <button
            type='submit'
            style={{
              padding: '5px 12px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <FiCheck size={14} /> Save
          </button>
        </form>
      )}

      {/* AC, HP Stepper & Stat Modifiers Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'stretch' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-color)',
          }}
        >
          <FiShield size={15} style={{ color: colorTheme }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>AC</span>
          <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            {companion.ac ?? 10}
          </strong>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-color)',
          }}
        >
          <FiHeart
            size={15}
            style={{ color: isDown ? 'var(--color-debuff, #e53935)' : '#c62828' }}
          />
          <button
            type='button'
            onClick={() => adjustHp(-1)}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '4px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-primary)',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            -
          </button>
          <strong style={{ minWidth: '52px', textAlign: 'center', fontSize: '0.95rem' }}>
            {curHp} / {maxHp}
          </strong>
          <button
            type='button'
            onClick={() => adjustHp(1)}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '4px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              color: 'var(--text-primary)',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            +
          </button>
          {curHp < maxHp && (
            <button
              type='button'
              onClick={() => adjustHp(maxHp - curHp)}
              style={{
                padding: '2px 7px',
                borderRadius: '4px',
                border: `1px solid ${colorTheme}`,
                backgroundColor: 'transparent',
                color: colorTheme,
                fontSize: '0.72rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Full
            </button>
          )}
        </div>

        {/* Stat Modifiers */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {(attributes.length > 0
            ? attributes
            : [
                { id: 'str', abbreviation: 'STR' },
                { id: 'dex', abbreviation: 'DEX' },
                { id: 'con', abbreviation: 'CON' },
                { id: 'int', abbreviation: 'INT' },
                { id: 'wis', abbreviation: 'WIS' },
                { id: 'cha', abbreviation: 'CHA' },
              ]
          ).map((attr) => {
            const modVal = companion.stats?.[attr.id] ?? 0;
            return (
              <button
                key={attr.id}
                type='button'
                onClick={() =>
                  onTrigger?.({
                    actionName: `${companion.name}: ${attr.abbreviation || attr.id.toUpperCase()} Check`,
                    rollFormula: `1d20${formatMod(modVal)}`,
                  })
                }
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '4px 9px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-panel)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  minWidth: '46px',
                }}
              >
                <span
                  style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', fontWeight: 700 }}
                >
                  {attr.abbreviation || attr.id.toUpperCase()}
                </span>
                <strong style={{ fontSize: '0.88rem' }}>{formatMod(modVal)}</strong>
              </button>
            );
          })}
        </div>
      </div>

      {/* Attacks */}
      {Array.isArray(companion.attacks) && companion.attacks.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {companion.attacks.map((atk, aIdx) => (
            <div
              key={aIdx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-color)',
              }}
            >
              <strong style={{ fontSize: '0.85rem' }}>{atk.name}</strong>
              {atk.range && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  ({atk.range})
                </span>
              )}
              {atk.rollFormula && (
                <button
                  type='button'
                  onClick={() =>
                    onTrigger?.({
                      actionName: `${companion.name} — ${atk.name} Attack`,
                      rollFormula: atk.rollFormula,
                    })
                  }
                  style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${colorTheme}`,
                    backgroundColor: 'transparent',
                    color: colorTheme,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <FiZap size={11} /> {atk.rollFormula}
                </button>
              )}
              {atk.damage && (
                <button
                  type='button'
                  onClick={() =>
                    onTrigger?.({
                      actionName: `${companion.name} — ${atk.name} Damage`,
                      rollFormula: atk.damage,
                    })
                  }
                  style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: colorTheme,
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {atk.damage}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Traits & Notes */}
      {((companion.traits && companion.traits.length > 0) || companion.notes) && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-panel)',
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
          }}
        >
          {(companion.traits || []).map((tr, tIdx) => (
            <div key={tIdx}>
              <strong style={{ color: 'var(--text-primary)' }}>{tr.name}:</strong> {tr.description}
            </div>
          ))}
          {companion.notes && (
            <div style={{ fontStyle: 'italic', marginTop: '2px' }}>{companion.notes}</div>
          )}
        </div>
      )}

      {/* Saddlebags / Gear Slots (shown when gearSlots > 0 or items already stored) */}
      {(companion.maxGearSlots > 0 || (companion.inventory || []).length > 0) && (
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <button
            type='button'
            onClick={() => setIsBagOpen((p) => !p)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'transparent',
              border: 'none',
              padding: 0,
              color: 'var(--text-primary)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <FiPackage size={14} style={{ color: colorTheme }} />
              <span>
                Saddlebags &amp; Carried Gear ({companion.usedSlots ?? 0} /{' '}
                {companion.maxGearSlots ?? 0} slots)
              </span>
            </span>
            {isBagOpen ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
          </button>

          {isBagOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {characterInventory.length > 0 && onTransferItemToCompanion && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <select
                    value={selectedTransferItemId}
                    onChange={(e) => setSelectedTransferItemId(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: '180px',
                      padding: '5px 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <option value=''>Stow item from Backpack...</option>
                    {characterInventory.map((it, idx) => {
                      const id = it.id ?? it.name ?? idx;
                      return (
                        <option key={id} value={id}>
                          {it.name} {Number(it.quantity) > 1 ? `(x${it.quantity})` : ''}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type='button'
                    disabled={!selectedTransferItemId}
                    onClick={() => {
                      if (!selectedTransferItemId) return;
                      onTransferItemToCompanion(selectedTransferItemId, companion.id, 1);
                      setSelectedTransferItemId('');
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: colorTheme,
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '0.8rem',
                      cursor: selectedTransferItemId ? 'pointer' : 'not-allowed',
                      opacity: selectedTransferItemId ? 1 : 0.55,
                    }}
                  >
                    Stow 1
                  </button>
                </div>
              )}

              {(companion.inventory || []).length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Nothing stowed on {companion.name}.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {(companion.inventory || []).map((bItem, bIdx) => {
                    const bId = bItem.id ?? bItem.name ?? bIdx;
                    return (
                      <div
                        key={bId}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '5px 8px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-panel)',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.84rem',
                        }}
                      >
                        <span>
                          <strong>{bItem.name}</strong>
                          {Number(bItem.quantity) > 1 ? ` ×${bItem.quantity}` : ''}
                          <span style={{ color: 'var(--text-secondary)', marginLeft: '6px' }}>
                            ({bItem.computedSlots ?? bItem.slots ?? 1} slot
                            {(bItem.computedSlots ?? bItem.slots ?? 1) === 1 ? '' : 's'})
                          </span>
                        </span>
                        {onRetrieveItemFromCompanion && (
                          <button
                            type='button'
                            onClick={() => onRetrieveItemFromCompanion(companion.id, bId, 1)}
                            style={{
                              padding: '3px 8px',
                              borderRadius: '4px',
                              border: `1px solid ${colorTheme}`,
                              backgroundColor: 'transparent',
                              color: colorTheme,
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Take 1
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Companions = ({
  data = [],
  characterData = {},
  systemConfig = {},
  colorTheme = 'var(--accent)',
  onAddCompanion,
  onUpdateCompanion,
  onRemoveCompanion,
  onTransferItemToCompanion,
  onRetrieveItemFromCompanion,
  onTrigger,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('bestiary');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCatalogId, setSelectedCatalogId] = useState('');
  const [nickname, setNickname] = useState('');

  const [customForm, setCustomForm] = useState({
    name: '',
    role: 'Companion',
    level: 1,
    ac: 11,
    hp: 6,
    movement: 'Near',
    gearSlots: 0,
    stats: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
    attackName: '',
    attackFormula: '1d20+0',
    attackDamage: '1d4',
    traitName: '',
    traitDesc: '',
  });

  const companions = Array.isArray(data) ? data : [];
  const catalog = useMemo(() => systemConfig?.referenceData?.companions || [], [systemConfig]);
  const attributes = useMemo(() => systemConfig?.attributes || [], [systemConfig]);

  const filteredCatalog = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        String(c.role || '')
          .toLowerCase()
          .includes(q),
    );
  }, [catalog, searchTerm]);

  const selectedEntry =
    catalog.find((c) => c.id === selectedCatalogId) || filteredCatalog[0] || null;

  const handleAddFromCatalog = (e) => {
    e.preventDefault();
    if (!selectedEntry || !onAddCompanion) return;
    onAddCompanion({
      ...selectedEntry,
      name: nickname.trim() || selectedEntry.name,
      species: selectedEntry.name,
    });
    setNickname('');
    setIsModalOpen(false);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customForm.name.trim() || !onAddCompanion) return;
    onAddCompanion({
      name: customForm.name.trim(),
      species: customForm.name.trim(),
      role: customForm.role,
      level: Number(customForm.level) || 0,
      ac: Number(customForm.ac) || 10,
      hp: Math.max(1, Number(customForm.hp) || 1),
      movement: customForm.movement || 'Near',
      gearSlots: Math.max(0, Number(customForm.gearSlots) || 0),
      stats: customForm.stats,
      attacks: customForm.attackName.trim()
        ? [
            {
              name: customForm.attackName.trim(),
              rollFormula: customForm.attackFormula.trim() || '1d20',
              damage: customForm.attackDamage.trim() || '1d4',
            },
          ]
        : [],
      traits: customForm.traitName.trim()
        ? [
            {
              name: customForm.traitName.trim(),
              description: customForm.traitDesc.trim(),
            },
          ]
        : [],
    });
    setIsModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          Companions, Familiars &amp; Mounts ({companions.length})
        </span>
        {onAddCompanion && (
          <button
            type='button'
            onClick={() => {
              setModalTab(catalog.length > 0 ? 'bestiary' : 'custom');
              setIsModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <FiPlus size={15} />
            <span>Add Companion / Mount</span>
          </button>
        )}
      </div>

      {/* Roster List */}
      {companions.length === 0 ? (
        <div
          style={{
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--border-color)',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
          }}
        >
          No companions, familiars, or mounts active. Add one from the Bestiary or create a custom
          creature.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {companions.map((comp) => (
            <CompanionCard
              key={comp.id}
              companion={comp}
              attributes={attributes}
              characterInventory={characterData?.inventory || []}
              colorTheme={colorTheme}
              onUpdateCompanion={onUpdateCompanion}
              onRemoveCompanion={onRemoveCompanion}
              onTransferItemToCompanion={onTransferItemToCompanion}
              onRetrieveItemFromCompanion={onRetrieveItemFromCompanion}
              onTrigger={onTrigger}
            />
          ))}
        </div>
      )}

      {/* Add Modal (Bestiary + Custom) */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2200,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--bg-panel)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              width: '100%',
              maxWidth: '520px',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 16px',
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Add Companion or Mount</h3>
              <button
                type='button'
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <FiX size={20} />
              </button>
            </div>

            {catalog.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                {['bestiary', 'custom'].map((tabKey) => (
                  <button
                    key={tabKey}
                    type='button'
                    onClick={() => setModalTab(tabKey)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      border: 'none',
                      borderBottom:
                        modalTab === tabKey ? `3px solid ${colorTheme}` : '3px solid transparent',
                      backgroundColor: 'transparent',
                      color: modalTab === tabKey ? colorTheme : 'var(--text-secondary)',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      fontSize: '0.8rem',
                    }}
                  >
                    {tabKey === 'bestiary' ? 'Bestiary Presets' : 'Custom Creature'}
                  </button>
                ))}
              </div>
            )}

            <div style={{ padding: '16px', overflowY: 'auto' }}>
              {modalTab === 'bestiary' && catalog.length > 0 ? (
                <form
                  onSubmit={handleAddFromCatalog}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <input
                    type='text'
                    placeholder='Search mounts, familiars, companions...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      maxHeight: '220px',
                      overflowY: 'auto',
                    }}
                  >
                    {filteredCatalog.map((entry) => {
                      const active = selectedEntry?.id === entry.id;
                      return (
                        <div
                          key={entry.id}
                          onClick={() => setSelectedCatalogId(entry.id)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
                            backgroundColor: active ? `${colorTheme}18` : 'var(--bg-surface)',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <strong>{entry.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              LV {entry.level} • AC {entry.ac} • HP {entry.hp} • {entry.movement}
                              {entry.gearSlots > 0 ? ` • ${entry.gearSlots} Slots` : ''}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: '999px',
                              backgroundColor: 'var(--bg-app)',
                              border: '1px solid var(--border-color)',
                            }}
                          >
                            {entry.role}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <input
                    type='text'
                    placeholder='Optional Name / Nickname (e.g., Shadowfax, Pip)...'
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                    }}
                  />

                  <button
                    type='submit'
                    disabled={!selectedEntry}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: colorTheme,
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Add {selectedEntry?.name || 'Companion'}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleAddCustom}
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type='text'
                      required
                      placeholder='Creature Name'
                      value={customForm.name}
                      onChange={(e) => setCustomForm((p) => ({ ...p, name: e.target.value }))}
                      style={{
                        flex: 2,
                        padding: '8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <select
                      value={customForm.role}
                      onChange={(e) => setCustomForm((p) => ({ ...p, role: e.target.value }))}
                      style={{
                        flex: 1,
                        padding: '8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value='Companion'>Companion</option>
                      <option value='Mount'>Mount</option>
                      <option value='Familiar'>Familiar</option>
                      <option value='Retainer'>Retainer</option>
                    </select>
                  </div>

                  <div
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}
                  >
                    {[
                      { key: 'level', label: 'Level' },
                      { key: 'ac', label: 'AC' },
                      { key: 'hp', label: 'Max HP' },
                      { key: 'gearSlots', label: 'Gear Slots' },
                    ].map((f) => (
                      <label
                        key={f.key}
                        style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}
                      >
                        <span>{f.label}</span>
                        <input
                          type='number'
                          value={customForm[f.key]}
                          onChange={(e) =>
                            setCustomForm((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          style={{
                            width: '100%',
                            marginTop: '2px',
                            padding: '6px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-app)',
                            color: 'var(--text-primary)',
                            boxSizing: 'border-box',
                          }}
                        />
                      </label>
                    ))}
                  </div>

                  <input
                    type='text'
                    placeholder='Movement (e.g., Near, Double Near, Near (Fly))'
                    value={customForm.movement}
                    onChange={(e) => setCustomForm((p) => ({ ...p, movement: e.target.value }))}
                    style={{
                      padding: '8px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                    }}
                  />

                  <div
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}
                  >
                    {['str', 'dex', 'con', 'int', 'wis', 'cha'].map((statKey) => (
                      <label
                        key={statKey}
                        style={{
                          fontSize: '0.72rem',
                          textAlign: 'center',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span>{statKey.toUpperCase()}</span>
                        <input
                          type='number'
                          value={customForm.stats[statKey]}
                          onChange={(e) =>
                            setCustomForm((p) => ({
                              ...p,
                              stats: { ...p.stats, [statKey]: Number(e.target.value) || 0 },
                            }))
                          }
                          style={{
                            width: '100%',
                            marginTop: '2px',
                            padding: '5px',
                            textAlign: 'center',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-app)',
                            color: 'var(--text-primary)',
                            boxSizing: 'border-box',
                          }}
                        />
                      </label>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '6px' }}>
                    <input
                      type='text'
                      placeholder='Attack Name (optional)'
                      value={customForm.attackName}
                      onChange={(e) => setCustomForm((p) => ({ ...p, attackName: e.target.value }))}
                      style={{
                        padding: '7px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <input
                      type='text'
                      placeholder='1d20+2'
                      value={customForm.attackFormula}
                      onChange={(e) =>
                        setCustomForm((p) => ({ ...p, attackFormula: e.target.value }))
                      }
                      style={{
                        padding: '7px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <input
                      type='text'
                      placeholder='1d6'
                      value={customForm.attackDamage}
                      onChange={(e) =>
                        setCustomForm((p) => ({ ...p, attackDamage: e.target.value }))
                      }
                      style={{
                        padding: '7px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <input
                    type='text'
                    placeholder='Special Trait Name (optional)'
                    value={customForm.traitName}
                    onChange={(e) => setCustomForm((p) => ({ ...p, traitName: e.target.value }))}
                    style={{
                      padding: '7px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {customForm.traitName.trim() && (
                    <textarea
                      rows={2}
                      placeholder='Trait description...'
                      value={customForm.traitDesc}
                      onChange={(e) => setCustomForm((p) => ({ ...p, traitDesc: e.target.value }))}
                      style={{
                        padding: '7px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  )}

                  <button
                    type='submit'
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: colorTheme,
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Create Custom Companion
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
