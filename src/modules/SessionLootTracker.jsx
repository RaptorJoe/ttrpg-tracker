import React, { useState, useMemo } from 'react';
import {
  FiUsers,
  FiDivideSquare,
  FiPackage,
  FiArchive,
  FiGift,
  FiCheck,
  FiTrash2,
  FiRotateCcw,
} from 'react-icons/fi';
import { WealthTracker } from './WealthTracker';
import { Inventory } from './Inventory';
import { SectionWrapper } from './SectionWrapper';
import {
  normalizeWealthMap,
  calculateTotalBaseValue,
  simplifyBaseToCoins,
  formatBaseToCoins,
} from '../utils/currencyUtils';

export const SessionLootTracker = ({
  data = {},
  characterData = {},
  systemConfig = {},
  currencies = [],
  colorTheme = 'var(--theme-color)',
  onSetLootCurrency,
  onAdjustLootCurrency,
  onBulkAdjustLoot,
  onSimplifyLoot,
  onAddSessionLootItem,
  onSessionLootQtyChange,
  onGiveSessionLootItem,
  onTakeSessionLootItem,
  onClaimLootWealthShare,
  onResetSessionLoot,
}) => {
  const [playerCount, setPlayerCount] = useState(4);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [claimedShares, setClaimedShares] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState('');

  const lootWealth = useMemo(() => data?.wealth || {}, [data]);
  const lootItems = useMemo(
    () => (Array.isArray(data?.inventory) ? data.inventory : []),
    [data?.inventory],
  );

  const allowVault = systemConfig?.inventory?.allowVault ?? true;
  const vaultLabel = systemConfig?.inventory?.vaultLabel || 'Vault';
  const safePlayers = Math.max(1, Math.floor(Number(playerCount) || 1));

  // Separate Inventory config for Session Loot (unencumbered staging list)
  const lootInventoryConfig = useMemo(
    () => ({
      ...systemConfig,
      inventory: {
        ...(systemConfig?.inventory || {}),
        trackEncumbrance: false,
        trackCoinEncumbrance: false,
        allowVault: false,
        allowEquip: false,
      },
    }),
    [systemConfig],
  );

  // Calculate exact N-way split of total session wealth
  const splitBreakdown = useMemo(() => {
    if (!currencies.length) return { totalBase: 0, shares: [] };
    const map = normalizeWealthMap(lootWealth, currencies);
    const totalBase = calculateTotalBaseValue(map, currencies);
    if (totalBase <= 0) return { totalBase: 0, shares: [] };

    const evenBase = Math.floor(totalBase / safePlayers);
    const remainderBase = totalBase % safePlayers;

    const shares = Array.from({ length: safePlayers }, (_, idx) => {
      const shareBase = evenBase + (idx < remainderBase ? 1 : 0);
      return {
        index: idx,
        label: `Share #${idx + 1}`,
        baseAmount: shareBase,
        coins: simplifyBaseToCoins(shareBase, currencies),
        formatted: formatBaseToCoins(shareBase, currencies),
      };
    }).filter((s) => s.baseAmount > 0);

    return { totalBase, shares };
  }, [lootWealth, currencies, safePlayers]);

  const showNotice = (msg) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(''), 2600);
  };

  const handleOpenSettleUp = () => {
    setClaimedShares({});
    setIsSettleOpen((prev) => !prev);
  };

  const handleClaimShare = (share, destination) => {
    if (!onClaimLootWealthShare) return;
    onClaimLootWealthShare(share.coins, destination);
    setClaimedShares((prev) => ({
      ...prev,
      [share.index]: destination,
    }));

    const destText =
      destination === 'pouch'
        ? 'added to your Pouch'
        : destination === 'vault'
          ? `stored in ${vaultLabel}`
          : 'given to party member';
    showNotice(`${share.label} (${share.formatted}) ${destText}.`);
  };

  const hasAnyLoot = splitBreakdown.totalBase > 0 || lootItems.length > 0;

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }

    onResetSessionLoot?.();
    setConfirmReset(false);
    setClaimedShares({});
    setIsSettleOpen(false);
    showNotice('Session loot coins and items cleared.');
  };

  const buffGreen = 'var(--color-buff, #1f8b23)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
      {/* === TAB HEADER: PARTY SIZE & SETTLE UP BAR === */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          border: `1.5px solid ${colorTheme}`,
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        {/* Number of Players Stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiUsers size={17} style={{ color: colorTheme }} />
            <span style={{ fontWeight: 'bold', fontSize: '0.92rem' }}>Players:</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <button
              type='button'
              onClick={() => {
                setPlayerCount((p) => Math.max(1, (Number(p) || 1) - 1));
                setClaimedShares({});
              }}
              aria-label='Decrease players'
              style={{
                width: '1.5rem',
                height: '1.5rem',
                padding: 'var(--spacing-sm)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: colorTheme || 'var(--bg-panel)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              −
            </button>
            <input
              type='text'
              min='1'
              max='20'
              inputMode='decimal'
              value={playerCount}
              onChange={(e) => {
                setPlayerCount(Math.max(1, parseInt(e.target.value, 10) || 1));
                setClaimedShares({});
              }}
              style={{
                width: '48px',
                padding: '2px',
                textAlign: 'center',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-app)',
                color: 'var(--text-primary)',
                fontWeight: 'bold',
                fontSize: '0.95rem',
              }}
            />
            <button
              type='button'
              onClick={() => {
                setPlayerCount((p) => Math.min(20, (Number(p) || 1) + 1));
                setClaimedShares({});
              }}
              aria-label='Increase players'
              style={{
                width: '1.5rem',
                height: '1.5rem',
                padding: 'var(--spacing-sm)',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: colorTheme || 'var(--bg-panel)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              +
            </button>
          </div>

          {splitBreakdown.totalBase > 0 && (
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Pool:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {formatBaseToCoins(splitBreakdown.totalBase, currencies)}
              </strong>{' '}
              (~{formatBaseToCoins(Math.floor(splitBreakdown.totalBase / safePlayers), currencies)}{' '}
              each)
            </span>
          )}
        </div>

        {/* Settle Up & Reset Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {onResetSessionLoot && (
            <button
              type='button'
              className='interactive-item'
              disabled={!hasAnyLoot && !confirmReset}
              onClick={handleResetClick}
              title='Zero out all session loot coins and items'
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${
                  confirmReset ? 'var(--color-debuff, #e53935)' : 'var(--border-color)'
                }`,
                backgroundColor: confirmReset ? 'var(--color-debuff, #e53935)' : 'var(--bg-panel)',
                color: confirmReset ? '#fff' : 'var(--text-secondary)',
                fontWeight: 'bold',
                fontSize: '0.88rem',
                cursor: !hasAnyLoot && !confirmReset ? 'not-allowed' : 'pointer',
                opacity: !hasAnyLoot && !confirmReset ? 0.5 : 1,
                transition: 'all 0.15s ease',
              }}
            >
              <FiRotateCcw size={15} />
              <span>{confirmReset ? 'Confirm Reset?' : 'Reset'}</span>
            </button>
          )}

          <button
            type='button'
            className='interactive-item'
            onClick={handleOpenSettleUp}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <FiDivideSquare size={16} />
            <span>{isSettleOpen ? 'Hide Settle Up' : `Settle Up (${safePlayers} Ways)`}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {feedbackToast && (
        <div
          role='status'
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(31, 139, 35, 0.16)',
            border: `1px solid ${buffGreen}`,
            color: buffGreen,
            fontWeight: 'bold',
            fontSize: '0.85rem',
          }}
        >
          {feedbackToast}
        </div>
      )}

      {/* === EXPANDED SETTLE UP DISTRIBUTION PANEL === */}
      {isSettleOpen && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md)',
            border: `1.5px solid ${colorTheme}`,
            backgroundColor: 'var(--bg-panel)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--text-primary)' }}>
            Settle Up — {safePlayers}-Way Party Split
          </div>

          {/* 1. Coin Shares */}
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              Coin Shares (Split as evenly as possible)
            </div>

            {splitBreakdown.shares.length === 0 ? (
              <div
                style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}
              >
                No coins in the session loot pool to split.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                  gap: '8px',
                }}
              >
                {splitBreakdown.shares.map((share) => {
                  const claimedDest = claimedShares[share.index];

                  return (
                    <div
                      key={share.index}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${claimedDest ? buffGreen : 'var(--border-color)'}`,
                        backgroundColor: 'var(--bg-surface)',
                        opacity: claimedDest ? 0.65 : 1,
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
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {share.label}
                        </span>
                        <strong style={{ fontSize: '0.95rem', color: colorTheme }}>
                          {share.formatted}
                        </strong>
                      </div>

                      {claimedDest ? (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.78rem',
                            fontWeight: 'bold',
                            color: buffGreen,
                          }}
                        >
                          <FiCheck size={14} />
                          <span>
                            {claimedDest === 'pouch'
                              ? 'Taken to Pouch'
                              : claimedDest === 'vault'
                                ? `Taken to ${vaultLabel}`
                                : 'Given to Party'}
                          </span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          <button
                            type='button'
                            onClick={() => handleClaimShare(share, 'pouch')}
                            style={{
                              flex: 1,
                              padding: '5px 8px',
                              borderRadius: '4px',
                              border: 'none',
                              backgroundColor: colorTheme,
                              color: '#fff',
                              fontWeight: 'bold',
                              fontSize: '0.76rem',
                              cursor: 'pointer',
                            }}
                          >
                            Take (Pouch)
                          </button>

                          {allowVault && (
                            <button
                              type='button'
                              onClick={() => handleClaimShare(share, 'vault')}
                              style={{
                                flex: 1,
                                padding: '5px 8px',
                                borderRadius: '4px',
                                border: `1px solid ${colorTheme}`,
                                backgroundColor: 'var(--bg-panel)',
                                color: 'var(--text-primary)',
                                fontWeight: 'bold',
                                fontSize: '0.76rem',
                                cursor: 'pointer',
                              }}
                            >
                              Take ({vaultLabel})
                            </button>
                          )}

                          <button
                            type='button'
                            onClick={() => handleClaimShare(share, 'give')}
                            title='Mark this share as given to another player'
                            style={{
                              padding: '5px 8px',
                              borderRadius: '4px',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'var(--bg-panel)',
                              color: 'var(--text-secondary)',
                              fontWeight: 'bold',
                              fontSize: '0.76rem',
                              cursor: 'pointer',
                            }}
                          >
                            Give
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Loot Items Give / Take Distribution */}
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)',
                marginBottom: '6px',
              }}
            >
              Distribute Loot Items ({lootItems.length})
            </div>

            {lootItems.length === 0 ? (
              <div
                style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}
              >
                No items in the session loot list.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {lootItems.map((item, idx) => {
                  const itemId = item.id ?? item.name ?? idx;
                  const qty = Math.max(1, Number(item.quantity) || 1);

                  return (
                    <div
                      key={itemId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {qty > 1 ? `${qty}x ` : ''}
                          {item.name}
                        </strong>
                        {item.value && (
                          <span
                            style={{
                              marginLeft: '8px',
                              fontSize: '0.78rem',
                              color: colorTheme,
                              fontWeight: 'bold',
                            }}
                          >
                            ({item.value})
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {/* Give (removes from loot list) */}
                        <button
                          type='button'
                          onClick={() => {
                            onGiveSessionLootItem?.(itemId, 1);
                            showNotice(`Gave 1x ${item.name} to party member.`);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '5px 9px',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-panel)',
                            color: 'var(--text-primary)',
                            fontWeight: 'bold',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                        >
                          <FiGift size={13} />
                          <span>Give {qty > 1 ? '1' : ''}</span>
                        </button>

                        {qty > 1 && (
                          <button
                            type='button'
                            onClick={() => {
                              onGiveSessionLootItem?.(itemId, null);
                              showNotice(`Gave all ${qty}x ${item.name} to party member.`);
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '5px 9px',
                              borderRadius: '4px',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'var(--bg-panel)',
                              color: 'var(--text-secondary)',
                              fontWeight: 'bold',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                            }}
                          >
                            <FiTrash2 size={12} />
                            <span>Give All</span>
                          </button>
                        )}

                        {/* Take to Backpack */}
                        <button
                          type='button'
                          onClick={() => {
                            onTakeSessionLootItem?.(itemId, 'inventory', qty > 1 ? 1 : null);
                            showNotice(`Added ${qty > 1 ? '1x ' : ''}${item.name} to Backpack.`);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '5px 9px',
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: colorTheme,
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                        >
                          <FiPackage size={13} />
                          <span>Take → Backpack</span>
                        </button>

                        {/* Take to Vault */}
                        {allowVault && (
                          <button
                            type='button'
                            onClick={() => {
                              onTakeSessionLootItem?.(itemId, 'bank', qty > 1 ? 1 : null);
                              showNotice(
                                `Stored ${qty > 1 ? '1x ' : ''}${item.name} in ${vaultLabel}.`,
                              );
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '5px 9px',
                              borderRadius: '4px',
                              border: `1px solid ${colorTheme}`,
                              backgroundColor: 'var(--bg-panel)',
                              color: 'var(--text-primary)',
                              fontWeight: 'bold',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                            }}
                          >
                            <FiArchive size={13} />
                            <span>Take → {vaultLabel}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* === SEPARATE SESSION COIN POOL === */}
      <SectionWrapper title='Session Coin Pool' defaultExpanded={true} colorTheme={colorTheme}>
        <WealthTracker
          data={lootWealth}
          currencies={currencies}
          onSetCurrency={onSetLootCurrency}
          onAdjustCurrency={onAdjustLootCurrency}
          onBulkAdjust={onBulkAdjustLoot}
          onSimplify={onSimplifyLoot}
        />
      </SectionWrapper>

      {/* === SEPARATE SESSION LOOT ITEMS === */}
      <SectionWrapper
        title={`Unclaimed Treasure & Items (${lootItems.length})`}
        defaultExpanded={true}
        colorTheme={colorTheme}
      >
        <Inventory
          data={lootItems}
          characterData={characterData}
          systemConfig={lootInventoryConfig}
          currencies={currencies}
          colorTheme={colorTheme}
          onQuantityChange={onSessionLootQtyChange}
          onLootItem={onAddSessionLootItem}
        />
      </SectionWrapper>
    </div>
  );
};
