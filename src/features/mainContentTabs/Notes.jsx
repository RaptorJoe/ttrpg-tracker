import React from 'react';
import styled from 'styled-components';
import { SectionHeader } from '../../components/layout/SectionHeader'; // <-- Import it
import { Button } from '../../components/forms/Button';
import { TextArea } from '../../components/forms/TextArea';

const NotesContainer = styled.div``;

const NotesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.md};
`;

const NoteCard = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 4px;
  border: none;
  padding: ${({ theme }) => theme.spacing.sm};
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  font-weight: bold;
  font-size: 1.25rem;
  margin-right: 5px;
  margin-bottom: -27px;
  z-index: 10;
  &:hover {
    color: ${({ theme }) => theme.colors.danger};
  }
`;

export const Notes = ({ systemConfig, character, calculations, setCharacter }) => {
  const { notes } = character;

  const handleAddNote = () => {
    setCharacter((prev) => ({
      ...prev,
      notes: [...(prev.notes || []), { id: Date.now(), content: '' }],
    }));
  };

  const handleNoteChange = (index, value) => {
    const newNotes = [...notes];
    newNotes[index].content = value;
    setCharacter((prev) => ({ ...prev, notes: newNotes }));
  };

  const handleRemoveNote = (index) => {
    setCharacter((prev) => ({ ...prev, notes: prev.notes.filter((_, i) => i !== index) }));
  };

  return (
    <NotesContainer>
      <SectionHeader>
        <Button onClick={handleAddNote}>+ Add Note</Button>
      </SectionHeader>
      <NotesGrid>
        {(notes || []).map((note, index) => (
          <NoteCard key={note.id}>
            <CardHeader>
              <DeleteButton onClick={() => handleRemoveNote(index)}>&times;</DeleteButton>
            </CardHeader>
            <TextArea
              placeholder='Type your note here...'
              value={note.content}
              onChange={(e) => handleNoteChange(index, e.target.value)}
            />
          </NoteCard>
        ))}
      </NotesGrid>
    </NotesContainer>
  );
};
