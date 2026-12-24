import React, { useState, useEffect, useMemo, useContext, useCallback } from 'react';
import { FiCheck, FiRefreshCw, FiAlertCircle } from 'react-icons/fi';
import './App.css';
import { useCharacterEngine } from './hooks/useCharacterEngine';
import { ModalProvider } from './contexts/ModalContext';
import { ThemeContext, ThemeProvider } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { Auth } from './components/auth/Auth';
import { useCharacterStorage } from './hooks/useCharacterStorage';
import { getSystemEngine } from './engines';
import { TabNavigator, Sidebar, ReferenceViewer, GlobalActionBar } from './modules';
import { HeaderLayoutRenderer } from './components/layout/HeaderLayoutRenderer';
import { WidgetRouter } from './components/layout/WidgetRouter';
import { useCharacterActions } from './hooks/useCharacterActions';
import { HeaderTimerWidget, TimerCustomizeModal } from './components/common/HeaderTimerWidget';
import { CarouseModal } from './components/common/CarouseModal';
import { DowntimeModal } from './components/common/DowntimeModal';
import { RestOutcomeModal } from './components/common/RestOutcomeModal';
import { AdvancedCharacterEditorModal } from './components/sidebar/AdvancedCharacterEditorModal';
import { LegacyCharacterViewerModal } from './components/sidebar/LegacyCharacterViewerModal';

// --- Systems DATA ---
import shadowdarkConfig from './systems/shadowdarkConfig.json';

const SYSTEM_REGISTRY = {
  [shadowdarkConfig.systemMetadata.id]: shadowdarkConfig,
};
const ACTIVE_TAB_STORAGE_KEY = 'ttrpg_active_tab_id';

