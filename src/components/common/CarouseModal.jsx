import React, { useState, useMemo, useEffect } from 'react';
import { FiX, FiCheckCircle, FiAlertCircle, FiList, FiUsers } from 'react-icons/fi';
import { GiDiceEightFacesEight } from 'react-icons/gi';
import { getSystemEngine } from '../../engines';
import { rollDie } from '../../utils/diceRoller';
import {
  normalizeWealthMap,
  calculateTotalBaseValue,
  parseCostToBase,
  formatBaseToCoins,
} from '../../utils/currencyUtils';

const formatSigned = (n) => {
  const num = Number(n) || 0;
  return num >= 0 ? `+${num}` : `${num}`;
};

export const CarouseModal = ({
  isOpen,
  actionConfig = null,
  characterData = {},
  systemConfig = {},
  currencies = [],
  colorTheme = 'var(--theme-color)',
  onClose,
  onConfirmCarouse,
}) => {
  const tiers = useMemo(() => actionConfig?.tiers || [], [actionConfig]);
  const outcomes = useMemo(() => actionConfig?.outcomes || [], [actionConfig]);
  const dieSides = Number(actionConfig?.dieSides) || 8;

  const [partyMembers, setPartyMembers] = useState(4);
  const [selectedTierId, setSelectedTierId] = useState('');
  const [waiveCost, setWaiveCost] = useState(false);
  const [dieRoll, setDieRoll] = useState(null);
  const [showFullTable, setShowFullTable] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const wealthMap = useMemo(
    () => normalizeWealthMap(characterData?.wealth, currencies),
    [characterData?.wealth, currencies],
  );

  const totalBaseWealth = useMemo(
    () => calculateTotalBaseValue(wealthMap, currencies),
    [wealthMap, currencies],
  );

  const carouseBonus = useMemo(() => {
    const engine = getSystemEngine(systemConfig);
    if (engine.getCarouseBonus) {
      return Number(engine.getCarouseBonus(characterData, systemConfig)) || 0;
    }
    return (characterData?.abilities || []).reduce(
      (sum, ab) => (ab.isActive === false ? sum : sum + (Number(ab.carouseBonus) || 0)),
      0,
    );
  }, [characterData, systemConfig]);

  const safePartySize = Math.max(1, Math.floor(Number(partyMembers) || 1));

  const getTierShareBase = (tier) => {
    if (!tier || currencies.length === 0) return 0;
    const fullBase = parseCostToBase(`${tier.costGp} gp`, currencies);
    return Math.ceil(fullBase / safePartySize);
  };

  const canAffordTier = (tier) => {
    if (!tier || currencies.length === 0) return true;
    return totalBaseWealth >= getTierShareBase(tier);
  };

  // Auto-select the highest affordable tier when opening
  useEffect(() => {
    if (!isOpen || tiers.length === 0) return;
    const affordable = [...tiers].reverse().find((t) => canAffordTier(t));
    setSelectedTierId((affordable || tiers[0]).id);
    setWaiveCost(false);
    setDieRoll(null);
    setShowFullTable(false);
    setErrorMsg('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, tiers]);

  const selectedTier = tiers.find((t) => t.id === selectedTierId) || tiers[0] || null;
  const tierBonus = Number(selectedTier?.bonus) || 0;
  const totalRollBonus = tierBonus + carouseBonus;
  const selectedShareBase = waiveCost ? 0 : getTierShareBase(selectedTier);
  const isAffordable = waiveCost || canAffordTier(selectedTier);

  const totalRoll = dieRoll !== null && selectedTier ? Number(dieRoll) + totalRollBonus : null;

  const matchedOutcome =
    totalRoll !== null
      ? outcomes.find((row) => totalRoll >= row.min && totalRoll <= row.max) ||
        outcomes[outcomes.length - 1]
      : null;

  const handleRollDie = () => {
    setErrorMsg('');
    setDieRoll(rollDie(dieSides));
  };

  const handleManualDieInput = (rawVal) => {
    setErrorMsg('');
    if (rawVal === '') {
      setDieRoll(null);
      return;
    }
    const parsed = parseInt(rawVal, 10);
    if (!Number.isNaN(parsed)) {
      setDieRoll(Math.min(dieSides, Math.max(1, parsed)));
    }
  };

  const handleApply = () => {
    if (!selectedTier || !matchedOutcome || !onConfirmCarouse) return;
    if (!isAffordable) {
      setErrorMsg('Not enough coins in your pouch for your share of that tier.');
      return;
    }

    const ok = onConfirmCarouse({
      tier: selectedTier,
      partyMembers: safePartySize,
      dieRoll,
      totalRoll,
      outcome: matchedOutcome,
      waiveCost,
    });

    if (ok === false) {
      setErrorMsg('Insufficient funds to cover your share of this carousing tier.');
      return;
    }

    onClose();
  };

  const dangerRed = 'var(--color-debuff, #e53935)';
  const buffGreen = 'var(--color-buff, #1f8b23)';

  if (!isOpen || !actionConfig) return null;

  const rollBonusBreakdown =
    carouseBonus !== 0
      ? `${formatSigned(tierBonus)} ${formatSigned(carouseBonus)} (Bonus)`
      : formatSigned(tierBonus);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.68)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3200,
        padding: 'var(--spacing-md)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: `1.5px solid ${colorTheme}`,
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '580px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: 'var(--text-primary)',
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
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>{actionConfig.icon || '🍺'}</span>
              <span>{actionConfig.modalTitle || 'Carousing'}</span>
            </h3>
            {actionConfig.subtitle && (
              <p
                style={{
                  margin: '3px 0 0',
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {actionConfig.subtitle}
              </p>
            )}
          </div>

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

        {/* Body */}
        <div
          style={{
            padding: 'var(--spacing-md)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Active Carouse Bonus Pill */}
          {carouseBonus !== 0 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '7px 12px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(31, 139, 35, 0.14)',
                border: `1px solid ${buffGreen}`,
                color: buffGreen,
                fontSize: '0.82rem',
                fontWeight: 'bold',
              }}
            >
              <span>Carousing Bonus</span>
              <span>{formatSigned(carouseBonus)} to Event Roll</span>
            </div>
          )}

          {/* Party Split + Purse Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              fontSize: '0.85rem',
            }}
          >
            {/* Party Members Stepper */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiUsers size={15} style={{ color: colorTheme }} />
              <span style={{ fontWeight: 'bold' }}>Party Size:</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type='button'
                  onClick={() => setPartyMembers((p) => Math.max(1, (Number(p) || 1) - 1))}
                  aria-label='Decrease party size'
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-panel)',
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  −
                </button>
                <input
                  type='number'
                  min='1'
                  max='20'
                  value={partyMembers}
                  onChange={(e) => setPartyMembers(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  style={{
                    width: '44px',
                    padding: '3px 4px',
                    textAlign: 'center',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                  }}
                />
                <button
                  type='button'
                  onClick={() => setPartyMembers((p) => Math.min(20, (Number(p) || 1) + 1))}
                  aria-label='Increase party size'
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-panel)',
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Purse & Waive Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span>
                Purse:{' '}
                <strong style={{ color: colorTheme }}>
                  {formatBaseToCoins(totalBaseWealth, currencies)}
                </strong>
              </span>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <input
                  type='checkbox'
                  checked={waiveCost}
                  onChange={(e) => {
                    setWaiveCost(e.target.checked);
                    setErrorMsg('');
                  }}
                />
                <span>Already deducted</span>
              </label>
            </div>
          </div>

          {/* Step 1: Select Carousing Tier */}
          <div>
            <span
              style={{
                display: 'block',
                fontSize: '0.74rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              1. Select Event &amp; Spending Tier
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {tiers.map((tier) => {
                const isSelected = tier.id === selectedTier?.id;
                const shareBase = getTierShareBase(tier);
                const affordable = waiveCost || totalBaseWealth >= shareBase;
                const shareLabel = waiveCost ? '0 gp' : formatBaseToCoins(shareBase, currencies);
                const tBonus = Number(tier.bonus) || 0;
                const combinedTierBonus = tBonus + carouseBonus;

                return (
                  <button
                    key={tier.id}
                    type='button'
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setErrorMsg('');
                    }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
                      backgroundColor: isSelected ? `${colorTheme}1C` : 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      opacity: affordable ? 1 : 0.55,
                      cursor: 'pointer',
                      textAlign: 'left',
                      gap: '12px',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <strong style={{ fontSize: '0.92rem', color: colorTheme }}>
                          {tier.costGp.toLocaleString()} gp
                        </strong>
                        <span
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            color: affordable ? 'var(--text-secondary)' : dangerRed,
                          }}
                        >
                          {safePartySize > 1
                            ? `• Your share (÷${safePartySize}): ${shareLabel}`
                            : `• Solo cost: ${shareLabel}`}
                          {!affordable ? ' (Insufficient)' : ''}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          marginTop: '2px',
                          lineHeight: 1.35,
                        }}
                      >
                        {tier.label}
                      </div>
                    </div>

                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: '999px',
                        backgroundColor: isSelected ? colorTheme : 'var(--bg-app)',
                        color: isSelected ? '#fff' : colorTheme,
                        border: `1px solid ${colorTheme}`,
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        flexShrink: 0,
                      }}
                    >
                      {formatSigned(combinedTierBonus)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Roll 1d8 or Enter Physical Die Roll */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px',
              }}
            >
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-secondary)',
                }}
              >
                2. Roll 1d{dieSides} {rollBonusBreakdown}
              </span>

              <button
                type='button'
                onClick={() => setShowFullTable((s) => !s)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'transparent',
                  border: 'none',
                  color: colorTheme,
                  fontSize: '0.78rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <FiList size={13} />
                <span>{showFullTable ? 'Hide Table' : 'View Outcomes Table'}</span>
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type='button'
                onClick={handleRollDie}
                style={{
                  flex: '1 1 180px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: colorTheme,
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                <GiDiceEightFacesEight size={20} />
                <span>
                  {dieRoll !== null
                    ? `Reroll 1d${dieSides} ${rollBonusBreakdown} (Rolled: ${dieRoll})`
                    : `Roll 1d${dieSides} ${rollBonusBreakdown}`}
                </span>
              </button>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  fontSize: '0.82rem',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Or physical d{dieSides}:</span>
                <input
                  type='number'
                  min='1'
                  max={dieSides}
                  placeholder={`1-${dieSides}`}
                  value={dieRoll ?? ''}
                  onChange={(e) => handleManualDieInput(e.target.value)}
                  style={{
                    width: '54px',
                    padding: '4px 6px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Step 3: Resolved Outcome Card */}
          {matchedOutcome && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${matchedOutcome.wealthLossPercent ? dangerRed : colorTheme}`,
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
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 'bold',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                  }}
                >
                  Result: {totalRoll} (1d{dieSides}: {dieRoll} {formatSigned(tierBonus)}
                  {carouseBonus !== 0 ? ` ${formatSigned(carouseBonus)} Bonus` : ''})
                </span>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(31, 139, 35, 0.16)',
                      border: `1px solid ${buffGreen}`,
                      color: buffGreen,
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                    }}
                  >
                    {matchedOutcome.benefit}
                  </span>

                  {matchedOutcome.wealthLossPercent && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(229, 57, 53, 0.16)',
                        border: `1px solid ${dangerRed}`,
                        color: dangerRed,
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                      }}
                    >
                      -{matchedOutcome.wealthLossPercent}% Remaining Wealth
                    </span>
                  )}
                </div>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  lineHeight: 1.45,
                  color: 'var(--text-primary)',
                }}
              >
                {matchedOutcome.outcome}
              </p>
            </div>
          )}

          {/* Optional Expandable Full Outcomes Table */}
          {showFullTable && outcomes.length > 0 && (
            <div
              style={{
                maxHeight: '210px',
                overflowY: 'auto',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-app)',
                fontSize: '0.8rem',
              }}
            >
              {outcomes.map((row, idx) => {
                const isHighlighted =
                  totalRoll !== null && totalRoll >= row.min && totalRoll <= row.max;
                const rangeLabel = row.max >= 90 ? `${row.min}+` : String(row.min);

                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '10px',
                      padding: '7px 10px',
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: isHighlighted ? `${colorTheme}22` : 'transparent',
                      fontWeight: isHighlighted ? 'bold' : 'normal',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <strong style={{ color: colorTheme }}>{rangeLabel}.</strong>{' '}
                      <span>{row.outcome}</span>
                    </div>
                    <span
                      style={{
                        color: buffGreen,
                        fontWeight: 'bold',
                        textAlign: 'right',
                        flexShrink: 0,
                        maxWidth: '170px',
                      }}
                    >
                      {row.benefit}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${dangerRed}`,
                backgroundColor: 'rgba(229, 57, 53, 0.14)',
                color: dangerRed,
                fontSize: '0.82rem',
                fontWeight: 'bold',
              }}
            >
              <FiAlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Confirm & Apply Button */}
          <button
            type='button'
            disabled={!matchedOutcome || !isAffordable}
            onClick={handleApply}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '11px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              cursor: !matchedOutcome || !isAffordable ? 'not-allowed' : 'pointer',
              opacity: !matchedOutcome || !isAffordable ? 0.5 : 1,
            }}
          >
            <FiCheckCircle size={16} />
            <span>
              {matchedOutcome
                ? `Pay ${formatBaseToCoins(selectedShareBase, currencies)} & Apply (${matchedOutcome.benefit})`
                : `Roll 1d${dieSides} ${rollBonusBreakdown} to Resolve`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
