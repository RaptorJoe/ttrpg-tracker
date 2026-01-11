import styled from 'styled-components';

export const MainContent = styled.main`
  padding: ${({ theme }) => theme.spacing.xl};
  padding-top: calc(var(--header-height) + ${({ theme }) => theme.spacing.xl});
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.background};

  @media (max-width: 790px) {
    padding: ${({ theme }) => theme.spacing.xs};
    padding-top: calc(var(--header-height) + ${({ theme }) => theme.spacing.xs});
  }
`;