import React, { useMemo } from 'react';

/**
 * Renders inline Markdown syntax (**bold**, __bold__, *italic*, _italic_, `code`)
 * into React elements, properly handling backslash-escaped characters (e.g. \*).
 */
const renderInlineMarkdown = (text) => {
  if (!text) return null;

  // 1. Temporarily replace backslash-escaped punctuation with safe placeholders
  const escapes = [];
  const shielded = text.replace(/\\([\\`*_{}[\]()#+\-.!~])/g, (_, ch) => {
    const idx = escapes.push(ch) - 1;
    return `\uE000${idx}\uE001`;
  });

  const restoreEscapes = (str) =>
    str.replace(/\uE000(\d+)\uE001/g, (_, idx) => escapes[Number(idx)]);

  // 2. Split on inline markdown tokens (now safe from escaped delimiters)
  const tokens = shielded.split(
    /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|(?<!\w)_[^_]+_(?!\w))/g,
  );

  // 3. Render elements and restore literal escaped characters inside each token
  return tokens.map((token, idx) => {
    if (!token) return null;

    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            padding: '1px 5px',
            fontSize: '0.88em',
            fontFamily: 'monospace',
          }}
        >
          {restoreEscapes(token.slice(1, -1))}
        </code>
      );
    }

    if (
      ((token.startsWith('**') && token.endsWith('**')) ||
        (token.startsWith('__') && token.endsWith('__'))) &&
      token.length > 4
    ) {
      return <strong key={idx}>{restoreEscapes(token.slice(2, -2))}</strong>;
    }

    if (
      ((token.startsWith('*') && token.endsWith('*')) ||
        (token.startsWith('_') && token.endsWith('_'))) &&
      token.length > 2
    ) {
      return <em key={idx}>{restoreEscapes(token.slice(1, -1))}</em>;
    }

    return restoreEscapes(token);
  });
};

const parseTableCells = (rowLine) =>
  rowLine
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

const isTableSeparator = (line) => /^\|?[\s:-]+\|[\s|:-]*$/.test(line.trim());

/**
 * Converts a Markdown string (body of a # section) into structured JSX blocks.
 */
const MarkdownContent = ({ markdown, accentColor }) => {
  const blocks = useMemo(() => {
    if (!markdown) return [];
    const lines = markdown.split(/\r?\n/);
    const elements = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Skip blank lines
      if (!trimmed) {
        i += 1;
        continue;
      }

      // Fenced code block
      if (trimmed.startsWith('```')) {
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1; // skip closing fence
        elements.push(
          <pre
            key={`code-${i}`}
            style={{
              backgroundColor: 'var(--bg-app)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm, 6px)',
              padding: '12px',
              overflowX: 'auto',
              fontSize: '0.88rem',
              lineHeight: 1.45,
              margin: '12px 0',
            }}
          >
            <code>{codeLines.join('\n')}</code>
          </pre>,
        );
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        elements.push(
          <hr
            key={`hr-${i}`}
            style={{
              border: 'none',
              borderTop: '1px solid var(--border-color)',
              margin: '16px 0',
            }}
          />,
        );
        i += 1;
        continue;
      }

      // Headings (##, ###, ####)
      const headingMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        const headingStyles = {
          2: {
            fontSize: '1.15rem',
            color: accentColor,
            borderBottom: '1px solid var(--border-color)',
            paddingBottom: '4px',
            margin: '20px 0 10px 0',
          },
          3: {
            fontSize: '1.02rem',
            color: 'var(--text-primary)',
            margin: '16px 0 8px 0',
          },
          4: {
            fontSize: '0.95rem',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            margin: '14px 0 6px 0',
          },
        };
        const Tag = `h${level}`;
        elements.push(
          <Tag key={`h-${i}`} style={headingStyles[level]}>
            {renderInlineMarkdown(text)}
          </Tag>,
        );
        i += 1;
        continue;
      }

      // Markdown Pipe Table (header line + |---|---| separator line)
      if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = parseTableCells(lines[i]);
        const alignments = parseTableCells(lines[i + 1]).map((sep) => {
          if (sep.startsWith(':') && sep.endsWith(':')) return 'center';
          if (sep.endsWith(':')) return 'right';
          return 'left';
        });
        i += 2;

        const rows = [];
        while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
          rows.push(parseTableCells(lines[i]));
          i += 1;
        }

        elements.push(
          <div
            key={`table-wrap-${i}`}
            style={{
              width: '100%',
              overflowX: 'auto',
              margin: '14px 0',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm, 6px)',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderBottom: `2px solid ${accentColor}`,
                  }}
                >
                  {headers.map((header, hIdx) => (
                    <th
                      key={hIdx}
                      style={{
                        padding: '10px 12px',
                        fontWeight: 'bold',
                        color: 'var(--text-primary)',
                        textAlign: alignments[hIdx] || 'left',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {renderInlineMarkdown(header)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    style={{
                      backgroundColor: rIdx % 2 === 1 ? 'var(--bg-surface)' : 'var(--bg-panel)',
                      borderBottom:
                        rIdx < rows.length - 1 ? '1px solid var(--border-color)' : 'none',
                    }}
                  >
                    {headers.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          padding: '8px 12px',
                          color: 'var(--text-primary)',
                          textAlign: alignments[cIdx] || 'left',
                          verticalAlign: 'top',
                        }}
                      >
                        {renderInlineMarkdown(row[cIdx] || '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        elements.push(
          <blockquote
            key={`quote-${i}`}
            style={{
              margin: '12px 0',
              padding: '8px 14px',
              borderLeft: `3px solid ${accentColor}`,
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
              borderRadius: '0 4px 4px 0',
            }}
          >
            {renderInlineMarkdown(quoteLines.join(' '))}
          </blockquote>,
        );
        continue;
      }

      // Unordered List (- or *)
      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
          i += 1;
        }
        elements.push(
          <ul
            key={`ul-${i}`}
            style={{
              margin: '10px 0',
              paddingLeft: '22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            {items.map((item, idx) => (
              <li key={idx}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>,
        );
        continue;
      }

      // Ordered List (1. 2. 3.)
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        elements.push(
          <ol
            key={`ol-${i}`}
            style={{
              margin: '10px 0',
              paddingLeft: '22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            {items.map((item, idx) => (
              <li key={idx}>{renderInlineMarkdown(item)}</li>
            ))}
          </ol>,
        );
        continue;
      }

      // Standard Paragraph (collect consecutive non-special lines)
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('>') &&
        !lines[i].trim().startsWith('```') &&
        !/^[-*+]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !(lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }

      elements.push(
        <p key={`p-${i}`} style={{ margin: '0 0 12px 0' }}>
          {renderInlineMarkdown(paraLines.join(' '))}
        </p>,
      );
    }

    return elements;
  }, [markdown, accentColor]);

  return <div>{blocks}</div>;
};

