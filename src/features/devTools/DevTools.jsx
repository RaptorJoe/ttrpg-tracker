import React from 'react';
import styled from 'styled-components';
import { useSystem } from '../../contexts/SystemContext';

const DevButton = styled.button`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.danger};
  color: white;
  border: 1px solid ${({ theme }) => theme.colors.danger};
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  font-size: 1rem;
  margin-bottom: 3px;

  &:hover {
    opacity: 0.9;
  }
  &.clear {
    background-color: ${({ theme }) => theme.colors.danger};
    color: white;
    border: 1px solid ${({ theme }) => theme.colors.danger};
  }
`;

const Label = styled.h5`
  margin: 10px 0 5px 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  font-size: 0.8rem;
`;

export const DevTools = ({ onOpenConfigModal }) => {
  const { availableSystems, debugSwitchSystem, currentSystemName } = useSystem();
  const handleClearLocalStorage = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all character data? This action cannot be undone.'
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div>
      <h4>Dev Tools</h4>
      <DevButton onClick={onOpenConfigModal}>System Configurator</DevButton>
      <Label>Switch System (No Fallback)</Label>
      {availableSystems.map((path) => {
        const name = path.split('/').pop().replace('.js', '');
        const isActive = name === currentSystemName;

        return (
          <DevButton
            key={path}
            onClick={() => debugSwitchSystem(path)}
            style={{
              borderLeft: isActive ? '4px solid #3498DB' : undefined,
              fontWeight: isActive ? 'bold' : 'normal',
            }}
          >
            Load {name}.js
          </DevButton>
        );
      })}
      <DevButton onClick={handleClearLocalStorage}>Clear Local Storage</DevButton>
    </div>
  );
};
