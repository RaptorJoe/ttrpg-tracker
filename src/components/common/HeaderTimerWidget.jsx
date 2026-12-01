import React, { useState, useEffect, useRef } from 'react';
import { FiPause, FiPlay, FiRotateCcw, FiX, FiAlertTriangle, FiClock } from 'react-icons/fi';

const TIMER_PRESETS_MINS = [5, 10, 15, 30, 45, 60];

const formatTime = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const stripDurationSuffix = (label = '') =>
  String(label)
    .replace(/\s*\([^)]*\)/, '')
    .trim();

const playTimerExpiredSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(36, ctx.currentTime + 0.9);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  } catch {
    // Ignore if browser autoplay policy blocks audio
  }
};

export const TimerCustomizeModal = ({
  isOpen,
  initialDurationSeconds = 1800,
  title = 'Customize Timer',
  icon = '⏱️',
  colorTheme = 'var(--theme-color)',
  onClose,
  onConfirm,
}) => {
  const [minutes, setMinutes] = useState(Math.floor(initialDurationSeconds / 60));
  const [seconds, setSeconds] = useState(initialDurationSeconds % 60);

  useEffect(() => {
    if (!isOpen) return;
    const safe = Math.max(1, Math.floor(initialDurationSeconds));
    setMinutes(Math.floor(safe / 60));
    setSeconds(safe % 60);
  }, [isOpen, initialDurationSeconds]);

  if (!isOpen) return null;

  const totalSeconds = Math.max(
    1,
    Math.max(0, Number(minutes) || 0) * 60 + Math.max(0, Number(seconds) || 0),
  );

  const handleSubmit = (e, autoStart = true) => {
    e.preventDefault();
    onConfirm(totalSeconds, autoStart);
    onClose();
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    fontSize: '1.25rem',
    fontWeight: 'bold',
    textAlign: 'center',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-primary)',
    boxSizing: 'border-box',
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
        zIndex: 3500,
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
          maxWidth: '380px',
          padding: 'var(--spacing-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          color: 'var(--text-primary)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '10px',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1.05rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>{icon}</span>
            <span>{title}</span>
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

        {/* Quick Duration Presets */}
        <div>
          <span
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--text-secondary)',
              marginBottom: '6px',
            }}
          >
            Quick Presets
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {TIMER_PRESETS_MINS.map((presetMin) => {
              const isSelected = minutes === presetMin && seconds === 0;
              return (
                <button
                  key={presetMin}
                  type='button'
                  onClick={() => {
                    setMinutes(presetMin);
                    setSeconds(0);
                  }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
                    backgroundColor: isSelected ? colorTheme : 'var(--bg-surface)',
                    color: isSelected ? '#fff' : 'var(--text-primary)',
                    fontWeight: 'bold',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {presetMin} min
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Minutes / Seconds Inputs */}
        <form
          onSubmit={(e) => handleSubmit(e, true)}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                }}
              >
                Minutes
              </label>
              <input
                type='number'
                min='0'
                max='999'
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, parseInt(e.target.value, 10) || 0))}
                style={inputStyle}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: '4px',
                }}
              >
                Seconds
              </label>
              <input
                type='number'
                min='0'
                max='59'
                value={seconds}
                onChange={(e) =>
                  setSeconds(Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0)))
                }
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type='button'
              onClick={(e) => handleSubmit(e, false)}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Set Default ({formatTime(totalSeconds)})
            </button>

            <button
              type='submit'
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: colorTheme,
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <FiClock size={15} />
              <span>Start ({formatTime(totalSeconds)})</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const HeaderTimerWidget = ({
  timerState,
  colorTheme = 'var(--theme-color)',
  onOpenCustomize,
  onClearTimer,
}) => {
  const durationSeconds = timerState?.durationSeconds ?? 1800;
  const warningSeconds = timerState?.warningSeconds ?? 300;
  const triggerKey = timerState?.triggerKey ?? 0;

  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(true);
  const [isExpiredModalOpen, setIsExpiredModalOpen] = useState(false);
  const hasPlayedExpireRef = useRef(false);
  const pillLongPressRef = useRef(null);

  useEffect(() => {
    if (!timerState) return;
    setSecondsLeft(durationSeconds);
    setIsRunning(true);
    setIsExpiredModalOpen(false);
    hasPlayedExpireRef.current = false;
  }, [timerState, durationSeconds, triggerKey]);

  useEffect(() => {
    if (!timerState || !isRunning || secondsLeft <= 0) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsExpiredModalOpen(true);
          if (!hasPlayedExpireRef.current) {
            hasPlayedExpireRef.current = true;
            playTimerExpiredSound();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerState, isRunning, secondsLeft]);

  if (!timerState) return null;

  const isExpired = secondsLeft === 0;
  const isWarning = !isExpired && secondsLeft <= warningSeconds;
  const dangerRed = 'var(--color-debuff, #e53935)';

  const timerIcon = timerState.icon || '⏱️';
  const activeLabel = timerState.timerLabel || stripDurationSuffix(timerState.label) || 'Timer';
  const warningLabel = timerState.warningLabel || 'Low Time!';
  const expiredBadge = timerState.expiredBadge || 'Expired!';
  const expiredTitle = timerState.expiredTitle || `${activeLabel} Expired!`;
  const expiredSubtitle =
    timerState.expiredSubtitle || `Your ${activeLabel.toLowerCase()} timer has reached 00:00.`;
  const restartLabel = timerState.restartLabel || `Restart ${activeLabel}`;
  const dismissLabel = timerState.dismissLabel || 'Dismiss';

  const handleRestart = () => {
    setSecondsLeft(durationSeconds);
    setIsRunning(true);
    setIsExpiredModalOpen(false);
    hasPlayedExpireRef.current = false;
  };

  const clearPillLongPress = () => {
    if (pillLongPressRef.current) {
      clearTimeout(pillLongPressRef.current);
      pillLongPressRef.current = null;
    }
  };

  const handlePillTouchStart = () => {
    if (!onOpenCustomize) return;
    clearPillLongPress();
    pillLongPressRef.current = setTimeout(() => {
      onOpenCustomize();
    }, 500);
  };

  return (
    <>
      <style>
        {`
          @keyframes headerTimerWarningPulse {
            0%, 100% {
              box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.75);
              transform: scale(1);
            }
            50% {
              box-shadow: 0 0 12px 3px rgba(229, 57, 53, 0.85);
              transform: scale(1.03);
            }
          }

          @keyframes timerAlertScreenTakeover {
            0% {
              opacity: 0;
              backdrop-filter: blur(0px);
            }
            20% {
              opacity: 1;
              background-color: rgba(229, 57, 53, 0.32);
            }
            40% {
              opacity: 0.78;
            }
            65% {
              opacity: 1;
              background-color: rgba(5, 5, 8, 0.96);
            }
            100% {
              opacity: 1;
              backdrop-filter: blur(6px);
            }
          }

          @keyframes timerAlertTitlePulse {
            0%, 100% { opacity: 1; text-shadow: 0 0 18px rgba(229, 57, 53, 0.9); }
            48% { opacity: 0.92; }
            50% { opacity: 0.55; text-shadow: 0 0 4px rgba(229, 57, 53, 0.4); }
            52% { opacity: 1; }
          }
        `}
      </style>

      {/* Top-Right Header Countdown Pill */}
      <div
        onContextMenu={(e) => {
          if (!onOpenCustomize) return;
          e.preventDefault();
          onOpenCustomize();
        }}
        onTouchStart={handlePillTouchStart}
        onTouchEnd={clearPillLongPress}
        onTouchMove={clearPillLongPress}
        title='Right-click or hold to customize timer duration'
        style={{
          marginLeft: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '5px 10px',
          color: isExpired || isWarning ? dangerRed : 'var(--text-primary)',
          animation: isWarning ? 'headerTimerWarningPulse 1.3s infinite ease-in-out' : 'none',
          flexShrink: 0,
          userSelect: 'none',
          WebkitTouchCallout: 'none',
        }}
      >
        <span
          style={{
            fontSize: '0.95rem',
            lineHeight: 1,
            filter: isExpired ? 'grayscale(1)' : 'none',
          }}
        >
          {timerIcon}
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
          <span
            style={{
              fontSize: '0.62rem',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: isExpired || isWarning ? dangerRed : 'var(--text-secondary)',
            }}
          >
            {isExpired ? expiredBadge : isWarning ? warningLabel : activeLabel}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.98rem',
              fontWeight: 900,
              letterSpacing: '0.04em',
            }}
          >
            {formatTime(secondsLeft)}
          </span>
        </div>

        {!isExpired && (
          <button
            type='button'
            onClick={() => setIsRunning((r) => !r)}
            title={isRunning ? 'Pause Timer' : 'Resume Timer'}
            aria-label={isRunning ? 'Pause Timer' : 'Resume Timer'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {isRunning ? <FiPause size={12} /> : <FiPlay size={12} />}
          </button>
        )}

        <button
          type='button'
          onClick={handleRestart}
          title={`Reset Timer (${formatTime(durationSeconds)})`}
          aria-label='Reset Timer'
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <FiRotateCcw size={12} />
        </button>

        {onClearTimer && (
          <button
            type='button'
            onClick={onClearTimer}
            title='Clear Timer'
            aria-label='Clear Timer'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <FiX size={14} />
          </button>
        )}
      </div>

      {/* Full-Screen Alert Overlay When Time Expires */}
      {isExpiredModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background:
              'radial-gradient(circle at center, rgba(28, 10, 10, 0.94) 0%, rgba(2, 2, 4, 0.99) 75%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            animation: 'timerAlertScreenTakeover 0.85s ease-out forwards',
          }}
        >
          <div
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '32px 24px',
              borderRadius: 'var(--radius-lg)',
              border: `2px solid ${dangerRed}`,
              backgroundColor: 'rgba(12, 12, 16, 0.92)',
              boxShadow: '0 0 60px rgba(229, 57, 53, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(229, 57, 53, 0.16)',
                border: `2px solid ${dangerRed}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: dangerRed,
              }}
            >
              <FiAlertTriangle size={34} />
            </div>

            <h2
              style={{
                margin: 0,
                fontSize: '1.65rem',
                fontWeight: 900,
                letterSpacing: '0.06em',
                color: '#fff',
                textTransform: 'uppercase',
                animation: 'timerAlertTitlePulse 2.2s infinite',
              }}
            >
              {expiredTitle}
            </h2>

            <p
              style={{
                margin: 0,
                fontSize: '0.95rem',
                lineHeight: 1.5,
                color: '#cfd8dc',
              }}
            >
              {expiredSubtitle}
            </p>

            <div
              style={{
                display: 'flex',
                gap: '12px',
                width: '100%',
                marginTop: '8px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type='button'
                onClick={handleRestart}
                style={{
                  flex: 1,
                  minWidth: '170px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: colorTheme,
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                {timerIcon} {restartLabel} ({formatTime(durationSeconds)})
              </button>

              <button
                type='button'
                onClick={() => setIsExpiredModalOpen(false)}
                style={{
                  flex: 1,
                  minWidth: '150px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${dangerRed}`,
                  backgroundColor: 'transparent',
                  color: dangerRed,
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                {dismissLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
