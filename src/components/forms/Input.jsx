import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const InputWrapper = styled.div`
  position: relative;
  padding-top: ${({ theme }) => theme.spacing.md}; /* Space for the label to float into */
`;

const StyledLabel = styled.label`
  position: absolute;
  top: 50%;
  left: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  pointer-events: none;
  transform: translateY(-50%);
  transition: all 0.2s ease-in-out;
`;

const StyledInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: transparent;
  border: none;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;

  &:focus {
    outline: none;
    border-bottom-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus + ${StyledLabel}, &:not(:placeholder-shown) + ${StyledLabel} {
    top: 8px; /* Position for the floated label */
    transform: translateY(0);
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Input = ({ label, type, value, onChange, onBlur, min, max, ...props }) => {
  // Internal state to hold the "live" string value (e.g., "5" or "")
  const [internalValue, setInternalValue] = useState(value ?? '');

  // Sync internal state if the prop value changes from the outside
  useEffect(() => {
    setInternalValue(value ?? '');
  }, [value]);

  const handleChange = (e) => {
    setInternalValue(e.target.value);
    if (type !== 'number') {
      onChange(e);
    }
  };

  const handleBlur = (e) => {
    if (type === 'number') {
      let numValue;

      // Check for float or int
      if (props.step === '0.1' || props.step === 'any') {
        numValue = parseFloat(internalValue);
      } else {
        numValue = parseInt(internalValue, 10);
      }

      const minNum = min !== undefined ? parseFloat(min) : -Infinity;
      const maxNum = max !== undefined ? parseFloat(max) : Infinity;

      if (isNaN(numValue) || numValue < minNum) {
        numValue = minNum !== -Infinity ? minNum : 0;
      } else if (numValue > maxNum) {
        numValue = maxNum;
      }

      // Update the internal state to the "clean" value
      setInternalValue(numValue);

      // Create a synthetic event to pass back to the parent
      const syntheticEvent = {
        ...e,
        target: {
          ...e.target,
          value: numValue, // Pass the parsed number
        },
      };
      onChange(syntheticEvent); // Call the parent's onChange
    }

    // Call the parent's onBlur if it exists
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <InputWrapper>
      <StyledInput
        {...props}
        // Use "text" for numeric inputs to allow empty string
        type={type === 'number' ? 'text' : type}
        value={internalValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder=' ' // Required for the CSS to work
      />
      <StyledLabel>{label}</StyledLabel>
    </InputWrapper>
  );
};
