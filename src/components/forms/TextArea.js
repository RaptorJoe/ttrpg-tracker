import styled from 'styled-components';

export const TextArea = styled.textarea`
    width: 100%;
    min-height: 80px;
    padding: ${({ theme }) => theme.spacing.sm};
    background-color: transparent;
    border: 2px solid ${({ theme }) => theme.colors.border};
    border-radius: 4px; /* A subtle border can be nice for textareas */
    color: ${({ theme }) => theme.colors.text};
    font-family: inherit;
    font-size: 1rem;
    resize: vertical;
    transition: border-color 0.2s ease-in-out;

    &:focus {
        outline: none;
        border-color: ${({ theme }) => theme.colors.primary};
    }
`;