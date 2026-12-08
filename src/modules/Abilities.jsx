import React, { useState, useMemo, useContext } from 'react';
import {
  FiZap,
  FiPlus,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { PipTracker } from './PipTracker';

const formatOriginBadge = (ability) => {
  const parts = [];
  if (ability.slotKey) {
    const lvlMatch = ability.slotKey.match(/^lvl_(\d+)_talent_(\d+)$/);
    if (lvlMatch) {
      const [, lvl, idx] = lvlMatch;
      parts.push(idx === '1' && lvl === '1' ? 'Lv 1 Ambitious Talent' : `Lv ${lvl} Talent`);
    } else if (ability.slotKey.startsWith('bonus_talent_')) {
      parts.push('Bonus Talent');
    }
  } else if (ability.source) {
    parts.push(ability.source);
  }

  if (ability.rolled2d6) {
    parts.push(`2d6: ${ability.rolled2d6}`);
  }
  return parts.join(' • ');
};

const AbilityCard = ({
  ability,
  abilityId,
  isPendingChoice = false,
  isCompactMode = false,
  colorTheme = 'var(--theme-color)',
  onToggleAbility,
  onDeleteAbility,
  onUpdateAbilityUses,
  onTrigger,
}) => {
  const [isExpanded, setIsExpanded] = useState(!isCompactMode);

  const isPermanent =
    Boolean(ability.isForced) ||
    Boolean(ability.slotKey) ||
    ['Class Talent', 'Class Feature', 'Ancestry Trait'].includes(ability.category);

  const hasDailyUses = Boolean(ability.uses && Number(ability.uses.max) > 0);
  const currentUses = hasDailyUses ? Math.max(0, Number(ability.uses.current) || 0) : 0;
  const maxUses = hasDailyUses ? Math.max(1, Number(ability.uses.max) || 1) : 0;

  const isActive = hasDailyUses ? currentUses > 0 : isPermanent || ability.isActive !== false;
  const originLabel = formatOriginBadge(ability);
  const alertColor = 'var(--color-debuff, #e53935)';

  const handleRoll = (e) => {
    e.stopPropagation();
    if (!onTrigger || !ability.rollFormula) return;
    onTrigger({
      actionName: ability.subChoiceLabel
        ? `${ability.name} (${ability.subChoiceLabel})`
        : ability.name,
      rollFormula: ability.rollFormula,
    });
  };

  return (
    <div
      style={{
        border: `1px solid ${isPendingChoice ? alertColor : 'var(--border-color)'}`,
        borderLeft: `4px solid ${isPendingChoice ? alertColor : colorTheme}`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-surface)',
        opacity: isActive ? 1 : 0.65,
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => ability.description && setIsExpanded((prev) => !prev)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          padding: isCompactMode
            ? 'var(--spacing-xs) var(--spacing-sm)'
            : 'var(--spacing-sm) var(--spacing-md)',
          gap: 'var(--spacing-sm)',
          cursor: ability.description ? 'pointer' : 'default',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Title, Origin/Level, Selection Pill & Description */}
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: isCompactMode ? '0.98rem' : '1.05rem',
                fontWeight: 'bold',
                color: 'var(--text-primary)',
              }}
            >
              {ability.name}
            </span>

            {originLabel && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 'bold',
                  padding: '2px 7px',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-app)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                }}
              >
                {originLabel}
              </span>
            )}

            {ability.costText && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 'bold',
                  padding: '2px 7px',
                  borderRadius: '4px',
                  backgroundColor: `${colorTheme}18`,
                  border: `1px solid ${colorTheme}`,
                  color: colorTheme,
                }}
              >
                {ability.costText}
              </span>
            )}

            {ability.description && (
              <span
                style={{
                  display: 'inline-flex',
                  color: 'var(--text-secondary)',
                }}
              >
                {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
              </span>
            )}
          </div>

          {/* Advancement Sub-Choice Selection Display */}
          {ability.subChoiceLabel && (
            <div
              style={{
                marginTop: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: `${colorTheme}1A`,
                border: `1px solid ${colorTheme}`,
                color: 'var(--text-primary)',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              <FiCheckCircle size={13} style={{ color: colorTheme, flexShrink: 0 }} />
              <span>Selected: {ability.subChoiceLabel}</span>
            </div>
          )}

          {!ability.subChoiceLabel && isPendingChoice && (
            <div
              style={{
                marginTop: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: `${alertColor}18`,
                border: `1px solid ${alertColor}`,
                color: alertColor,
                fontSize: '0.8rem',
                fontWeight: 'bold',
              }}
            >
              <FiAlertCircle size={13} style={{ flexShrink: 0 }} />
              <span>Selection pending in Journey tab</span>
            </div>
          )}
        </div>

        {/* Right: Roll Button, Optional Toggle (Custom Stances Only) & Delete (Custom Only) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {ability.rollFormula && onTrigger && (
            <button
              type='button'
              className='interactive-item'
              onClick={handleRoll}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 10px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: colorTheme,
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              <FiZap size={13} />
              <span>{ability.rollFormula}</span>
            </button>
          )}
          {hasDailyUses && (
            <div
              title={`${currentUses} of ${maxUses} uses remaining (restores on rest)`}
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
              }}
            >
              <PipTracker
                label={`Uses (${currentUses}/${maxUses})`}
                currentValue={currentUses}
                maxValue={maxUses}
                colorTheme={colorTheme}
                onValueChange={(_, nextVal) =>
                  onUpdateAbilityUses && onUpdateAbilityUses(abilityId, nextVal)
                }
              />
            </div>
          )}
          {!isPermanent && onToggleAbility && (
            <label
              title={isActive ? 'Active' : 'Inactive'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type='checkbox'
                checked={isActive}
                onChange={(e) => onToggleAbility(abilityId, e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <span>Active</span>
            </label>
          )}

          {!isPermanent && onDeleteAbility && (
            <button
              type='button'
              onClick={() => onDeleteAbility(abilityId)}
              title='Remove Ability'
              aria-label={`Remove ${ability.name}`}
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
      </div>

      {isExpanded && ability.description && (
        <div
          style={{
            padding: 'var(--spacing-xs) var(--spacing-md) var(--spacing-sm)',
            borderTop: '1px dashed var(--border-color)',
            backgroundColor: 'var(--bg-panel)',
            fontSize: '0.88rem',
            lineHeight: 1.45,
            color: 'var(--text-secondary)',
          }}
        >
          {ability.description}
        </div>
      )}
    </div>
  );
};

export const Abilities = ({
  data = [],
  uiData = null,
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  onAddAbility,
  onToggleAbility,
  onDeleteAbility,
  onUpdateAbilityUses,
  onTrigger,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedCatalogId, setSelectedCatalogId] = useState('');
  const [customForm, setCustomForm] = useState({
    name: '',
    category: 'Boon',
    costText: '',
    rollFormula: '',
    description: '',
  });

  const abilities = useMemo(
    () =>
      Array.isArray(data) ? data : Object.entries(data || {}).map(([id, ab]) => ({ id, ...ab })),
    [data],
  );

  // Detect any abilities that still have an unresolved choice in Advancement
  const pendingAbilityIds = useMemo(() => {
    const ids = new Set();
    const sections = uiData?.computedData?.advancement?.sections || [];
    sections.forEach((sec) => {
      (sec.items || []).forEach((item) => {
        if (!item?.isPending) return;
        const firstPayload =
          item.controls?.selector?.options?.[0]?.payload || item.controls?.buttons?.[0]?.payload;
        if (firstPayload?.abilityId) {
          ids.add(firstPayload.abilityId);
        }
      });
    });
    return ids;
  }, [uiData]);

  // Agnostic abilities from referenceData.abilities
  const agnosticCatalog = useMemo(
    () => systemConfig?.referenceData?.abilities || [],
    [systemConfig],
  );

  const handleAddFromCatalog = () => {
    const template = agnosticCatalog.find((a) => a.id === selectedCatalogId);
    if (!template || !onAddAbility) return;
    onAddAbility({
      ...template,
      catalogId: template.id,
      isActive: true,
      isForced: false,
    });
    setSelectedCatalogId('');
    setIsAddOpen(false);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customForm.name.trim() || !onAddAbility) return;
    onAddAbility({
      name: customForm.name.trim(),
      category: customForm.category.trim() || 'Custom',
      source: 'Custom',
      costText: customForm.costText.trim(),
      rollFormula: customForm.rollFormula.trim(),
      description: customForm.description.trim(),
      isActive: true,
      isForced: false,
    });
    setCustomForm({
      name: '',
      category: 'Boon',
      costText: '',
      rollFormula: '',
      description: '',
    });
    setIsAddOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--spacing-sm)',
        }}
      >
        <span
          style={{
            fontSize: '0.85rem',
            fontWeight: 'bold',
            color: 'var(--text-secondary)',
          }}
        >
          Talents & Features ({abilities.length})
        </span>

        {onAddAbility && (
          <button
            type='button'
            className='interactive-item'
            onClick={() => setIsAddOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: colorTheme,
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--spacing-xs) var(--spacing-md)',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <FiPlus size={15} />
            <span>Add Boon / Ability</span>
          </button>
        )}
      </div>

      {abilities.length === 0 ? (
        <div
          style={{
            color: 'var(--text-secondary)',
            padding: 'var(--spacing-sm)',
            fontStyle: 'italic',
          }}
        >
          No talents or features recorded yet.
        </div>
      ) : (
        abilities.map((ab, idx) => {
          const abId = ab.id ?? ab.name ?? idx;
          return (
            <AbilityCard
              key={abId}
              ability={ab}
              abilityId={abId}
              isPendingChoice={pendingAbilityIds.has(ab.id)}
              isCompactMode={isCompactMode}
              colorTheme={colorTheme}
              onToggleAbility={onToggleAbility}
              onDeleteAbility={onDeleteAbility}
              onUpdateAbilityUses={onUpdateAbilityUses}
              onTrigger={onTrigger}
            />
          );
        })
      )}

      {isAddOpen && (
        <div
          onClick={() => setIsAddOpen(false)}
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
              maxWidth: '480px',
              padding: 'var(--spacing-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--spacing-md)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>
                Add Boon or Custom Ability
              </h3>
              <button
                type='button'
                onClick={() => setIsAddOpen(false)}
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

            {agnosticCatalog.length > 0 && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={selectedCatalogId}
                  onChange={(e) => setSelectedCatalogId(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value=''>Select a universal boon/ability...</option>
                  {agnosticCatalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <button
                  type='button'
                  disabled={!selectedCatalogId}
                  onClick={handleAddFromCatalog}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: colorTheme,
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: selectedCatalogId ? 'pointer' : 'not-allowed',
                    opacity: selectedCatalogId ? 1 : 0.5,
                  }}
                >
                  Add
                </button>
              </div>
            )}

            <form
              onSubmit={handleAddCustom}
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <input
                type='text'
                required
                placeholder='Custom Ability / Boon Name'
                value={customForm.name}
                onChange={(e) => setCustomForm((p) => ({ ...p, name: e.target.value }))}
                style={{
                  padding: '8px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-app)',
                  color: 'var(--text-primary)',
                }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input
                  type='text'
                  placeholder='Usage / Cost (e.g., 1/Day)'
                  value={customForm.costText}
                  onChange={(e) => setCustomForm((p) => ({ ...p, costText: e.target.value }))}
                  style={{
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                  }}
                />
                <input
                  type='text'
                  placeholder='Roll Formula (e.g., 1d20+WIS_MOD)'
                  value={customForm.rollFormula}
                  onChange={(e) => setCustomForm((p) => ({ ...p, rollFormula: e.target.value }))}
                  style={{
                    padding: '8px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <textarea
                rows='3'
                placeholder='Rules description...'
                value={customForm.description}
                onChange={(e) => setCustomForm((p) => ({ ...p, description: e.target.value }))}
                style={{
                  padding: '8px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-app)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type='submit'
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: colorTheme,
                  color: '#fff',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Create Custom Ability
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
