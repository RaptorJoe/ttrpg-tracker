import React, { useState } from 'react';
import styled from 'styled-components';
import { Modal } from '../components/modal/Modal';
import { Button } from '../components/forms/Button';
import { Input } from '../components/forms/Input';
import { ItemButton } from '../components/common/ItemButton';

const ModalWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const ResultContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const LuckText = styled.div`
  color: ${({ theme }) => theme.colors.gold};
  font-weight: bold;
  text-align: center;
  text-transform: uppercase;
  font-size: 0.9em;
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  animation: pulse 2s infinite;

  @keyframes pulse {
    0% {
      opacity: 0.7;
    }
    50% {
      opacity: 1;
    }
    100% {
      opacity: 0.7;
    }
  }
`;

export const RelicGeneratorModal = ({ isOpen, onClose, systemConfig, calculations }) => {
  const [targetValue, setTargetValue] = useState('');
  const [result, setResult] = useState(null);

  const handleGenerate = () => {
    // Add 'g' if user just typed a number
    const stringVal = String(targetValue);
    const valueStr = stringVal.toLowerCase().includes('g') ? stringVal : `${stringVal}g`;
    const genResult = calculations.generateRelic(valueStr, systemConfig);
    setResult(genResult);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalWrapper>
        <h2>Relic Trait Generator</h2>
        <p>Enter the expected value (in Gold) to discover your relic's trait.</p>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
          <Input
            label='Target Value (Gold)'
            type='number'
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <Button onClick={handleGenerate}>Generate</Button>
        </div>

        {result && (
          <ResultContainer>
            {result.isDouble && <LuckText>✨ Extreme Luck! Double Traits! ✨</LuckText>}
            {result.affixes.map((affix, index) => (
              <ItemButton key={index}>
                <strong>{affix.name}</strong>
                <span style={{ fontSize: '0.9em', color: '#95A5A6' }}>
                  {affix.category} | {affix.value}
                </span>
                <p>{affix.effect}</p>
              </ItemButton>
            ))}
          </ResultContainer>
        )}
      </ModalWrapper>
    </Modal>
  );
};