export const ReferenceViewer = ({
  isOpen,
  title,
  referenceList = [],
  onSelectDoc,
  onClose,
  colorTheme = null,
  content,
}) => {
  if (!isOpen) return null;

  const accent = colorTheme || 'var(--theme-color, var(--accent, #2196f3))';

  const styles = {
    drawerOverlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      zIndex: 2000,
      display: 'flex',
      justifyContent: 'flex-end',
    },
    drawerPanel: {
      width: '820px',
      maxWidth: '94vw',
      height: '100%',
      backgroundColor: 'var(--bg-panel)',
      boxShadow: '-6px 0 24px rgba(0, 0, 0, 0.25)',
      display: 'flex',
      flexDirection: 'column',
    },
    header: {
      padding: '16px 20px',
      borderBottom: `2px solid ${accent}`,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: 'var(--bg-surface)',
      flexShrink: 0,
    },
    headerTitle: {
      margin: 0,
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
    },
    closeBtn: {
      background: 'transparent',
      border: 'none',
      fontSize: '1.4rem',
      cursor: 'pointer',
      color: 'var(--text-secondary)',
      padding: '4px 8px',
    },
    body: {
      display: 'flex',
      flex: 1,
      overflow: 'hidden',
    },
    topicList: {
      width: '210px',
      flexShrink: 0,
      backgroundColor: 'var(--bg-app)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border-color)',
    },
    topicBtn: (isActive) => ({
      background: isActive ? 'var(--bg-surface)' : 'transparent',
      border: 'none',
      borderLeft: isActive ? `3px solid ${accent}` : '3px solid transparent',
      borderBottom: '1px solid var(--border-color)',
      padding: '12px 14px',
      textAlign: 'left',
      cursor: 'pointer',
      fontSize: '0.92rem',
      fontWeight: isActive ? 'bold' : 'normal',
      color: isActive ? accent : 'var(--text-secondary)',
      transition: 'background-color 0.15s, color 0.15s',
    }),
    contentArea: {
      flex: 1,
      padding: '24px 28px',
      overflowY: 'auto',
      fontSize: '0.96rem',
      lineHeight: 1.65,
      color: 'var(--text-primary)',
    },
    sectionHeading: {
      marginTop: 0,
      marginBottom: '16px',
      paddingBottom: '8px',
      borderBottom: `1px solid var(--border-color)`,
      fontSize: '1.45rem',
      color: accent,
    },
  };

  return (
    <div style={styles.drawerOverlay} onClick={onClose}>
      <div style={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.headerTitle}>System Reference</h2>
          <button style={styles.closeBtn} onClick={onClose} aria-label='Close Reference'>
            ✖
          </button>
        </div>

        <div style={styles.body}>
          <div style={styles.topicList}>
            {referenceList.map((doc) => {
              const isActive = title === doc.title;
              return (
                <button
                  key={doc.id}
                  style={styles.topicBtn(isActive)}
                  onClick={() => onSelectDoc && onSelectDoc(doc.id)}
                >
                  {doc.title}
                </button>
              );
            })}
          </div>

          <div style={styles.contentArea}>
            <h2 style={styles.sectionHeading}>{title}</h2>
            <MarkdownContent accentColor={accent} markdown={content} />
          </div>
        </div>
      </div>
    </div>
  );
};
