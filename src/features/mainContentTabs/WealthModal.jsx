import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Modal } from '../../components/modal/Modal';
import { Button } from '../../components/forms/Button';
import { Input } from '../../components/forms/Input';

const ModalWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const CurrencyGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};

  button {
    flex: 1;
  }
`;

export const WealthModal = ({ isOpen, onClose, onAdjust, currencies = [] }) => {
  // Create dynamic state, e.g., { gp: 0, sp: 0, cp: 0 }
  const initialInputs = currencies.reduce((acc, cur) => {
    acc[cur.id] = '';
    return acc;
  }, {});

  const [adjustments, setAdjustments] = useState(initialInputs);
  const sortedCurrencies = useMemo(
    () => [...currencies].sort((a, b) => b.exchange - a.exchange),
    [currencies]
  );
  const handleChange = (currencyId, value) => {
    setAdjustments((prev) => ({
      ...prev,
      [currencyId]: value,
    }));
  };

  const handleSubmit = (operation) => {
    onAdjust(adjustments, operation);
    setAdjustments(initialInputs); // Reset fields
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalWrapper>
        <h2>Adjust Wealth</h2>
        <CurrencyGrid>
          {sortedCurrencies.map((currency) => (
            <Input
              key={currency.id}
              label={currency.name}
              type='number'
              min='0'
              value={adjustments[currency.id]}
              onChange={(e) => handleChange(currency.id, e.target.value)}
            />
          ))}
        </CurrencyGrid>
        <ButtonGroup>
          <Button onClick={() => handleSubmit('lose')} $variant='danger'>
            Lose
          </Button>
          <Button onClick={() => handleSubmit('earn')} $variant='success'>
            Earn
          </Button>
        </ButtonGroup>
      </ModalWrapper>
    </Modal>
  );
};
