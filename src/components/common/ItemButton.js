import styled from 'styled-components';

// --- NEW: A flex row for the top part of the button ---
export const ItemButtonHeader = styled.div`
  display: flex;
  justify-content: space-between; /* Puts name and tags on opposite ends */
  align-items: flex-start;
  width: 100%;
  gap: 8px;
`;

// --- NEW: Your provided CategoryTags component ---
export const CategoryTags = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  flex-wrap: wrap; /* Added in case of many tags */
  justify-content: flex-end; /* Aligns tags to the right */
`;

// --- NEW: Your provided CategoryTag component ---
export const CategoryTag = styled.span`
  font-size: 0.7em;
  font-weight: bold;
  text-transform: uppercase;
  padding: 3px 6px;
  border-radius: 4px;
  color: ${({ theme }) => theme.colors.textSecondary};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

// --- MODIFIED: The main ItemButton ---
export const ItemButton = styled.button`
  display: flex; /* MODIFIED */
  flex-direction: column; /* MODIFIED */
  gap: 4px; /* Added for spacing between header, reqs, and desc */
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme, $isSelected }) => 
    $isSelected ? theme.colors.background : theme.colors.surface};
  opacity: ${({ $isSatisfied = true }) => ($isSatisfied ? '1' : '0.6')};
  border: 1px solid ${({ theme, $isSelected }) => 
    $isSelected ? theme.colors.primary : theme.colors.border};
  border-left: 5px solid ${({ theme, $isSatisfied = true, $isSelected }) =>
    $isSelected ? theme.colors.primary : 
    ($isSatisfied ? theme.colors.primary : theme.colors.border)};
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  color: ${({ theme }) => theme.colors.text};
  transition: opacity 0.2s, border-left-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background};
    border-color: ${({ theme }) => theme.colors.primary};
    border-left-color: ${({ theme }) => theme.colors.primary};
  }

  strong {
    font-size: 1.1em;
    color: ${({ theme, $isSatisfied = true }) =>
      $isSatisfied ? theme.colors.primary : theme.colors.textSecondary};
  }

  p {
    font-size: 0.9em;
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-top: 4px;
    /* ... (clamp styles unchanged) ... */
  }

  /* --- MODIFIED: Gave req string a class for clarity --- */
  span.req-string {
    font-size: 0.85em;
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    display: block;
  }

  /* --- (disabled styles are unchanged) --- */
  &:disabled {
    cursor: not-allowed;
    border-color: ${({ theme }) => theme.colors.border};
    border-left-color: ${({ theme }) => theme.colors.border};
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.surface};
    }
  }
`;