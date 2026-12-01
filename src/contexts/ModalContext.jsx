import React, { createContext, useState } from 'react';
import { LedgerModal } from '../components/common/LedgerModal';
import { DiceTray } from '../components/common/DiceTray';

export const ModalContext = createContext();

export const ModalProvider = ({ children, globalToggles = [] }) => {
  // --- LEDGER MODAL STATE ---
  const [ledgerState, setLedgerState] = useState({
    isOpen: false,
    title: '',
    totalValue: 0,
    ledger: [],
  });

  const openLedger = ({ title, totalValue, ledger }) => {
    setLedgerState({ isOpen: true, title, totalValue, ledger: ledger || [] });
  };

  const closeLedger = () => {
    setLedgerState((prev) => ({ ...prev, isOpen: false }));
  };

  // --- DICE TRAY STATE ---
  const [diceTrayState, setDiceTrayState] = useState({
    isOpen: false,
    rollContext: null,
  });

  const openDiceTray = (rollContext) => {
    setDiceTrayState({ isOpen: true, rollContext });
  };

  const closeDiceTray = () => {
    setDiceTrayState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleConfirmRoll = (rollData) => {
    // In Phase 3, this will tie into the actual Rules Engine or 3D dice roller
    console.log('Simulating Roll:', rollData);
  };

  return (
    <ModalContext.Provider value={{ openLedger, closeLedger, openDiceTray, closeDiceTray }}>
      {children}

      {/* Root-level Ledger Modal Overlay */}
      <LedgerModal
        isOpen={ledgerState.isOpen}
        title={ledgerState.title}
        totalValue={ledgerState.totalValue}
        ledger={ledgerState.ledger}
        onClose={closeLedger}
      />

      {/* Root-level Dice Tray Overlay */}
      <DiceTray
        isOpen={diceTrayState.isOpen}
        rollContext={diceTrayState.rollContext}
        globalToggles={globalToggles}
        onClose={closeDiceTray}
        onConfirmRoll={handleConfirmRoll}
      />
    </ModalContext.Provider>
  );
};
