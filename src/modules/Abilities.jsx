import React, { useContext, useMemo, useState } from 'react';
import { ModalContext } from '../contexts/ModalContext';
import {
  FiPlus,
  FiTrash2,
  FiZap,
  FiChevronDown,
  FiChevronUp,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { PipTracker } from './PipTracker';
import {
  buildEffectTargetCatalog,
  summarizeEffectChip,
} from '../components/common/MechanicalEffectBuilder';
import { AddAbilityModal } from '../components/common/AddAbilityModal';

const AbilityCard = ({
  ability,
  abilityId,
  targetLabelMap = {},
  isPendingChoice = false,
  isCompactMode = false,
  colorTheme = 'var(--theme-color)',
  onRemoveAbility,
  onUpdateAbilityUses,
  onTrigger,
}) => {
  const { openLedger } = useContext(ModalContext) || {};
  const [isExpanded, setIsExpanded] = useState(!isCompactMode);

  const isPermanent =
    Boolean(ability.isPermanent) || Boolean(ability.isForced) || Boolean(ability.slotKey);

  const hasDailyUses = Boolean(ability.uses && Number(ability.uses.max) > 0);
  const currentUses = hasDailyUses ? Math.max(0, Number(ability.uses.current) || 0) : 0;
  const maxUses = hasDailyUses ? Math.max(1, Number(ability.uses.max) || 1) : 0;

  const isActive = hasDailyUses ? currentUses > 0 : ability.isActive !== false;
  const isCurse = (ability.category || '').toLowerCase() === 'curse';
  const originLabel = ability.originBadge || ability.source || ability.category || '';
  const alertColor = 'var(--color-debuff, #e53935)';
  const stripeColor = isPendingChoice || isCurse ? alertColor : colorTheme;

  const statBonusChips = Object.entries(ability.statBonus || {}).map(([attrId, val]) =>
    summarizeEffectChip({ targetType: 'attribute', targetId: attrId, value: val }, targetLabelMap),
  );

  const effectChips = Array.from(
    new Set([
      ...statBonusChips,
      ...(ability.effects || []).map((e) => summarizeEffectChip(e, targetLabelMap)),
      ...(Array.isArray(ability.extraEffectChips) ? ability.extraEffectChips : []),
      ...(ability.resistances || []).map((r) => `Resist: ${r}`),
      ...(ability.immunities || []).map((im) => `Immune: ${im}`),
    ]),
  ).filter(Boolean);

  const hasLedger = Boolean(ability.ledger?.length || ability.rollFormula);
  const hasReferenceTable =
    Array.isArray(ability.referenceTable) && ability.referenceTable.length > 0;
  const tableHeaders = ability.referenceTableHeaders || {};
  const showDcColumn =
    hasReferenceTable &&
    ability.referenceTable.some(
      (row) => row.dc !== undefined && row.dc !== null && row.dc !== '' && row.dc !== '—',
    );
  const showRollColumn = Boolean(ability.rollFormula && onTrigger);
  const hasExpandableDetails = Boolean(ability.description || hasReferenceTable);

  const handleOpenAbilityLedger = (e) => {
    if (!openLedger || !hasLedger) return;
    e.preventDefault();
    e.stopPropagation();
    openLedger({
      title: ability.name,
      totalValue: ability.rollFormula || ability.costText || 'Active',
      ledger:
        ability.ledger?.length > 0
          ? ability.ledger
          : [{ source: ability.originBadge || ability.name, value: ability.rollFormula }],
      colorTheme,
    });
  };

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
      onContextMenu={handleOpenAbilityLedger}
      style={{
        border: `1px solid ${isPendingChoice ? alertColor : 'var(--border-color)'}`,
        borderLeft: `4px solid ${stripeColor}`,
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
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
                  padding: 'var(--spacing-xxs) var(--spacing-sm)',
                  borderRadius: 'var(--radius-sm)',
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
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  padding: 'var(--spacing-xxs) var(--spacing-sm)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: `${stripeColor}16`,
                  border: `1px solid ${stripeColor}66`,
                  color: stripeColor,
                }}
              >
                {ability.costText}
              </span>
            )}

            {ability.description && (
              <span style={{ display: 'inline-flex', color: 'var(--text-secondary)' }}>
                {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
              </span>
            )}
          </div>

          {(effectChips.length > 0 || (statBonusChips.length === 0 && ability.subChoiceLabel)) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px' }}>
              {effectChips.map((chip, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    padding: 'var(--spacing-xxs) var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: `${stripeColor}16`,
                    border: `1px solid ${stripeColor}66`,
                    color: 'var(--text-primary)',
                  }}
                >
                  {chip}
                </span>
              ))}

              {statBonusChips.length === 0 && ability.subChoiceLabel && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: 'var(--spacing-xxs) var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: `${stripeColor}16`,
                    border: `1px solid ${stripeColor}66`,
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  <FiCheckCircle size={13} style={{ color: stripeColor, flexShrink: 0 }} />
                  <span>Selected: {ability.subChoiceLabel}</span>
                </div>
              )}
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

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
            flexWrap: 'wrap',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {hasDailyUses && (
            <div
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
                colorTheme={stripeColor}
                onValueChange={(_, nextVal) =>
                  onUpdateAbilityUses && onUpdateAbilityUses(abilityId, nextVal, maxUses)
                }
              />
            </div>
          )}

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
                backgroundColor: stripeColor,
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              <FiZap size={13} />
              <span>{ability.rollLabel || ability.rollFormula}</span>{' '}
            </button>
          )}

          {!isPermanent && onRemoveAbility && (
            <button
              type='button'
              onClick={() => onRemoveAbility(abilityId)}
              title='Remove Boon / Ability'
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

      {isExpanded && hasExpandableDetails && (
        <div
          style={{
            padding: 'var(--spacing-xs) var(--spacing-md) var(--spacing-sm)',
            borderTop: '1px dashed var(--border-color)',
            backgroundColor: 'var(--bg-panel)',
            fontSize: '0.88rem',
            lineHeight: 1.45,
            color: 'var(--text-secondary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {ability.description && <div>{ability.description}</div>}

          {hasReferenceTable && (
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.82rem',
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'var(--bg-app)',
                      borderBottom: '1px solid var(--border-color)',
                      textAlign: 'left',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {showDcColumn && (
                      <th style={{ padding: '6px 8px', width: '48px' }}>
                        {tableHeaders.dc || 'DC'}
                      </th>
                    )}
                    <th style={{ padding: '6px 8px', width: '130px' }}>
                      {tableHeaders.name || 'Option'}
                    </th>
                    <th style={{ padding: '6px 8px' }}>{tableHeaders.effect || 'Effect'}</th>
                    {showRollColumn && (
                      <th style={{ padding: '6px 8px', width: '78px', textAlign: 'right' }}>
                        {tableHeaders.action || 'Check'}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {ability.referenceTable.map((row) => {
                    const isAdv = Boolean(row.hasAdvantage);
                    return (
                      <tr
                        key={row.id || row.name}
                        style={{
                          borderTop: '1px solid var(--border-color)',
                          backgroundColor: isAdv ? `${colorTheme}14` : 'transparent',
                        }}
                      >
                        {showDcColumn && (
                          <td
                            style={{
                              padding: '6px 8px',
                              fontWeight: 800,
                              color: isAdv ? colorTheme : 'var(--text-primary)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {row.dc ?? '—'}
                          </td>
                        )}
                        <td
                          style={{
                            padding: '6px 8px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span>{row.name}</span>
                          {isAdv && (
                            <span
                              style={{
                                marginLeft: '6px',
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '1px 5px',
                                borderRadius: '999px',
                                backgroundColor: colorTheme,
                                color: '#fff',
                                verticalAlign: 'middle',
                              }}
                            >
                              ADV
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '6px 8px', color: 'var(--text-secondary)' }}>
                          {row.effect}
                        </td>
                        {showRollColumn && (
                          <td style={{ padding: '6px 8px', textAlign: 'right' }}>
                            <button
                              type='button'
                              onClick={(e) => {
                                e.stopPropagation();
                                const dcSuffix =
                                  row.dc !== undefined && row.dc !== null && row.dc !== ''
                                    ? ` (DC ${row.dc})`
                                    : '';
                                onTrigger({
                                  actionName: `${ability.name}: ${row.name}${dcSuffix}${isAdv ? ' [ADV]' : ''}`,
                                  rollFormula: ability.rollFormula,
                                  ...(isAdv ? { rollMode: 'advantage' } : {}),
                                });
                              }}
                              style={{
                                padding: '3px 8px',
                                borderRadius: 'var(--radius-sm)',
                                border: `1px solid ${isAdv ? colorTheme : 'var(--border-color)'}`,
                                backgroundColor: isAdv ? colorTheme : 'var(--bg-panel)',
                                color: isAdv ? '#fff' : 'var(--text-primary)',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {isAdv ? 'Roll ADV' : 'Roll'}
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Abilities = ({
  data = [],
  characterData = {},
  uiData = null,
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  onAddAbility,
  onRemoveAbility,
  onUpdateAbilityUses,
  onTrigger,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [isAddOpen, setIsAddOpen] = useState(false);

  const currentLevel = Math.max(1, Number(characterData?.descriptors?.level) || 1);

  const abilities = useMemo(
    () =>
      Array.isArray(data) ? data : Object.entries(data || {}).map(([id, ab]) => ({ id, ...ab })),
    [data],
  );

  const pendingAbilityIds = useMemo(() => {
    const ids = new Set();
    const sections = uiData?.computedData?.advancement?.sections || [];
    sections.forEach((sec) => {
      (sec.items || []).forEach((item) => {
        if (!item?.isPending) return;
        const firstPayload =
          item.controls?.selector?.options?.[0]?.payload || item.controls?.buttons?.[0]?.payload;
        if (firstPayload?.abilityId) ids.add(firstPayload.abilityId);
      });
    });
    return ids;
  }, [uiData]);

  const { labelMap } = useMemo(() => buildEffectTargetCatalog(systemConfig), [systemConfig]);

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
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
          Talents, Boons &amp; Features ({abilities.length})
        </span>
        {onAddAbility && (
          <button
            type='button'
            className='interactive-item'
            onClick={() => setIsAddOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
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
          No talents, boons, or features recorded yet.
        </div>
      ) : (
        abilities.map((ab, idx) => {
          const abId = ab.id ?? ab.name ?? idx;
          return (
            <AbilityCard
              key={abId}
              ability={ab}
              abilityId={abId}
              targetLabelMap={labelMap}
              isPendingChoice={pendingAbilityIds.has(ab.id)}
              isCompactMode={isCompactMode}
              colorTheme={colorTheme}
              onRemoveAbility={onRemoveAbility}
              onUpdateAbilityUses={onUpdateAbilityUses}
              onTrigger={onTrigger}
            />
          );
        })
      )}

      <AddAbilityModal
        isOpen={isAddOpen}
        currentLevel={currentLevel}
        systemConfig={systemConfig}
        colorTheme={colorTheme}
        onClose={() => setIsAddOpen(false)}
        onAddAbility={onAddAbility}
      />
    </div>
  );
};
