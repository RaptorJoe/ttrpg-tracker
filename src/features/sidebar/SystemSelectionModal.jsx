// src/features/sidebar/SystemSelectionModal.jsx

import React from 'react';
import styled from 'styled-components';
import { useSystem } from '../../contexts/SystemContext';
import { Modal } from '../../components/modal/Modal';

const SystemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const SystemButton = styled.button`
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.text};

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
  }
`;

export const SystemSelectionModal = ({ isOpen, onClose, onSelectSystem }) => {
  const { availableSystems } = useSystem();

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2>Choose a System</h2>
      <p>Select a TTRPG system for your new character.</p>
      <SystemList>
        {availableSystems
          .filter((path) => path.includes('vagabond'))
          .map((path) => {
            const name = path.split('/').pop().replace('.js', '');
            // This function handles different name formats and capitalizes them
            const formattedName = name
              .replace(/([A-Z])/g, ' $1') // Add space before capitals for camelCase
              .replace(/^./, (str) => str.toUpperCase()); // Capitalize the first letter

            return { path, name, formattedName };
          })
          .map(({ path, name, formattedName }) => (
            <React.Fragment key={name}>
              <SystemButton onClick={() => onSelectSystem(name, path, false)}>
                New Blank {formattedName} Character
              </SystemButton>

              {/* --- NEW: The Randomize button --- */}
              <SystemButton
                onClick={() => onSelectSystem(name, path, true)}
                className='secondary'
                style={{ width: '100%', textAlign: 'left' }}
              >
                New Random {formattedName} Character
              </SystemButton>
            </React.Fragment>
          ))}
      </SystemList>
    </Modal>
  );
};
