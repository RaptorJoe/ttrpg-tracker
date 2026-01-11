import React, { useState } from 'react';
import styled from 'styled-components';
import { AppLayout } from './components/layout/AppLayout';
import { useSystem } from './contexts/SystemContext';
import { Auth } from './features/auth/Auth';
//---menu-like features---
import { HeaderBar } from './components/layout/HeaderBar';
import { Sidebar } from './features/sidebar/Sidebar';
import { Modal } from './components/modal/Modal';
import { SystemConfigurator } from './features/systemConfig/SystemConfigurator';
import { ReferenceViewer } from './components/common/ReferenceViewer';
import { SystemSelectionModal } from './features/sidebar/SystemSelectionModal';
//---main features---
import { MainContent } from './components/layout/MainContent';
import { CharacterHeader } from './features/characterHeader/CharacterHeader';
import { AttributeGrid } from './features/attributes/AttributeGrid';
import { Resources } from './features/resources/Resources';
import { SecondaryStats } from './features/resources/SecondaryStats';
import { Saves } from './features/saves/Saves';
import { MainContentTabs } from './features/mainContentTabs/MainContentTabs';
import { ConditionTracker } from './features/conditions/ConditionTracker';

const SavesStatsGrid = styled.div`
  // display: grid;
  // grid-template-columns: repeat(3, 1fr); /* Desktop: 3 columns */
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-around;

  // @media (max-width: 1075px) {
  //   /* Tablet breakpoint */
  //   grid-template-columns: repeat(2, 1fr); /* 2 columns for tablet */
  // }

  // @media (max-width: 450px) {
  //   grid-template-columns: 1fr; /* Mobile override: stack them */
  // }
`;

function App() {
  const {
    systemConfig,
    setSystemConfig,
    calculations,
    character,
    setCharacter,
    savedCharacters,
    setSavedCharacters,
    activeCharacterId,
    setActiveCharacterId,
    currentSystemName,
    createNewCharacter,
  } = useSystem();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isConfigModalOpen, setConfigModalOpen] = useState(false);
  const [isRestMenuOpen, setRestMenuOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [referenceModal, setReferenceModal] = useState({ isOpen: false, data: null });
  const [isSystemSelectionModalOpen, setSystemSelectionModalOpen] = useState(false);

  const handleOpenReference = (dataKey) => {
    setReferenceModal({ isOpen: true, data: systemConfig.referenceData[dataKey] });
  };

  const handleRest = (restId) => {
    // Ask the system to perform the rest and get the updated character
    const updatedCharacter = calculations.performRest(restId, character, systemConfig);
    // Update the state
    setCharacter(updatedCharacter);
    setRestMenuOpen(false); // Close the menu
  };

  // Guard against the initial null state for character
  if (!character) {
    return <div>Loading...</div>;
  }
  return (
    <AppLayout>
      <HeaderBar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen((prev) => !prev)}
        isRestMenuOpen={isRestMenuOpen}
        onToggleRestMenu={() => setRestMenuOpen((prev) => !prev)}
        onRest={handleRest}
        systemConfig={systemConfig}
      />
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenConfigModal={() => {
          setIsSidebarOpen(false);
          setConfigModalOpen(true);
        }}
        onOpenSystemSelectionModal={() => {
          setIsSidebarOpen(false);
          setSystemSelectionModalOpen(true);
        }}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenReference={handleOpenReference}
        systemConfig={systemConfig}
        setSystemConfig={setSystemConfig}
        character={character}
        setCharacter={setCharacter}
        savedCharacters={savedCharacters}
        setSavedCharacters={setSavedCharacters}
        setActiveCharacterId={setActiveCharacterId}
        currentSystemName={currentSystemName}
      />
      <MainContent>
        <div style={{ padding: '16px' }}>
          <CharacterHeader
            systemConfig={systemConfig}
            characterData={character.header}
            setCharacter={setCharacter}
            activeCharacterId={activeCharacterId}
          />
          <AttributeGrid
            systemConfig={systemConfig}
            scores={character.attributes}
            setCharacter={setCharacter}
          />
          <Resources
            systemConfig={systemConfig}
            character={character}
            setCharacter={setCharacter}
          />
          <SavesStatsGrid>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                alignItems: 'center',
              }}
            >
              <h2>Saves</h2>
              <Saves
                systemConfig={systemConfig}
                character={character}
                setCharacter={setCharacter}
              />
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                alignItems: 'center',
              }}
            >
              <h2>Stats</h2>
              <SecondaryStats
                systemConfig={systemConfig}
                character={character}
                setCharacter={setCharacter}
              />
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                alignItems: 'center',
              }}
            >
              <ConditionTracker
                systemConfig={systemConfig}
                character={character}
                setCharacter={setCharacter}
              />
            </div>
          </SavesStatsGrid>
          <MainContentTabs
            systemConfig={systemConfig}
            character={character}
            setCharacter={setCharacter}
          />
          <hr style={{ marginTop: '24px', border: '1px solid #566573' }} />
        </div>
      </MainContent>

      <Modal isOpen={isConfigModalOpen} onClose={() => setConfigModalOpen(false)}>
        <SystemConfigurator
          config={systemConfig}
          onSave={setSystemConfig}
          onClose={() => setConfigModalOpen(false)}
        />
      </Modal>
      <Modal
        isOpen={referenceModal.isOpen}
        onClose={() => setReferenceModal({ isOpen: false, data: null })}
      >
        <ReferenceViewer data={referenceModal.data} />
      </Modal>
      <Modal isOpen={isAuthModalOpen} onClose={() => setAuthModalOpen(false)}>
        <Auth onSuccess={() => setAuthModalOpen(false)} />
      </Modal>
      <SystemSelectionModal
        isOpen={isSystemSelectionModalOpen}
        onClose={() => setSystemSelectionModalOpen(false)}
        onSelectSystem={(systemName, systemPath, randomize) => {
          createNewCharacter(systemName, systemPath, randomize);
          setSystemSelectionModalOpen(false);
        }}
      />
    </AppLayout>
  );
}

export default App;
