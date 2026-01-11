import React, { useRef } from 'react';
import styled from 'styled-components';
import { Button } from '../forms/Button';
import { useOnClickOutside } from '../../hooks/useOnClickOutside'; // <-- Import our new hook

const HeaderContainer = styled.header`
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 0 ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  position: fixed; /* Changed to fixed */
  top: 0;
  left: 0;
  width: 100%;
  height: var(--header-height);
  z-index: 110; /* Higher than the sidebar */
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const AppTitle = styled.h1`
  font-size: 1.5rem;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
`;

const HamburgerButton = styled.button`
  z-index: 120;
  background: none;
  border: none;
  cursor: pointer;
  /* Simple CSS hamburger icon */
  & > div {
    width: 25px;
    height: 3px;
    background-color: ${({ theme }) => theme.colors.text};
    margin: 4px 0;
  }
  /* Animate the hamburger into an 'X' */
  & > div {
    transition: all 0.3s ease;
    transform-origin: center;
  }
  &.open > div:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }
  &.open > div:nth-child(2) {
    opacity: 0;
  }
  &.open > div:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }
`;

const FlyoutMenu = styled.div`
  position: absolute;
  top: calc(100% + 8px); /* Position below the header + 8px gap */
  right: 0;
  width: 300px;
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 200;
  padding: ${({ theme }) => theme.spacing.sm};
`;

const MenuItem = styled.div`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.surface};
  }

  strong {
    font-size: 1em;
  }
  p {
    font-size: 0.85em;
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-top: 4px;
  }
`;

export const HeaderBar = ({
  isOpen,
  onToggle,
  isRestMenuOpen,
  onToggleRestMenu,
  onRest,
  systemConfig,
}) => {
  const menuRef = useRef();
  useOnClickOutside(menuRef, () => {
    if (isRestMenuOpen) {
      onToggleRestMenu();
    }
  });
  return (
    <HeaderContainer>
      <HamburgerButton onClick={onToggle} className={isOpen ? 'open' : ''}>
        <div></div>
        <div></div>
        <div></div>
      </HamburgerButton>
      <AppTitle>TTRPG Tracker</AppTitle>
      <div ref={menuRef} style={{ position: 'relative' }}>
        <Button onClick={onToggleRestMenu}>Rest</Button>
        {isRestMenuOpen && (
          <FlyoutMenu>
            {systemConfig.rest.map((restOption) => (
              <MenuItem key={restOption.id} onClick={() => onRest(restOption.id)}>
                <strong>{restOption.label}</strong>
                <p>{restOption.desc}</p>
              </MenuItem>
            ))}
          </FlyoutMenu>
        )}
      </div>
    </HeaderContainer>
  );
};
