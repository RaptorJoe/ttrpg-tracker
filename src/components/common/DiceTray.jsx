import React, { useState, useEffect } from 'react';
import { rollFormula } from '../../utils/diceRoller';

export const DiceTray = ({
  isOpen,
  rollContext,
  globalToggles = [],
  colorTheme = 'var(--accent)',
  onClose,
  onConfirmRoll,
}) => {
  const [activeToggles, setActiveToggles] = useState({});
  const [bonusModifier, setBonusModifier] = useState(0);
  const [rollResult, setRollResult] = useState(null);

  useEffect(() => {
    setActiveToggles({});
    setBonusModifier(0);
    setRollResult(null);
  }, [rollContext]);

  if (!isOpen || !rollContext) return null;

  const handleToggle = (toggleName) => {
    setActiveToggles((prev) => {
      const nextState = !prev[toggleName];
      const updated = { ...prev, [toggleName]: nextState };

      // Advantage and Disadvantage are mutually exclusive
      if (nextState && toggleName.toLowerCase() === 'advantage') {
        Object.keys(updated).forEach((k) => {
          if (k.toLowerCase() === 'disadvantage') updated[k] = false;
        });
      } else if (nextState && toggleName.toLowerCase() === 'disadvantage') {
        Object.keys(updated).forEach((k) => {
          if (k.toLowerCase() === 'advantage') updated[k] = false;
        });
      }

      return updated;
    });
  };

  const baseFormula = String(
    rollContext.formula || rollContext.modifier || rollContext.score || '1d20',
  );
  const situationalSuffix =
    bonusModifier > 0 ? `+${bonusModifier}` : bonusModifier < 0 ? `${bonusModifier}` : '';
  const combinedFormula = `${baseFormula}${situationalSuffix}`;

  const handleRoll = () => {
    const applied = Object.keys(activeToggles).filter((k) => activeToggles[k]);
    const hasAdv = applied.some((t) => t.toLowerCase() === 'advantage');
    const hasDisadv = applied.some((t) => t.toLowerCase() === 'disadvantage');
    const rollMode = hasAdv ? 'advantage' : hasDisadv ? 'disadvantage' : 'normal';

    const outcome = rollFormula(combinedFormula, { rollMode });
    setRollResult(outcome);

    if (onConfirmRoll) {
      onConfirmRoll({
        ...rollContext,
        appliedToggles: applied,
        bonusModifier,
        outcome,
      });
    }
  };

  const resultAccent = rollResult?.isCritSuccess
    ? 'var(--color-buff, #4caf50)'
    : rollResult?.isCritFailure
      ? 'var(--color-debuff, #e53935)'
      : colorTheme;

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      zIndex: 3000,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
    },
    tray: {
      backgroundColor: 'var(--bg-panel)',
      borderTop: `3px solid ${colorTheme}`,
      borderTopLeftRadius: '16px',
      borderTopRightRadius: '16px',
      padding: '24px',
      maxWidth: '560px',
      width: '100%',
      margin: '0 auto',
      boxSizing: 'border-box',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.25)',
      animation: 'slideUp 0.22s ease-out',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px',
    },
    title: { margin: 0, fontSize: '1.35rem', color: 'var(--text-primary)' },
    formula: {
      fontSize: '1.15rem',
      fontWeight: 'bold',
      color: colorTheme,
      padding: '8px 14px',
      backgroundColor: `${colorTheme}15`,
      borderRadius: '8px',
      textAlign: 'center',
      marginBottom: '14px',
    },
    resultCard: {
      padding: '14px',
      borderRadius: '10px',
      border: `2px solid ${resultAccent}`,
      backgroundColor: 'var(--bg-surface)',
      marginBottom: '16px',
      textAlign: 'center',
    },
    togglesGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '18px',
    },
    toggleBtn: (isActive) => ({
      padding: '7px 12px',
      borderRadius: '20px',
      border: `2px solid ${isActive ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isActive ? colorTheme : 'transparent',
      color: isActive ? '#fff' : 'var(--text-secondary)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    }),
    stepBtn: {
      padding: '5px 10px',
      borderRadius: '6px',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      fontWeight: 'bold',
      cursor: 'pointer',
    },
    rollBtn: {
      width: '100%',
      padding: '14px',
      borderRadius: '8px',
      border: 'none',
      backgroundColor: colorTheme,
      color: '#fff',
      fontSize: '1.1rem',
      fontWeight: '900',
      textTransform: 'uppercase',
      cursor: 'pointer',
      letterSpacing: '1.5px',
    },
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <style>{`@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
      <div style={styles.tray} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={styles.title}>{rollContext.title}</h3>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close Dice Tray'
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.3rem',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
          >
            ✖
          </button>
        </div>

        <div style={styles.formula}>{combinedFormula}</div>

        {/* Rolled Outcome Breakdown */}
        {rollResult && (
          <div style={styles.resultCard}>
            <div
              style={{
                fontSize: '2.4rem',
                fontWeight: '900',
                lineHeight: 1.1,
                color: resultAccent,
              }}
            >
              {rollResult.total}
            </div>

            {rollResult.isCritSuccess && (
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: resultAccent }}>
                CRITICAL SUCCESS!
              </div>
            )}
            {rollResult.isCritFailure && (
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: resultAccent }}>
                CRITICAL FAILURE!
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '6px',
                marginTop: '8px',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
              }}
            >
              {rollResult.terms.map((term, idx) =>
                term.type === 'dice' ? (
                  <span
                    key={idx}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      backgroundColor: 'var(--bg-app)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    d{term.sides}: [{term.kept.join(', ')}]
                    {term.dropped.length > 0 && (
                      <span style={{ opacity: 0.45, textDecoration: 'line-through' }}>
                        {' '}
                        ({term.dropped.join(', ')})
                      </span>
                    )}
                  </span>
                ) : (
                  <span
                    key={idx}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      backgroundColor: 'var(--bg-app)',
                    }}
                  >
                    {term.subtotal >= 0 ? `+${term.subtotal}` : term.subtotal}
                  </span>
                ),
              )}
            </div>
          </div>
        )}

        {/* Global Toggles + Quick Situational +/- Modifier */}
        <div style={styles.togglesGrid}>
          {globalToggles.map((toggle) => (
            <button
              key={toggle}
              type='button'
              style={styles.toggleBtn(activeToggles[toggle])}
              onClick={() => handleToggle(toggle)}
            >
              {toggle}
            </button>
          ))}

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginLeft: 'auto',
            }}
          >
            <button
              type='button'
              style={styles.stepBtn}
              onClick={() => setBonusModifier((b) => b - 1)}
            >
              -1
            </button>
            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: 'bold',
                minWidth: '28px',
                textAlign: 'center',
                color: 'var(--text-primary)',
              }}
            >
              {bonusModifier >= 0 ? `+${bonusModifier}` : bonusModifier}
            </span>
            <button
              type='button'
              style={styles.stepBtn}
              onClick={() => setBonusModifier((b) => b + 1)}
            >
              +1
            </button>
          </div>
        </div>

        <button type='button' style={styles.rollBtn} onClick={handleRoll}>
          {rollResult ? 'Roll Again' : 'Roll Dice'}
        </button>
      </div>
    </div>
  );
};
