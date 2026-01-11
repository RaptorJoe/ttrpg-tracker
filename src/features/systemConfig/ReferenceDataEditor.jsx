import React, { useState } from 'react';
import styled from 'styled-components';
import { Input } from '../../components/forms/Input';
import { Button } from '../../components/forms/Button';

const EditorLayout = styled.div`
  /* Styling for a two-column layout */
`;
const DatasetList = styled.div`
  /* Styling for the list of datasets on the left */
`;
const EditorPanel = styled.div`
  /* Styling for the main editor on the right */
`;
// Add other styled-components as needed for table rows, etc.

export const ReferenceDataEditor = ({ configData, onUpdate }) => {
  const [editingKey, setEditingKey] = useState(null);

  const handleAddDataset = () => {
    const id = prompt('Enter a unique ID for the new dataset (e.g., "ancestries"):');
    const type = prompt('Enter the type: "list" or "table":');
    if (id && (type === 'list' || type === 'table')) {
      const newDataset =
        type === 'list'
          ? { label: 'New List', type: 'list', isVisible: false, items: [] }
          : { label: 'New Table', type: 'table', isVisible: false, headers: [], rows: [] };
      onUpdate({ ...configData, [id]: newDataset });
    }
  };

  // Add more handlers here for updating headers, rows, items, etc.

  const selectedData = editingKey ? configData[editingKey] : null;

  return (
    <EditorLayout>
      <DatasetList>
        <h4>Datasets</h4>
        {Object.keys(configData).map((key) => (
          <div key={key} onClick={() => setEditingKey(key)}>
            {configData[key].label}
          </div>
        ))}
        <Button onClick={handleAddDataset}>+ Add Dataset</Button>
      </DatasetList>

      <EditorPanel>
        {selectedData ? (
          <div>
            <h3>Editing: {selectedData.label}</h3>
            {/* Add inputs for label, isVisible, etc. */}

            {selectedData.type === 'table' && (
              <div>
                <h4>Table Headers</h4>
                {/* UI to add/edit/remove selectedData.headers */}
                <h4>Table Rows</h4>
                {/* UI to add/edit/remove selectedData.rows */}
              </div>
            )}
            {selectedData.type === 'list' && (
              <div>
                <h4>List Items</h4>
                {/* UI to add/edit/remove selectedData.items */}
              </div>
            )}
          </div>
        ) : (
          <p>Select a dataset from the left to begin editing.</p>
        )}
      </EditorPanel>
    </EditorLayout>
  );
};
