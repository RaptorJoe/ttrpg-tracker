import React, { useContext, useState } from 'react';
import styled from 'styled-components';
import { ThemeContext } from '../../contexts/ThemeContext';
import { Button } from '../../components/forms/Button';
import { useSystem } from '../../contexts/SystemContext';
import { DevTools } from '../devTools/DevTools';
import { RelicGeneratorModal } from '../../utils/RelicGeneratorModal';
import { useAuth } from '../../contexts/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import lightModeIcon from '../../assets/light-mode.png';
import darkModeIcon from '../../assets/dark-mode.png';
import trashIcon from '../../assets/trash.png';

const SidebarBackdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 99;
  opacity: ${({ $isOpen }) => ($isOpen ? '1' : '0')};
  visibility: ${({ $isOpen }) => ($isOpen ? 'visible' : 'hidden')};
  transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;
`;

const SidebarContainer = styled.aside`
  position: fixed;
  top: var(--header-height);
  left: 0;
  width: 250px;
  height: calc(100% - var(--header-height));
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.lg};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  z-index: 100;
  overflow-y: auto; /* Add a vertical scrollbar *only if* needed */

  /* This controls the flyout animation */
  transform: ${({ $isOpen }) => ($isOpen ? 'translateX(0)' : 'translateX(-100%)')};
  transition: transform 0.3s ease-in-out;
`;

const SidebarFooter = styled.div`
  margin-top: auto; /* Pushes this section to the bottom */
  padding-top: ${({ theme }) => theme.spacing.md};
`;

const Logo = styled.h1`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.primary};
  margin: 0;
`;

const NavItem = styled.div`
  font-size: 1rem;
  padding: ${({ theme }) => theme.spacing.sm} 0;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const ThemeToggleButton = styled.button`
  background: none;
  border: none;
  width: 100%; /* Make it full width */
  padding: ${({ theme }) => theme.spacing.sm} 0; /* Use theme padding */
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}; /* Add gap */
  border-radius: 4px; /* Add radius for better hover */

  img {
    width: 36px; /* Made icon smaller */
    height: 24px;
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
    transition: background-color 0.2s ease-in-out;
  }

  span {
    font-size: 1rem;
    color: ${({ theme }) => theme.colors.text};
    &:hover {
      color: ${({ theme }) => theme.colors.primary};
    }
  }
`;

const SavedCharacterList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const CharacterItem = styled.div`
  display: flex;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: 4px;
  cursor: pointer;

  background-color: 'transparent';
  color: ${({ theme, $isActive }) => ($isActive ? theme.colors.primary : theme.colors.text)};

  &:hover {
    background-color: ${({ theme }) => theme.colors.surface};
    opacity: 0.9; /* Added for hover on active */
  }

  span {
    font-size: 0.8em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: 50%; /* Make it a circle */
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surface};
  }

  img {
    width: 20px;
    height: 20px;
    /* This is the magic for dark mode */
    filter: ${({ $isDarkMode }) => ($isDarkMode ? 'invert(1)' : 'none')};
  }
`;

const NavItemText = styled.span`
  opacity: ${({ isCollapsed }) => (isCollapsed ? '0' : '1')};
  transition: opacity 0.2s ease-in-out;
`;
const ToggleSwitchRow = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between; /* Puts label and switch on opposite ends */

  cursor: pointer;
  padding: ${({ theme }) => theme.spacing.sm} 0;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  /* Hide the default checkbox */
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  span:last-child {
    margin-left: ${({ theme }) => theme.spacing.sm};
  }

  /* The slider track */
  .slider {
    position: relative;
    width: 36px;
    height: 24px;
    background-color: ${({ theme }) => theme.colors.border};
    border-radius: 9999px;
    transition: background-color 0.2s ease-in-out;
  }

  /* The slider knob */
  .slider:before {
    content: '';
    position: absolute;
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    border-radius: 50%;
    transition: transform 0.2s ease-in-out;
  }

  /* Checked state styles */
  input:checked + .slider {
    background-color: ${({ theme }) => theme.colors.primary};
  }

  input:checked + .slider:before {
    transform: translateX(12px);
  }
