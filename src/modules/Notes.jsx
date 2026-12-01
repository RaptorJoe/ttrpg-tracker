import React, { useState, useEffect, useContext } from 'react';
import {
  FiEdit2,
  FiCheck,
  FiX,
  FiTrash2,
  FiPlus,
  FiChevronDown,
  FiChevronRight,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';

const NoteEntryCard = ({
  noteId,
  title,
  content = '',
  isEditable = true,
  isNew = false,
  isCompactMode = false,
  colorTheme = null,
  onSave,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(Boolean(isNew));
  const [isExpanded, setIsExpanded] = useState(!isCompactMode || Boolean(isNew));
  const [draftTitle, setDraftTitle] = useState(title ?? 'Untitled Note');
  const [draftContent, setDraftContent] = useState(content ?? '');

  useEffect(() => {
    setDraftTitle(title ?? 'Untitled Note');
  }, [title]);

  useEffect(() => {
    setDraftContent(content ?? '');
  }, [content]);

  useEffect(() => {
    if (!isEditing) {
      setIsExpanded(!isCompactMode);
    }
  }, [isCompactMode, isEditing]);

  const handleCommitSave = (e) => {
    if (e) e.stopPropagation();
    setIsEditing(false);
    const cleanTitle = draftTitle.trim() || 'Untitled Note';
    setDraftTitle(cleanTitle);

    if (onSave && (cleanTitle !== title || draftContent !== content || isNew)) {
      onSave(noteId, { title: cleanTitle, content: draftContent });
    }
  };

  const handleCancelEdit = (e) => {
    if (e) e.stopPropagation();
    if (isNew && onDelete) {
      onDelete(noteId);
      return;
    }
    setDraftTitle(title ?? 'Untitled Note');
    setDraftContent(content ?? '');
    setIsEditing(false);
  };

  const handleEnterEdit = (e) => {
    e.stopPropagation();
    setIsExpanded(true);
    setIsEditing(true);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(noteId);
    }
  };

  const firstLinePreview = (draftContent || '')
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);

  const styles = {
    card: {
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      backgroundColor: 'var(--bg-panel)',
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      boxSizing: 'border-box',
    },
    header: {
      backgroundColor: isCompactMode ? 'var(--bg-surface)' : 'var(--sidebar-bg)',
      color: isCompactMode ? 'var(--text-primary)' : '#fff',
      padding: isCompactMode
        ? 'var(--spacing-xs) var(--spacing-sm)'
        : 'var(--spacing-sm) var(--spacing-md)',
      fontWeight: 'bold',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      cursor: !isEditing ? 'pointer' : 'default',
      minWidth: 0,
      maxWidth: '100%',
      overflow: 'hidden',
      boxSizing: 'border-box',
    },
    titleArea: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      flex: '1 1 0%',
      minWidth: 0,
      overflow: 'hidden',
    },
    chevron: {
      display: 'inline-flex',
      color: isCompactMode ? 'var(--text-secondary)' : 'rgba(255, 255, 255, 0.8)',
      flexShrink: 0,
    },
    titleText: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      flexShrink: 0,
      maxWidth: !isExpanded && firstLinePreview ? '45%' : '100%',
    },
    collapsedSnippet: {
      fontWeight: 'normal',
      fontSize: '0.85rem',
      color: isCompactMode ? 'var(--text-secondary)' : 'rgba(255, 255, 255, 0.7)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      flex: '1 1 auto',
      minWidth: 0,
    },
    titleInput: {
      width: '100%',
      minWidth: 0,
      padding: 'var(--spacing-xs)',
      fontSize: '0.95rem',
      fontWeight: 'bold',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      boxSizing: 'border-box',
    },
    actionGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      flexShrink: 0,
    },
    iconBtn: (variant = 'default') => {
      const isSave = variant === 'save';
      const isDanger = variant === 'danger';
      return {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--spacing-xs)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid transparent',
        backgroundColor: isSave ? colorTheme : 'transparent',
        color: isSave
          ? '#fff'
          : isDanger
            ? 'var(--color-debuff, #e53935)'
            : isCompactMode
              ? 'var(--text-secondary)'
              : 'rgba(255, 255, 255, 0.8)',
        cursor: 'pointer',
        flexShrink: 0,
      };
    },
    body: {
      padding: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
      minHeight: isCompactMode ? 'auto' : '90px',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      lineHeight: 1.5,
      backgroundColor: 'var(--bg-panel)',
      color: draftContent ? 'var(--text-primary)' : 'var(--text-secondary)',
      fontStyle: draftContent ? 'normal' : 'italic',
      borderTop: '1px solid var(--border-color)',
    },
    textarea: {
      width: '100%',
      minHeight: isCompactMode ? '80px' : '120px',
      padding: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
      border: 'none',
      borderTop: '1px solid var(--border-color)',
      resize: 'vertical',
      fontSize: '0.95rem',
      fontFamily: 'inherit',
      lineHeight: 1.5,
      boxSizing: 'border-box',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      display: 'block',
    },
  };

  return (
    <div style={styles.card}>
      <div
        style={styles.header}
        onClick={() => {
          if (!isEditing) {
            setIsExpanded((prev) => !prev);
          }
        }}
      >
        <div style={styles.titleArea}>
          {!isEditing && (
            <span style={styles.chevron}>
              {isExpanded ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
            </span>
          )}

          {isEditing ? (
            <input
              type='text'
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder='Note title...'
              style={styles.titleInput}
            />
          ) : (
            <>
              <span style={styles.titleText} title={draftTitle}>
                {draftTitle}
              </span>
              {!isExpanded && firstLinePreview && (
                <span style={styles.collapsedSnippet} title={firstLinePreview}>
                  — {firstLinePreview}
                </span>
              )}
            </>
          )}
        </div>

        {isEditable && (
          <div style={styles.actionGroup}>
            {isEditing ? (
              <>
                <button
                  type='button'
                  style={styles.iconBtn('save')}
                  onClick={handleCommitSave}
                  title='Save Note'
                  aria-label='Save Note'
                >
                  <FiCheck size={16} />
                </button>
                <button
                  type='button'
                  style={styles.iconBtn('danger')}
                  onClick={handleCancelEdit}
                  title='Cancel'
                  aria-label='Cancel'
                >
                  <FiX size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  type='button'
                  style={styles.iconBtn('default')}
                  onClick={handleEnterEdit}
                  title='Edit Note'
                  aria-label='Edit Note'
                >
                  <FiEdit2 size={15} />
                </button>
                {onDelete && (
                  <button
                    type='button'
                    style={styles.iconBtn('danger')}
                    onClick={handleDelete}
                    title='Delete Note'
                    aria-label='Delete Note'
                  >
                    <FiTrash2 size={15} />
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {isExpanded &&
        (isEditing ? (
          <textarea
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder='Write note details...'
            autoFocus
            style={styles.textarea}
          />
        ) : (
          <div style={styles.body}>{draftContent || 'No notes added.'}</div>
        ))}
    </div>
  );
};

export const Notes = ({
  data = [],
  isEditable = true,
  colorTheme = null,
  onAddNote,
  onSaveNote,
  onDeleteNote,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};

  const notes = Array.isArray(data)
    ? data
    : Object.entries(data || {}).map(([id, note]) =>
        typeof note === 'string' ? { id, title: id, content: note } : { id, ...note },
      );

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-md)',
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      overflow: 'hidden',
    },
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: 'var(--spacing-xs)',
      gap: 'var(--spacing-sm)',
    },
    countLabel: {
      fontSize: '0.85rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
    },
    addBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      borderRadius: 'var(--radius-sm)',
      border: 'none',
      backgroundColor: colorTheme || 'var(--accent)',
      color: '#fff',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    emptyState: {
      color: 'var(--text-secondary)',
      padding: 'var(--spacing-md)',
      textAlign: 'center',
      border: '1px dashed var(--border-color)',
      borderRadius: 'var(--radius-md)',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <span style={styles.countLabel}>Journal Notes ({notes.length})</span>
        {isEditable && onAddNote && (
          <button type='button' className='hover-lift' style={styles.addBtn} onClick={onAddNote}>
            <FiPlus size={16} />
            New Note
          </button>
        )}
      </div>

      {notes.length === 0 ? (
        <div style={styles.emptyState}>
          No notes recorded. Click <strong>New Note</strong> to create one.
        </div>
      ) : (
        notes.map((note, index) => {
          const noteId = note.id ?? note.title ?? index;
          return (
            <NoteEntryCard
              key={noteId}
              noteId={noteId}
              title={note.title ?? 'Untitled Note'}
              content={note.content ?? ''}
              isEditable={note.isEditable ?? isEditable}
              isNew={note.isNew}
              isCompactMode={isCompactMode}
              colorTheme={colorTheme}
              onSave={onSaveNote}
              onDelete={onDeleteNote}
            />
          );
        })
      )}
    </div>
  );
};
