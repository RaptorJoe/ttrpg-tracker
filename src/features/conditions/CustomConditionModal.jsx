import React, { useState } from 'react';
import styled from 'styled-components';
import { Modal } from '../../components/modal/Modal';
import { Button } from '../../components/forms/Button';
import { Input } from '../../components/forms/Input';
import { TextArea } from '../../components/forms/TextArea';

const ModalWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

export const CustomConditionModal = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [effect, setEffect] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      alert('Please enter a name for the condition.');
      return;
    }
    onSave(name, effect);
    setName('');
    setEffect('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalWrapper>
        <h2>Add Custom Condition</h2>
        <Input label='Condition Name' value={name} onChange={(e) => setName(e.target.value)} />
        <TextArea
          placeholder='Condition Effect'
          value={effect}
          onChange={(e) => setEffect(e.target.value)}
        />
        <Button onClick={handleSave}>Save Condition</Button>
      </ModalWrapper>
    </Modal>
  );
};