function AppContent() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalView, setAuthModalView] = useState('login');
  const [showHeaderStatus, setShowHeaderStatus] = useState(false);
  const [activeTabId, setActiveTabId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_TAB_STORAGE_KEY) || 'combat';
    } catch {
      return 'combat';
    }
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [refDrawerOpen, setRefDrawerOpen] = useState(false);
  const [activeRefId, setActiveRefId] = useState(null);
  const [isCompactMode, setIsCompactMode] = useState(false);
  const [randomStartLevel, setRandomStartLevel] = useState(1);
  const { currentUser, logout } = useAuth();
  const [showNewCharModal, setShowNewCharModal] = useState(false);
  const [newCharName, setNewCharName] = useState('');
  const [selectedSystemId, setSelectedSystemId] = useState(shadowdarkConfig.systemMetadata.id);
  const [activeTimer, setActiveTimer] = useState(null);
  const [customTimerDurations, setCustomTimerDurations] = useState({});
  const [customizingTimerAction, setCustomizingTimerAction] = useState(null);
  const [activeCarouseAction, setActiveCarouseAction] = useState(null);
  const [downtimeModalConfig, setDowntimeModalConfig] = useState(null);
  const [restOutcomeSummary, setRestOutcomeSummary] = useState(null);
  const [showAdvancedEditor, setShowAdvancedEditor] = useState(false);
  const { showLootTracker, showCompanions } = useContext(ThemeContext) || {};
  const [showLegacyViewer, setShowLegacyViewer] = useState(false);

  const {
    characterList,
    activeCharacterId,
    characterData,
    setCharacterData,
    activeSystemConfig,
    saveStatus,
    isStorageReady,
    selectCharacter,
    createCharacter,
    deleteCharacter,
    legacyCharacters,
    deleteLegacyCharacter,
  } = useCharacterStorage(currentUser, SYSTEM_REGISTRY);
  const hasNoCharacters = isStorageReady && characterList.length === 0;

  useEffect(() => {
    if (saveStatus === 'saving' || saveStatus === 'error') {
      setShowHeaderStatus(true);
      return undefined;
    }

    if (saveStatus === 'saved') {
      setShowHeaderStatus(true);
      const timer = setTimeout(() => setShowHeaderStatus(false), 2500);
      return () => clearTimeout(timer);
    }

    setShowHeaderStatus(false);
    return undefined;
  }, [saveStatus]);

  useEffect(() => {
    if (!activeTabId) return;
    try {
      localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTabId);
    } catch {
      // Ignore storage quota / private browsing errors
    }
  }, [activeTabId]);

  const renderHeaderSaveStatus = () => {
    if (saveStatus === 'idle') return null;

    const isCloud = Boolean(currentUser);
    const config = {
      saving: {
        icon: <FiRefreshCw size={13} />,
        text: 'Saving...',
        color: 'var(--text-secondary)',
      },
      saved: {
        icon: <FiCheck size={13} />,
        text: isCloud ? 'Synced' : 'Saved',
        color: 'var(--text-secondary)',
      },
      error: {
        icon: <FiAlertCircle size={13} />,
        text: 'Sync Error',
        color: 'var(--color-debuff, #e53935)',
      },
    }[saveStatus];

    if (!config) return null;

    return (
      <span
        role='status'
        aria-live='polite'
        style={{
          marginLeft: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--spacing-xs)',
          fontSize: '0.78rem',
          color: config.color,
          opacity: showHeaderStatus ? 0.85 : 0,
          transition: 'opacity 0.5s ease',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {config.icon}
        <span>{config.text}</span>
      </span>
    );
  };

  const uiData = useCharacterEngine(activeSystemConfig, characterData);
  const visibleTabs = useMemo(() => {
    const baseTabs = uiData?.tabs || [];
    return baseTabs.filter((t) => {
      if (t.visibilityCondition === 'showLootTracker') return Boolean(showLootTracker);
      if (t.visibilityCondition === 'showCompanions') return Boolean(showCompanions);
      return true;
    });
  }, [uiData?.tabs, showLootTracker, showCompanions]);

  const activeTab = useMemo(
    () => visibleTabs.find((t) => t.id === activeTabId) || visibleTabs[0] || null,
    [visibleTabs, activeTabId],
  );
  const referenceDocs = uiData?.referenceDocs || [];
  const activeRefDoc =
    referenceDocs.find((doc) => doc.id === activeRefId) || referenceDocs[0] || null;
  const {
    onUpdateHeader,
    onResourceChange,
    onTempChange,
    onSaveProficiencyToggle,
    widgetCallbacks,
  } = useCharacterActions(setCharacterData, activeSystemConfig);

  const handleRollNewCharName = () => {
    const targetConfig = SYSTEM_REGISTRY[selectedSystemId];
    const engine = getSystemEngine(targetConfig);
    const rolledName = engine.generateRandomName
      ? engine.generateRandomName(targetConfig)
      : 'New Adventurer';
    setNewCharName(rolledName);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    await createCharacter(selectedSystemId, newCharName);
    setNewCharName('');
    setShowNewCharModal(false);
  };

  const handleCreateRandomCharacter = async () => {
    const targetConfig = SYSTEM_REGISTRY[selectedSystemId];
    const engine = getSystemEngine(targetConfig);
    const rolledData = engine.randomizeNewCharacter
      ? engine.randomizeNewCharacter(targetConfig, { level: randomStartLevel })
      : null;

    await createCharacter(selectedSystemId, newCharName, rolledData);
    setNewCharName('');
    setShowNewCharModal(false);
  };

  const handleConfirmCarouse = (payload) => {
    const engine = getSystemEngine(activeSystemConfig);
    if (!engine.resolveCarouse) return false;

    const updated = engine.resolveCarouse(characterData, {
      ...payload,
      systemConfig: activeSystemConfig,
    });

    if (!updated) return false;

    setCharacterData(updated);
    return true;
  };

  const handleConfirmDowntime = useCallback(
    (payload) => {
      const engine = getSystemEngine(activeSystemConfig);
      if (!engine?.resolveDowntime) return false;
      let applied = true;
      setCharacterData((prev) => {
        const next = engine.resolveDowntime(prev, {
          ...payload,
          systemConfig: uiData?.systemConfig || activeSystemConfig,
        });
        if (!next) {
          applied = false;
          return prev;
        }
        return next;
      });
      return applied;
    },
    [activeSystemConfig, setCharacterData, uiData?.systemConfig],
  );

  const boundQuickActions = useMemo(
    () =>
      (uiData?.quickActions || []).map((action) => {
        if (action.actionType === 'timer') {
          const effectiveDuration =
            customTimerDurations[action.id] ?? action.durationSeconds ?? 1800;
          const minsLabel = Math.round(effectiveDuration / 60);
          const dynamicLabel =
            customTimerDurations[action.id] !== undefined
              ? `${action.label.replace(/\s*\([^)]*\)/, '')} (${minsLabel} Min)`
              : action.label;

          return {
            ...action,
            label: dynamicLabel,
            durationSeconds: effectiveDuration,
            onClick: () => {
              setActiveTimer({
                ...action,
                label: dynamicLabel,
                durationSeconds: effectiveDuration,
                triggerKey: Date.now(),
              });
            },
            onContextMenu: () => {
              setCustomizingTimerAction({
                ...action,
                durationSeconds: effectiveDuration,
              });
            },
          };
        }
        if (action.actionType === 'carouse') {
          return {
            ...action,
            onClick: () => setActiveCarouseAction(action),
          };
        }
        if (action.actionType === 'downtime') {
          return {
            ...action,
            onClick: () => setDowntimeModalConfig(action),
          };
        }
        if (action.actionType === 'rest') {
          return {
            ...action,
            onClick: () => {
              const engine = getSystemEngine(activeSystemConfig);
              if (!engine.resolveRest) return;
              const result = engine.resolveRest(characterData, {
                actionConfig: action,
                systemConfig: activeSystemConfig,
              });
              if (result?.updatedData) {
                setCharacterData(result.updatedData);
                setRestOutcomeSummary(result.summary || null);
              }
            },
          };
        }
        return {
          ...action,
          onClick: () => {
            if (action.resolvedFormula || action.rollFormula) {
              window.dispatchEvent(
                new CustomEvent('ttrpg:quick-roll', {
                  detail: {
                    title: action.label,
                    formula: action.resolvedFormula || action.rollFormula,
                  },
                }),
              );
            }
          },
        };
      }),
    [
      uiData?.quickActions,
      customTimerDurations,
      activeSystemConfig,
      characterData,
      setCharacterData,
    ],
  );

  // --- LOADING AND OUTPUT ---
  if (!isStorageReady || (characterData && !uiData)) {
    return <div style={{ padding: '20px' }}>Loading TTRPG Engine...</div>;
  }

  const systemAccentColor =
    uiData?.metadata?.themeColor ||
    uiData?.metadata?.primaryColor ||
    activeSystemConfig?.systemMetadata?.themeColor ||
    'var(--accent)';

  return (
    <ModalProvider
      globalToggles={uiData?.metadata?.globalRollToggles || []}
      colorTheme={systemAccentColor}
    >
      <div className='app-layout' style={{ '--theme-color': systemAccentColor }}>
        {isSidebarOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              zIndex: 999,
            }}
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <div className={`sidebar-container ${isSidebarOpen ? 'open' : ''}`}>
          <Sidebar
            colorTheme={systemAccentColor}
            characterList={characterList}
            activeCharacterId={activeCharacterId}
            onOpenAdvancedEditor={() => {
              setShowAdvancedEditor(true);
              setIsSidebarOpen(false);
            }}
            legacyCharacters={legacyCharacters}
            onOpenLegacyViewer={() => {
              setShowLegacyViewer(true);
              setIsSidebarOpen(false);
            }}
            onCharacterSelect={(id) => {
              selectCharacter(id);
              setIsSidebarOpen(false);
            }}
            onAddCharacter={() => setShowNewCharModal(true)}
            onDeleteCharacter={(id) => {
              if (window.confirm('Delete this character permanently?')) deleteCharacter(id);
            }}
            user={currentUser}
            onSignIn={() => setShowAuthModal(true)}
            onSignOut={logout}
            onSetUsername={() => {
              setAuthModalView('set-username');
              setShowAuthModal(true);
              setIsSidebarOpen(false);
            }}
            onOpenReferences={() => {
              setRefDrawerOpen(true);
              setIsSidebarOpen(false);
            }}
            saveStatus={saveStatus}
          />
        </div>

        <div className={`main-container ${isCompactMode ? 'compact-mode' : ''}`}>
          <header className='app-header'>
            <button className='nav-toggle' onClick={() => setIsSidebarOpen(true)}>
              ☰
            </button>
            <h1 className='app-title'>TTRPG TRACKER</h1>
            {renderHeaderSaveStatus()}
            <HeaderTimerWidget
              timerState={activeTimer}
              colorTheme={systemAccentColor}
              onOpenCustomize={() => setCustomizingTimerAction(activeTimer)}
              onClearTimer={() => setActiveTimer(null)}
            />
          </header>
          {uiData && (
            <>
              <HeaderLayoutRenderer
                sections={uiData?.headerSections || {}}
                uiData={uiData}
                characterData={characterData}
                systemConfig={activeSystemConfig}
                colorTheme={systemAccentColor}
                onUpdateHeader={onUpdateHeader}
                onResourceChange={onResourceChange}
                onTempChange={onTempChange}
                onSaveProficiencyToggle={onSaveProficiencyToggle}
                widgetCallbacks={widgetCallbacks}
              />

              <TabNavigator
                tabs={visibleTabs}
                activeTabId={activeTab?.id || activeTabId}
                onTabChange={setActiveTabId}
                widgetData={uiData?.widgetData || {}}
                colorTheme={systemAccentColor}
              >
                <div className='tab-content-grid'>
                  {(activeTab?.widgets || []).map((widget) => (
                    <WidgetRouter
                      key={widget.id}
                      widget={widget}
                      uiData={uiData}
                      characterData={characterData}
                      systemConfig={activeSystemConfig}
                      colorTheme={systemAccentColor}
                      widgetCallbacks={widgetCallbacks}
                    />
                  ))}
                </div>
              </TabNavigator>
              <GlobalActionBar
                actions={boundQuickActions}
                isCompactMode={isCompactMode}
                colorTheme={systemAccentColor}
                onToggleCompact={setIsCompactMode}
              />
            </>
          )}
        </div>
        {/* Auth Modal */}
        {showAuthModal && (
          <div
            onClick={() => setShowAuthModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              zIndex: 3000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'var(--spacing-md)',
            }}
          >
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '400px' }}>
              <Auth
                initialView={authModalView}
                onSuccess={() => setShowAuthModal(false)}
                onCancel={() => setShowAuthModal(false)}
              />
            </div>
          </div>
        )}
        {/* Empty State Prompt Modal (No Characters Saved) */}
        {hasNoCharacters && !showNewCharModal && !showLegacyViewer && !showAuthModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.72)',
              zIndex: 2900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'var(--spacing-md)',
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: `1.5px solid ${systemAccentColor}`,
                borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-lg)',
                width: '100%',
                maxWidth: '420px',
                textAlign: 'center',
                color: 'var(--text-primary)',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
              }}
            >
              <h2 style={{ marginTop: 0, marginBottom: '8px' }}>No Characters Saved</h2>
              <p
                style={{
                  margin: '0 0 20px 0',
                  color: 'var(--text-secondary)',
                  fontSize: '0.92rem',
                  lineHeight: 1.45,
                }}
              >
                {currentUser
                  ? 'Your account does not have any characters yet. Create a character to get started!'
                  : 'You have no characters saved in this browser yet. Create a character to get started, or sign in to load your cloud saves.'}
              </p>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <button
                  type='button'
                  onClick={() => setShowNewCharModal(true)}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: systemAccentColor,
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  + Create a Character
                </button>

                {!currentUser && (
                  <button
                    type='button'
                    onClick={() => {
                      setAuthModalView('login');
                      setShowAuthModal(true);
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontWeight: 'bold',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                    }}
                  >
                    Sign In to Existing Account
                  </button>
                )}

                {legacyCharacters.length > 0 && (
                  <button
                    type='button'
                    onClick={() => setShowLegacyViewer(true)}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'transparent',
                      color: 'var(--text-secondary)',
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    📜 View / Export Legacy Saves ({legacyCharacters.length})
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {/* New Character (System Selection) Modal */}
        {showNewCharModal && (
          <div
            onClick={() => setShowNewCharModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              zIndex: 3000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'var(--spacing-md)',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: 'var(--bg-panel)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-lg)',
                width: '100%',
                maxWidth: '420px',
                color: 'var(--text-primary)',
              }}
            >
              <h2 style={{ marginTop: 0 }}>Create New Character</h2>
              <form
                onSubmit={handleCreateSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Character Name (Blank = Random)
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type='text'
                      placeholder='Leave blank to randomize...'
                      value={newCharName}
                      onChange={(e) => setNewCharName(e.target.value)}
                      style={{
                        flex: 1,
                        padding: 'var(--spacing-sm)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-app)',
                        color: 'var(--text-primary)',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type='button'
                      onClick={handleRollNewCharName}
                      title='Roll Random First & Last Name'
                      style={{
                        padding: '0 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        fontSize: '1.05rem',
                      }}
                    >
                      🎲
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Game System
                  </label>
                  <select
                    value={selectedSystemId}
                    onChange={(e) => setSelectedSystemId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: 'var(--spacing-sm)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-app)',
                      color: 'var(--text-primary)',
                      boxSizing: 'border-box',
                    }}
                  >
                    {Object.entries(SYSTEM_REGISTRY).map(([id, cfg]) => (
                      <option key={id} value={id}>
                        {cfg.systemMetadata?.name || id}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  {getSystemEngine(SYSTEM_REGISTRY[selectedSystemId])?.randomizeNewCharacter && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <select
                        value={randomStartLevel}
                        onChange={(e) => setRandomStartLevel(Number(e.target.value))}
                        style={{
                          padding: '8px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: 'var(--bg-app)',
                          color: 'var(--text-primary)',
                          fontSize: '0.85rem',
                        }}
                      >
                        {(
                          SYSTEM_REGISTRY[selectedSystemId]?.systemMetadata?.randomStartLevels || [
                            { value: 1, label: 'Lv 1' },
                          ]
                        ).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type='button'
                        onClick={handleCreateRandomCharacter}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--theme-color)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--theme-color)',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        🎲 Randomize Character
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
                    <button type='button' onClick={() => setShowNewCharModal(false)}>
                      Cancel
                    </button>
                    <button type='submit'>Create Blank</button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
        <ReferenceViewer
          isOpen={refDrawerOpen}
          title={activeRefDoc?.title || 'System Reference'}
          content={activeRefDoc?.content || 'No reference documents configured for this system.'}
          referenceList={referenceDocs}
          colorTheme={systemAccentColor}
          onSelectDoc={(docId) => setActiveRefId(docId)}
          onClose={() => {
            setRefDrawerOpen(false);
            setActiveRefId(null);
          }}
        />
        <TimerCustomizeModal
          isOpen={Boolean(customizingTimerAction)}
          initialDurationSeconds={customizingTimerAction?.durationSeconds ?? 1800}
          title={`Customize ${customizingTimerAction?.label?.replace(/\s*\([^)]*\)/, '') || 'Timer'}`}
          icon={customizingTimerAction?.icon || '🔥'}
          colorTheme={systemAccentColor}
          onClose={() => setCustomizingTimerAction(null)}
          onConfirm={(newSeconds, autoStart) => {
            if (!customizingTimerAction) return;
            const actionId = customizingTimerAction.id;
            setCustomTimerDurations((prev) => ({
              ...prev,
              [actionId]: newSeconds,
            }));

            if (autoStart || activeTimer?.id === actionId) {
              setActiveTimer({
                ...customizingTimerAction,
                durationSeconds: newSeconds,
                triggerKey: Date.now(),
              });
            }
          }}
        />
        <CarouseModal
          isOpen={Boolean(activeCarouseAction)}
          actionConfig={activeCarouseAction}
          systemConfig={activeSystemConfig}
          characterData={characterData}
          currencies={activeSystemConfig?.wealth?.currencies || []}
          colorTheme={systemAccentColor}
          onClose={() => setActiveCarouseAction(null)}
          onConfirmCarouse={handleConfirmCarouse}
        />
        <DowntimeModal
          isOpen={Boolean(downtimeModalConfig)}
          config={downtimeModalConfig || {}}
          characterData={characterData}
          uiData={uiData}
          systemConfig={activeSystemConfig}
          currencies={activeSystemConfig?.wealth?.currencies || []}
          colorTheme={systemAccentColor}
          onClose={() => setDowntimeModalConfig(null)}
          onConfirm={handleConfirmDowntime}
        />
        <RestOutcomeModal
          isOpen={Boolean(restOutcomeSummary)}
          summary={restOutcomeSummary}
          colorTheme={systemAccentColor}
          onClose={() => setRestOutcomeSummary(null)}
        />
        <AdvancedCharacterEditorModal
          isOpen={showAdvancedEditor}
          characterData={characterData}
          systemConfig={activeSystemConfig}
          colorTheme={systemAccentColor}
          onClose={() => setShowAdvancedEditor(false)}
          onSaveCharacter={(updatedCharacter) => setCharacterData(updatedCharacter)}
        />
        <LegacyCharacterViewerModal
          isOpen={showLegacyViewer}
          legacyCharacters={legacyCharacters}
          onDeleteLegacy={deleteLegacyCharacter}
          colorTheme={systemAccentColor}
          onClose={() => setShowLegacyViewer(false)}
        />
      </div>
    </ModalProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
