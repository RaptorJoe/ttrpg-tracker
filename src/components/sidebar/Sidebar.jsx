import React, { useState, useContext } from 'react';
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiRefreshCw } from 'react-icons/fi';
import { ThemeContext } from '../../contexts/ThemeContext';

export const Sidebar = ({
  characterList = [],
  activeCharacterId,
  onCharacterSelect,
  onAddCharacter,
  onDeleteCharacter,
  onOpenReferences,
  onOpenAdvancedEditor,
  legacyCharacters = [],
  onOpenLegacyViewer,
  onSetUsername,
  user,
  saveStatus = 'idle',
  onSignIn,
  onSignOut,
  colorTheme = 'var(--accent)',
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showStatusDetail, setShowStatusDetail] = useState(false);
  const {
    isDarkMode,
    toggleTheme,
    isCompactMode,
    toggleCompact,
    showLootTracker,
    toggleLootTracker,
    showCompanions,
    toggleCompanions,
  } = useContext(ThemeContext);

  const getPersistenceInfo = () => {
    if (saveStatus === 'error') {
      return {
        icon: <FiAlertCircle size={16} />,
        color: 'var(--color-debuff, #e53935)',
        label: 'Sync error: changes could not be saved.',
      };
    }

    if (saveStatus === 'saving') {
      return {
        icon: <FiRefreshCw size={15} />,
        color: 'var(--text-secondary)',
        label: user ? 'Syncing changes to cloud...' : 'Saving to browser storage...',
      };
    }

    if (user) {
      return {
        icon: <FiCheckCircle size={16} />,
        color: 'var(--color-buff, #27ae60)',
        label: 'All changes synced to your cloud account.',
      };
    }

    return {
      icon: <FiAlertTriangle size={16} />,
      color: 'var(--color-warning, #f39c12)',
      label: 'Local mode: saved only in this browser. Sign in to sync across devices.',
    };
  };

  const persistenceInfo = getPersistenceInfo();

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      padding: '16px',
      boxSizing: 'border-box',
      overflow: 'hidden',
    },
    sectionTitle: {
      fontSize: '0.8rem',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      marginBottom: '8px',
      fontWeight: 'bold',
      flexShrink: 0,
    },
    charList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      paddingRight: '4px',
    },
    charBtnRow: {
      display: 'flex',
      gap: '4px',
      flexShrink: 0,
    },
    charBtn: (isActive) => ({
      backgroundColor: isActive ? `${colorTheme}30` : 'transparent',
      color: isActive ? colorTheme : 'var(--text-secondary)',
      border: 'none',
      borderLeft: isActive ? `4px solid ${colorTheme}` : '4px solid transparent',
      padding: '10px 12px',
      textAlign: 'left',
      fontSize: '1rem',
      cursor: 'pointer',
      borderRadius: '0 4px 4px 0',
      fontWeight: isActive ? 'bold' : 'normal',
      transition: 'all 0.2s',
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }),
    deleteBtn: {
      backgroundColor: 'transparent',
      color: 'var(--color-debuff)',
      border: 'none',
      cursor: 'pointer',
      padding: '10px',
      fontSize: '1.2rem',
      flexShrink: 0,
    },
    bottomMenu: {
      marginTop: 'auto',
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      borderTop: '1px solid var(--border-color)',
      paddingTop: '14px',
    },
    actionBtn: {
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-color)',
      padding: '10px',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      textAlign: 'center',
    },
    settingsPanel: {
      backgroundColor: 'var(--bg-app)',
      borderRadius: 'var(--radius-sm)',
      padding: '12px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      marginTop: '4px',
      border: '1px solid var(--border-color)',
      maxHeight: '52vh',
      overflowY: 'auto',
    },
    toggleRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '0.9rem',
      color: 'var(--text-secondary)',
    },
    switchBtn: (isActive) => ({
      backgroundColor: isActive ? colorTheme : 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      width: '40px',
      height: '20px',
      cursor: 'pointer',
      position: 'relative',
      transition: 'background-color 0.2s',
    }),
    switchHandle: (isActive) => ({
      position: 'absolute',
      top: '1px',
      left: isActive ? '21px' : '1px',
      width: '16px',
      height: '16px',
      borderRadius: '50%',
      backgroundColor: '#fff',
      transition: 'left 0.2s',
    }),
    authBlock: {
      paddingTop: '8px',
      marginTop: '4px',
      borderTop: '1px dashed var(--border-color)',
      textAlign: 'center',
    },
    authText: {
      color: 'var(--text-secondary)',
      fontSize: '0.8rem',
      marginBottom: '8px',
    },
    authBtn: {
      backgroundColor: 'transparent',
      color: colorTheme,
      border: `1px solid ${colorTheme}`,
      padding: '6px 12px',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.sectionTitle}>Characters</div>

      {/* Scrollable Character List Section */}
      <div style={styles.charList}>
        {characterList.map((char) => (
          <div key={char.id} style={styles.charBtnRow}>
            <button
              className='interactive-item'
              style={styles.charBtn(activeCharacterId === char.id)}
              onClick={() => onCharacterSelect && onCharacterSelect(char.id)}
            >
              {char.name}
            </button>
            <button
              className='interactive-item'
              style={styles.deleteBtn}
              onClick={() => onDeleteCharacter && onDeleteCharacter(char.id)}
              title='Delete Character'
            >
              ×
            </button>
          </div>
        ))}
        <button
          className='interactive-item'
          style={{
            ...styles.actionBtn,
            marginTop: '8px',
            backgroundColor: 'var(--bg-surface)',
            flexShrink: 0,
          }}
          onClick={onAddCharacter}
        >
          + New Character
        </button>
      </div>

      {/* Pinned Bottom System Rules & Settings Section */}
      <div style={styles.bottomMenu}>
        <button className='interactive-item' style={styles.actionBtn} onClick={onOpenReferences}>
          📖 System Rules
        </button>
        <button
          className='interactive-item'
          style={styles.actionBtn}
          onClick={() => setSettingsOpen(!settingsOpen)}
        >
          ⚙️ Settings {settingsOpen ? '▼' : '▲'}
        </button>

        {settingsOpen && (
          <div style={styles.settingsPanel}>
            {onOpenAdvancedEditor && (
              <button
                type='button'
                className='interactive-item'
                onClick={onOpenAdvancedEditor}
                style={{
                  ...styles.actionBtn,
                  padding: '8px 10px',
                  fontSize: '0.84rem',
                  fontWeight: 'bold',
                  borderColor: 'var(--color-warning, #f39c12)',
                  color: 'var(--text-primary)',
                }}
              >
                🛠️ Advanced Character Editor
              </button>
            )}

            {legacyCharacters.length > 0 && onOpenLegacyViewer && (
              <button
                type='button'
                className='interactive-item'
                onClick={onOpenLegacyViewer}
                style={{
                  ...styles.actionBtn,
                  padding: '8px 10px',
                  fontSize: '0.84rem',
                  fontWeight: 'bold',
                  borderColor: colorTheme,
                  color: 'var(--text-primary)',
                }}
              >
                📜 Manage Legacy Characters ({legacyCharacters.length})
              </button>
            )}

            <div style={styles.toggleRow}>
              <span>{isDarkMode ? '🌙 Dark Mode' : '☀️ Light Mode'}</span>
              <button
                className='interactive-item'
                style={styles.switchBtn(isDarkMode)}
                onClick={toggleTheme}
              >
                <div style={styles.switchHandle(isDarkMode)} />
              </button>
            </div>

            <div style={styles.toggleRow}>
              <span>🗜️ Compact UI</span>
              <button
                className='interactive-item'
                style={styles.switchBtn(isCompactMode)}
                onClick={toggleCompact}
              >
                <div style={styles.switchHandle(isCompactMode)} />
              </button>
            </div>

            <div style={styles.toggleRow}>
              <span>💰 Session Loot Tab</span>
              <button
                type='button'
                className='interactive-item'
                style={styles.switchBtn(showLootTracker)}
                onClick={toggleLootTracker}
                aria-label='Toggle Session Loot Tracker Tab'
              >
                <div style={styles.switchHandle(showLootTracker)} />
              </button>
            </div>

            <div style={styles.toggleRow}>
              <span>Companions & Mounts Tab</span>
              <button
                type='button'
                className='interactive-item'
                style={styles.switchBtn(showCompanions)}
                onClick={toggleCompanions}
                aria-label='Toggle Companions & Mounts Tab'
              >
                <div style={styles.switchHandle(showCompanions)} />
              </button>
            </div>

            <div style={styles.authBlock}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--spacing-xs)',
                }}
              >
                <div style={{ ...styles.authText, marginBottom: 0 }}>
                  {user ? (
                    <>
                      Signed in as: <strong>{user.displayName?.trim() || user.email}</strong>
                      {!user.displayName?.trim() && onSetUsername && (
                        <div style={{ marginTop: '4px' }}>
                          <button
                            type='button'
                            onClick={onSetUsername}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              color: colorTheme,
                              fontSize: '0.78rem',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                            }}
                          >
                            + Add a username
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>Guest Mode (Local Storage)</>
                  )}
                </div>

                <button
                  type='button'
                  onClick={() => setShowStatusDetail((prev) => !prev)}
                  title={persistenceInfo.label}
                  aria-label={persistenceInfo.label}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 'var(--spacing-xs)',
                    color: persistenceInfo.color,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {persistenceInfo.icon}
                </button>
              </div>

              {showStatusDetail && (
                <div
                  style={{
                    marginTop: 'var(--spacing-xs)',
                    padding: 'var(--spacing-xs) var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-app)',
                    border: `1px solid ${persistenceInfo.color}`,
                    color: 'var(--text-primary)',
                    fontSize: '0.78rem',
                    lineHeight: 1.4,
                  }}
                >
                  {persistenceInfo.label}
                </div>
              )}

              <div style={{ marginTop: 'var(--spacing-sm)' }}>
                {user ? (
                  <button className='interactive-item' style={styles.authBtn} onClick={onSignOut}>
                    Sign Out
                  </button>
                ) : (
                  <button className='interactive-item' style={styles.authBtn} onClick={onSignIn}>
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