`;

const systemModules = import.meta.glob('../../systems/*.js');

export const Sidebar = ({
  onOpenAuthModal,
  onOpenReference,
  isOpen,
  onClose,
  onOpenConfigModal,
  onOpenSystemSelectionModal,
}) => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { currentUser } = useAuth();
  const [isRelicModalOpen, setIsRelicModalOpen] = useState(false);
  const {
    systemConfig,
    savedCharacters,
    activeCharacterId,
    loadCharacter,
    deleteCharacter,
    exportCharacter,
    exportAllCharacters,
    importCharacters,
    calculations,
    character,
    setCharacter,
  } = useSystem();
  const referenceData = systemConfig?.referenceData || {};

  const showSpells = calculations.isTabVisible('spells', character, systemConfig, calculations);
  const showCompanion = calculations.isTabVisible(
    'companion',
    character,
    systemConfig,
    calculations
  );
  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        importCharacters(e.target.result);
      } catch (error) {
        console.error('Failed to read file:', error);
        alert('Could not read file.');
      }
    };
    reader.readAsText(file);
    // Reset input so you can upload the same file again
    event.target.value = null;
  };
  const handleToggle = (e) => {
    const newSetting = e.target.checked;
    setCharacter((prev) => ({
      ...prev,
      settings: { ...prev.settings, showSpells: newSetting },
    }));
  };

  return (
    <>
      <SidebarBackdrop $isOpen={isOpen} onClick={onClose} />
      <SidebarContainer $isOpen={isOpen}>
        {currentUser ? (
          <div>
            <p style={{ fontSize: '0.9em', wordBreak: 'break-all' }}>
              Signed in as {currentUser.email}
            </p>
            <Button onClick={() => signOut(auth)}>Sign Out</Button>
          </div>
        ) : (
          <NavItem onClick={onOpenAuthModal}>Login / Sign Up</NavItem>
        )}
        <NavItem onClick={onOpenSystemSelectionModal}>+ New Character</NavItem>
        <hr />
        <h4>Saved Characters</h4>
        <SavedCharacterList>
          {savedCharacters.map((char) => (
            <CharacterItem
              style={{ display: 'flex' }}
              key={char.id}
              $isActive={char.id === activeCharacterId}
            >
              <div
                onClick={() => {
                  loadCharacter(char.id);
                  onClose();
                }}
                style={{ flexGrow: 1 }}
              >
                <div>{char.characterName}</div>
                <span>{char.systemName.replace(/([A-Z])/g, ' $1').trim()}</span>
              </div>
              <DeleteButton $isDarkMode={theme === 'dark'} onClick={() => deleteCharacter(char.id)}>
                <img src={trashIcon} alt='Delete Character' />
              </DeleteButton>
            </CharacterItem>
          ))}
        </SavedCharacterList>
        <hr />
        <div>
          <h4>Reference</h4>
          {Object.entries(referenceData)
            .filter(([key, value]) => value.isVisible)
            .map(([key, value]) => {
              return (
                <NavItem key={key} onClick={() => onOpenReference(key)}>
                  {value.label}
                </NavItem>
              );
            })}
        </div>
        <hr />
        <NavItem onClick={exportCharacter}>Export Current Character</NavItem>
        <NavItem onClick={exportAllCharacters}>Export All Characters</NavItem>
        <NavItem as='label' style={{ cursor: 'pointer' }}>
          Import Character(s)
          <input type='file' accept='.json' hidden onChange={handleImport} />
        </NavItem>

        <SidebarFooter>
          <NavItem onClick={() => setIsRelicModalOpen(true)}>Relic Trait Generator</NavItem>
          <ToggleSwitchRow>
            <span>Show Spells & Mana</span>
            <input type='checkbox' checked={showSpells} onChange={handleToggle} />
            <span className='slider'></span>
          </ToggleSwitchRow>
          <ToggleSwitchRow>
            <span>Show Companion</span>
            <input
              type='checkbox'
              checked={showCompanion}
              onChange={(e) =>
                setCharacter((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, showCompanion: e.target.checked },
                }))
              }
            />
            <span className='slider'></span>
          </ToggleSwitchRow>
          <ThemeToggleButton onClick={toggleTheme} $isDarkMode={theme === 'dark'}>
            <img
              src={theme === 'dark' ? darkModeIcon : lightModeIcon}
              alt={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            />
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </ThemeToggleButton>
          {import.meta.env.DEV && (
            <>
              <hr />
              <DevTools onClick={onOpenConfigModal} />
            </>
          )}
        </SidebarFooter>
      </SidebarContainer>
      <RelicGeneratorModal
        isOpen={isRelicModalOpen}
        onClose={() => setIsRelicModalOpen(false)}
        systemConfig={systemConfig}
        calculations={calculations}
      />
    </>
  );
};
