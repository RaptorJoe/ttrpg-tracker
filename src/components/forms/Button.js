import styled, { css } from 'styled-components';

export const Button = styled.button`
    padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
        opacity: 0.9;
    }

    /* For secondary buttons like in the configurator */
    &.secondary {
        background-color: ${({ theme }) => theme.colors.surface};
        color: ${({ theme }) => theme.colors.text};
        border: 1px solid ${({ theme }) => theme.colors.border};
    }
        ${({ $variant, theme }) => $variant === 'success' && css`
        background-color: ${theme.colors.success};
        color: white;
    `}

    ${({ $variant, theme }) => $variant === 'danger' && css`
        background-color: ${theme.colors.danger};
        color: white;
    `}
        &:disabled {
        background-color: ${({ theme }) => theme.colors.border};
        cursor: not-allowed;
    }
        &.add-btn {
    padding: 0;
    width: 24px;
    height: 24px;
    font-size: 1.25rem;
  }
`;