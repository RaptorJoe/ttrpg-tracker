import React from 'react';
import styled from 'styled-components';

// --- STYLED COMPONENTS ---

// NEW: Wrapper to handle scrolling on tall content
const ViewerContainer = styled.div`
  max-width: 95vw;
  max-height: 75vh; /* 75% of the viewport height */
  overflow-y: auto;
  padding-right: ${({ theme }) => theme.spacing.sm}; /* Space for the scrollbar */
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: ${({ theme }) => theme.spacing.sm};

  th,
  td {
    padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }

  th {
    font-weight: bold;
    color: ${({ theme }) => theme.colors.textSecondary};
    background-color: ${({ theme }) => theme.colors.surface};
  }

  tbody tr:last-child td {
    border-bottom: none;
  }
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin-top: ${({ theme }) => theme.spacing.md};

  /* Remove borders from the main list items, as they are containers now */
  & > li {
    padding: 0;
    border-bottom: none;
  }
`;

// NEW: A component for a sub-section within the list
const SubSection = styled.li`
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

// NEW: A heading for sub-sections
const SubHeading = styled.h3`
  font-size: 1.25em;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  padding-bottom: ${({ theme }) => theme.spacing.xs};
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
`;

// NEW: A component to render the 'notes' type
const NotesBlock = styled.p`
  background-color: ${({ theme }) => theme.colors.surface};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: 4px;
  font-size: 0.95em;
  line-height: 1.6;
  white-space: pre-wrap; /* Respects newlines in the notes */
  margin: ${({ theme }) => theme.spacing.sm} 0;
`;

// --- HELPER COMPONENTS ---

// A helper to render a table (used for top-level or nested tables)
const RenderTable = ({ data }) => (
  <>
    <Table>
      <thead>
        <tr>
          {data.headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.rows.map((row, index) => (
          <tr key={index}>
            {data.headers.map((header) => (
              <td key={header}>{row[header]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
    {
      /* Also render notes if they are part of the table object */
      data.notes && <NotesBlock style={{ marginTop: '16px' }}>{data.notes}</NotesBlock>
    }
  </>
);

// A helper to render the old, simple list item format
const RenderSimpleListItem = ({ item }) => (
  <li style={{ borderBottom: '1px solid #566573', padding: '8px 0' }}>
    <strong>{item.name}</strong>
    <p style={{ fontSize: '0.9em', color: '#AAB7B8', marginTop: '4px' }}>{item.desc}</p>
  </li>
);

// --- MAIN COMPONENT ---

export const ReferenceViewer = ({ data }) => {
  if (!data) return null;

  // The main renderer that decides what to show
  const renderContent = (data) => {
    switch (data.type) {
      case 'table':
        return <RenderTable data={data} />;

      case 'list':
        return (
          <List>
            {data.items.map((item, index) => {
              // RECURSIVE PART: Check the type of *each item* in the list
              switch (item.type) {
                case 'table':
                  return (
                    <SubSection key={item.label || index}>
                      <SubHeading>{item.label}</SubHeading>
                      <RenderTable data={item} />
                    </SubSection>
                  );
                case 'notes':
                  return (
                    <SubSection key={item.label || index}>
                      <SubHeading>{item.label}</SubHeading>
                      <NotesBlock>{item.notes}</NotesBlock>
                    </SubSection>
                  );
                // Fallback for old simple {name, desc} list items
                case undefined:
                  if (item.name) {
                    return <RenderSimpleListItem key={item.name} item={item} />;
                  }
                  return null;
                default:
                  return null;
              }
            })}
          </List>
        );

      case 'notes':
        return <NotesBlock>{data.notes}</NotesBlock>;

      default:
        return <div>Invalid data format.</div>;
    }
  };

  return (
    <ViewerContainer>
      <h2>{data.label}</h2>
      {renderContent(data)}
    </ViewerContainer>
  );
};
