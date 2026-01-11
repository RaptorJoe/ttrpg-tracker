import React, { useState, Children } from 'react';
import styled from 'styled-components';

const TabContainer = styled.div``;

const TabList = styled.div`
  display: flex;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  margin-top: 2rem;
  overflow-x: auto;
  overflow-y: clip;
  white-space: nowrap;

  /* --- UPDATED SCROLLBAR STYLES --- */

  /* For Firefox */
  scrollbar-width: thin; /* Makes scrollbar thinner */
  scrollbar-color: ${({ theme }) => theme.colors.border} transparent; /* thumb and track */

  /* For Webkit browsers (Chrome, Safari, Edge) */
  &::-webkit-scrollbar {
    height: 6px; /* Sets the height of the scrollbar */
  }
  &::-webkit-scrollbar-track {
    background: transparent; /* Makes the track invisible */
  }
  &::-webkit-scrollbar-thumb {
    background-color: ${({ theme }) => theme.colors.border};
    border-radius: 3px;
  }
`;

const TabButton = styled.button`
  padding: ${({ theme }) => theme.spacing.md};
  border: none;
  background: ${({ theme }) => theme.colors.surface};
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: bold;
  min-width: 100px;
  flex-grow: 1;
  flex-shrink: 0;
  color: ${({ theme, $isActive }) =>
    $isActive ? theme.colors.primary : theme.colors.textSecondary};
  border-bottom: 3px solid
    ${({ theme, $isActive }) => ($isActive ? theme.colors.primary : 'transparent')};
  margin-bottom: -1px; /* Overlaps the container border */
`;

const TabPanel = styled.div`
  padding-top: ${({ theme }) => theme.spacing.lg};
`;

export const Tabs = ({ children }) => {
  const validChildren = Children.toArray(children).filter(Boolean);
  const [activeTab, setActiveTab] = useState(children[0].props.label);

  return (
    <TabContainer>
      <TabList>
        {validChildren.map((child) => {
          const { label } = child.props;
          return (
            <TabButton
              key={label}
              $isActive={activeTab === label}
              onClick={() => setActiveTab(label)}
            >
              {label}
            </TabButton>
          );
        })}
      </TabList>
      <TabPanel>
        {validChildren.map((child) => {
          if (child.props.label !== activeTab) return undefined;
          return child.props.children;
        })}
      </TabPanel>
    </TabContainer>
  );
};

// This is a dummy component to hold the tab's content
export const Tab = ({ label, children }) => {
  return <div label={label}>{children}</div>;
};
