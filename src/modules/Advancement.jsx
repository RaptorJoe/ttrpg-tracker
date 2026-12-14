import React, { useState } from 'react';
import { FiAward, FiPlus, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const LevelMilestoneCard = ({
  milestone,
  subtitle = null,
  date = null,
  items = [],
  colorTheme = 'var(--accent)',
  showTimelineLine = true,
  onResolveAdvancement,
}) => {
  const [expandedItems, setExpandedItems] = useState({});
  const [selectedValues, setSelectedValues] = useState({});
  const [multiValuesByItem, setMultiValuesByItem] = useState({});

  const toggleDetail = (idx) => {
    setExpandedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const alertColor = 'var(--color-debuff, #e53935)';

  return (
    <div
      style={{
        display: 'flex',
        gap: '14px',
        marginBottom: showTimelineLine ? '20px' : '0',
        position: 'relative',
      }}
    >
      {showTimelineLine && (
        <div
          style={{
            position: 'absolute',
            left: '7px',
            top: '22px',
            bottom: '-20px',
            width: '2px',
            backgroundColor: 'var(--border-color)',
            zIndex: 1,
          }}
        />
      )}
      <div
        style={{
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          backgroundColor: items.some((i) => i.isPending) ? alertColor : colorTheme,
          marginTop: '4px',
          zIndex: 2,
          flexShrink: 0,
        }}
      />

      <div
        style={{
          flex: 1,
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: items.length > 0 ? '10px' : '0',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <h4
            style={{
              fontSize: '1.1rem',
              fontWeight: 'bold',
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            {milestone}
          </h4>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {subtitle && (
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: `${colorTheme}22`,
                  color: colorTheme,
                  textTransform: 'uppercase',
                }}
              >
                {subtitle}
              </span>
            )}
            {date && (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{date}</span>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {items.map((item, idx) => {
              const normalized = typeof item === 'string' ? { label: item } : item;
              const isPending = Boolean(normalized.isPending);
              const hasDetail = Boolean(normalized.detail);
              const isOpen = isPending || Boolean(expandedItems[idx]);

              const selector = normalized.controls?.selector;
              const chosenOpt = selectedValues[idx]
                ? (selector?.options || []).find(
                    (o) => String(o.id) === String(selectedValues[idx]),
                  )
                : null;

              const subSelectors =
                normalized.controls?.subSelectors || chosenOpt?.subSelectors || null;
              const subSubmitPayload =
                normalized.controls?.subSubmitPayload || chosenOpt?.subSubmitPayload || null;
              const subSubmitLabel =
                normalized.controls?.subSubmitLabel || chosenOpt?.subSubmitLabel || 'Confirm';
              const currentMultiValues = multiValuesByItem[idx] || [];
              const requireDistinct = Boolean(
                normalized.controls?.requireDistinctSelections ||
                chosenOpt?.requireDistinctSelections,
              );
              const resolvedSubValues = Array.isArray(subSelectors)
                ? subSelectors.map(
                    (sel, sIdx) =>
                      currentMultiValues[sIdx] ?? sel.defaultValue ?? sel.options?.[0]?.value ?? '',
                  )
                : [];
              const hasDuplicateSubValues =
                requireDistinct && new Set(resolvedSubValues).size !== resolvedSubValues.length;

              return (
                <div
                  key={idx}
                  onClick={() => !isPending && hasDetail && toggleDetail(idx)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-panel)',
                    border: isPending ? `2px solid ${alertColor}` : '1px solid var(--border-color)',
                    cursor: !isPending && hasDetail ? 'pointer' : 'default',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '0.94rem',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {normalized.label}
                    </span>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexShrink: 0,
                      }}
                    >
                      {normalized.badge && (
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 'bold',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: isPending ? `${alertColor}20` : 'var(--bg-app)',
                            color: isPending ? alertColor : 'var(--text-secondary)',
                            border: `1px solid ${isPending ? alertColor : 'var(--border-color)'}`,
                            textTransform: 'uppercase',
                          }}
                        >
                          {normalized.badge}
                        </span>
                      )}
                      {!isPending && hasDetail && (
                        <span
                          style={{
                            color: 'var(--text-secondary)',
                            display: 'inline-flex',
                          }}
                        >
                          {isOpen ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                        </span>
                      )}
                    </div>
                  </div>

                  {isOpen && normalized.detail && (
                    <div
                      style={{
                        marginTop: '6px',
                        paddingTop: '6px',
                        borderTop: '1px dashed var(--border-color)',
                        fontSize: '0.86rem',
                        lineHeight: 1.45,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {normalized.detail}
                    </div>
                  )}

                  {/* Interactive Resolution Controls for Pending Items */}
                  {isPending && normalized.controls && onResolveAdvancement && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        marginTop: '10px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '8px',
                          alignItems: 'center',
                        }}
                      >
                        {(normalized.controls.buttons || []).map((btn, bIdx) => (
                          <button
                            key={bIdx}
                            type='button'
                            onClick={() => btn.payload && onResolveAdvancement(btn.payload)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 'var(--radius-sm)',
                              border: 'none',
                              backgroundColor: btn.variant === 'theme' ? colorTheme : alertColor,
                              color: '#fff',
                              fontWeight: 'bold',
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            {btn.label}
                          </button>
                        ))}

                        {selector?.options?.length > 0 && (
                          <select
                            value={selectedValues[idx] || ''}
                            onChange={(e) => {
                              setSelectedValues((prev) => ({
                                ...prev,
                                [idx]: e.target.value,
                              }));
                              setMultiValuesByItem((prev) => ({
                                ...prev,
                                [idx]: [],
                              }));
                            }}
                            style={{
                              padding: '6px 8px',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'var(--bg-app)',
                              color: 'var(--text-primary)',
                              fontSize: '0.84rem',
                              flex: 1,
                              minWidth: '200px',
                            }}
                          >
                            <option value=''>
                              {selector.placeholder || 'Select an option to preview...'}
                            </option>
                            {selector.options.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Direct Multi-Dropdown Controls (when not nested under a primary selector) */}
                      {!chosenOpt &&
                        Array.isArray(subSelectors) &&
                        subSelectors.length > 0 &&
                        subSubmitPayload && (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '8px',
                              alignItems: 'center',
                            }}
                          >
                            {subSelectors.map((sel, sIdx) => {
                              return (
                                <select
                                  key={sel.id || sIdx}
                                  value={resolvedSubValues[sIdx]}
                                  onChange={(e) => {
                                    const nextArr = [...resolvedSubValues];
                                    nextArr[sIdx] = e.target.value;
                                    setMultiValuesByItem((prev) => ({
                                      ...prev,
                                      [idx]: nextArr,
                                    }));
                                  }}
                                  style={{
                                    padding: '6px 8px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border-color)',
                                    backgroundColor: 'var(--bg-app)',
                                    color: 'var(--text-primary)',
                                    fontSize: '0.82rem',
                                  }}
                                >
                                  {(sel.options || []).map((opt) => {
                                    const takenElsewhere =
                                      requireDistinct &&
                                      resolvedSubValues.some(
                                        (val, otherIdx) => otherIdx !== sIdx && val === opt.value,
                                      );
                                    return (
                                      <option
                                        key={opt.value}
                                        value={opt.value}
                                        disabled={takenElsewhere}
                                      >
                                        {opt.label}
                                      </option>
                                    );
                                  })}
                                </select>
                              );
                            })}

                            <button
                              type='button'
                              onClick={() => {
                                const resolvedSelections = subSelectors.map(
                                  (sel, sIdx) =>
                                    currentMultiValues[sIdx] ?? sel.options?.[0]?.value ?? '',
                                );
                                setMultiValuesByItem((prev) => ({ ...prev, [idx]: [] }));
                                onResolveAdvancement({
                                  ...subSubmitPayload,
                                  selections: resolvedSelections,
                                });
                              }}
                              style={{
                                padding: '6px 14px',
                                borderRadius: 'var(--radius-sm)',
                                border: 'none',
                                backgroundColor: colorTheme,
                                color: '#fff',
                                fontWeight: 'bold',
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                              }}
                            >
                              {subSubmitLabel}
                            </button>
                          </div>
                        )}

                      {/* Live Preview Card + Confirm Button (or Nested Sub-Selectors) for Highlighted Option */}
                      {chosenOpt && (
                        <div
                          style={{
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--bg-surface)',
                            border: `1px solid ${colorTheme}`,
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
                              gap: '8px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <strong
                              style={{
                                color: 'var(--text-primary)',
                                fontSize: '0.92rem',
                              }}
                            >
                              {chosenOpt.name}
                            </strong>
                            {chosenOpt.meta && (
                              <span
                                style={{
                                  fontSize: '0.75rem',
                                  color: colorTheme,
                                  fontWeight: 'bold',
                                }}
                              >
                                {chosenOpt.meta}
                              </span>
                            )}
                          </div>

                          {chosenOpt.description && (
                            <p
                              style={{
                                margin: 0,
                                fontSize: '0.84rem',
                                lineHeight: 1.45,
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {chosenOpt.description}
                            </p>
                          )}

                          {Array.isArray(subSelectors) &&
                          subSelectors.length > 0 &&
                          subSubmitPayload ? (
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '8px',
                                alignItems: 'center',
                                justifyContent: 'flex-end',
                              }}
                            >
                              {subSelectors.map((sel, sIdx) => {
                                return (
                                  <select
                                    key={sel.id || sIdx}
                                    value={resolvedSubValues[sIdx]}
                                    onChange={(e) => {
                                      const nextArr = [...resolvedSubValues];
                                      nextArr[sIdx] = e.target.value;
                                      setMultiValuesByItem((prev) => ({
                                        ...prev,
                                        [idx]: nextArr,
                                      }));
                                    }}
                                    style={{
                                      padding: '6px 8px',
                                      borderRadius: 'var(--radius-sm)',
                                      border: '1px solid var(--border-color)',
                                      backgroundColor: 'var(--bg-app)',
                                      color: 'var(--text-primary)',
                                      fontSize: '0.82rem',
                                    }}
                                  >
                                    {(sel.options || []).map((opt) => {
                                      const takenElsewhere =
                                        requireDistinct &&
                                        resolvedSubValues.some(
                                          (val, otherIdx) => otherIdx !== sIdx && val === opt.value,
                                        );
                                      return (
                                        <option
                                          key={opt.value}
                                          value={opt.value}
                                          disabled={takenElsewhere}
                                        >
                                          {opt.label}
                                        </option>
                                      );
                                    })}
                                  </select>
                                );
                              })}

                              <button
                                type='button'
                                disabled={hasDuplicateSubValues}
                                onClick={() => {
                                  if (hasDuplicateSubValues) return;
                                  setSelectedValues((prev) => ({ ...prev, [idx]: '' }));
                                  setMultiValuesByItem((prev) => ({ ...prev, [idx]: [] }));
                                  onResolveAdvancement({
                                    ...subSubmitPayload,
                                    selections: resolvedSubValues,
                                  });
                                }}
                                style={{
                                  padding: '6px 14px',
                                  borderRadius: 'var(--radius-sm)',
                                  border: 'none',
                                  backgroundColor: colorTheme,
                                  color: '#fff',
                                  fontWeight: 'bold',
                                  fontSize: '0.82rem',
                                  cursor: hasDuplicateSubValues ? 'not-allowed' : 'pointer',
                                  opacity: hasDuplicateSubValues ? 0.55 : 1,
                                }}
                              >
                                {subSubmitLabel}
                              </button>
                            </div>
                          ) : (
                            chosenOpt.payload && (
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                }}
                              >
                                <button
                                  type='button'
                                  onClick={() => {
                                    setSelectedValues((prev) => ({
                                      ...prev,
                                      [idx]: '',
                                    }));
                                    onResolveAdvancement(chosenOpt.payload);
                                  }}
                                  style={{
                                    padding: '6px 14px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: 'none',
                                    backgroundColor: colorTheme,
                                    color: '#fff',
                                    fontWeight: 'bold',
                                    fontSize: '0.82rem',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {chosenOpt.confirmLabel ||
                                    `${selector?.confirmPrefix || 'Confirm'} ${chosenOpt.name}`}
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const Advancement = ({
  data,
  colorTheme = 'var(--accent)',
  onAddAdvancementLog,
  onAdjustXp,
  onLevelUp,
  onResolveAdvancement,
}) => {
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [logLevel, setLogLevel] = useState('');
  const [logTitle, setLogTitle] = useState('');
  const [logDetail, setLogDetail] = useState('');

  const currentLevel = Number(data?.currentLevel ?? 1);
  const maxLevel = Number(data?.maxLevel ?? 99);
  const xp = Number(data?.xp ?? 0);
  const nextLevelXp = Number(data?.nextLevelXp ?? currentLevel * 10);
  const canLevelUp =
    typeof data?.canLevelUp === 'boolean'
      ? data.canLevelUp
      : currentLevel >= 1 && currentLevel < maxLevel && nextLevelXp > 0 && xp >= nextLevelXp;

  // Supports compiled engine summary ({ currentLevel, xp, nextLevelXp, sections }) or raw array
  const isCompiledSummary = data && !Array.isArray(data) && Array.isArray(data.sections);

  const sections = isCompiledSummary
    ? data.sections
    : Array.isArray(data)
      ? data.map((entry, i) => ({
          id: entry.id || i,
          milestone: entry.milestone || entry.title || 'Milestone',
          date: entry.date || null,
          items: entry.changes || [],
        }))
      : data
        ? [{ id: 'single', milestone: data.milestone || 'Progression', items: data.changes || [] }]
        : [];

  const handleSaveLog = (e) => {
    e.preventDefault();
    if (!logDetail.trim() || !onAddAdvancementLog) return;

    onAddAdvancementLog({
      level: logLevel !== '' ? Number(logLevel) : null,
      milestone: logTitle.trim() || (logLevel !== '' ? `Level ${logLevel} Roll` : 'Milestone'),
      changes: [logDetail.trim()],
    });

    setLogTitle('');
    setLogDetail('');
    setIsLogOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
      {/* XP & Level-Up Summary Banner */}
      {isCompiledSummary && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--spacing-sm)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FiAward size={20} style={{ color: colorTheme }} />
            <div>
              <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                Level {data.currentLevel} Progression
              </div>
              {data.xpLabel && (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {data.xpLabel}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {onAdjustXp && (
              <button
                type='button'
                className='interactive-item'
                onClick={() => onAdjustXp(1)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: colorTheme || 'var(--accent)',
                  color: 'var(--text-primary)',
                  fontWeight: 'bold',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                +1 XP
              </button>
            )}

            <style>
              {`
          @keyframes levelUpStrobe {
            0%, 100% {
              transform: scale(1);
              box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.75);
              filter: brightness(1);
            }
            50% {
              transform: scale(1.05);
              box-shadow: 0 0 14px 4px rgba(229, 57, 53, 0.85);
              filter: brightness(1.2);
            }
          }
        `}
            </style>

            {onLevelUp && currentLevel < maxLevel && (
              <button
                type='button'
                onClick={onLevelUp}
                title={
                  canLevelUp
                    ? `Ready to advance to Level ${currentLevel + 1}!`
                    : `Advance to Level ${currentLevel + 1}`
                }
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: canLevelUp ? '2px solid #fff' : '1px solid var(--border-color)',
                  backgroundColor: canLevelUp
                    ? 'var(--color-debuff, #e53935)'
                    : colorTheme || 'var(--accent)',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  animation: canLevelUp ? 'levelUpStrobe 1.25s infinite ease-in-out' : 'none',
                }}
              >
                {canLevelUp ? `★ Level Up (Lv ${currentLevel + 1})!` : 'Level Up'}
              </button>
            )}

            {onAddAdvancementLog && (
              <button
                type='button'
                className='interactive-item'
                onClick={() => setIsLogOpen((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${colorTheme}`,
                  backgroundColor: colorTheme,
                  fontWeight: 'bold',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                <FiPlus size={14} />
                <span>Log Roll / Note</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Optional Inline Form to Log HP Rolls, 2d6 Talents, or Narrative Milestones */}
      {isLogOpen && (
        <form
          onSubmit={handleSaveLog}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface)',
            border: `1px solid ${colorTheme}`,
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type='number'
              min={0}
              max={maxLevel}
              placeholder='Level # (optional)'
              value={logLevel}
              onChange={(e) => setLogLevel(e.target.value)}
              style={{
                width: '140px',
                padding: '6px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
              }}
            />
            <input
              type='text'
              placeholder='Milestone Title (if not tied to a level)'
              value={logTitle}
              onChange={(e) => setLogTitle(e.target.value)}
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '6px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type='text'
              required
              placeholder='e.g. Rolled 6 on HP die (+6 Max HP) or 2d6 Talent: +2 STR'
              value={logDetail}
              onChange={(e) => setLogDetail(e.target.value)}
              style={{
                flex: 1,
                padding: '6px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type='submit'
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: colorTheme,
                color: '#fff',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Level-by-Level Progression Timeline */}
      {sections.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', padding: 'var(--spacing-sm)' }}>
          No advancement data recorded.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {sections.map((section, index) => (
            <LevelMilestoneCard
              key={section.id ?? index}
              milestone={section.milestone}
              subtitle={section.subtitle}
              date={section.date}
              items={section.items || []}
              colorTheme={colorTheme}
              showTimelineLine={index < sections.length - 1}
              onResolveAdvancement={onResolveAdvancement}
            />
          ))}
        </div>
      )}
    </div>
  );
};
