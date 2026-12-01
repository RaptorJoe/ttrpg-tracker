import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadLegacyCharacter,
  getLegacyCharacterSummary,
} from '../../utils/legacyCharacterExport';

const SECTIONS = [
  { id: 'identity', label: 'Identity & Vitals' },
  { id: 'stats', label: 'Attributes & Skills' },
  { id: 'abilities', label: 'Abilities & Spells' },
  { id: 'gear', label: 'Weapons, Armor & Alchemy' },
  { id: 'inventory', label: 'Inventory, Bank & Wealth' },
  { id: 'notes', label: 'Notes' },
  { id: 'raw', label: 'Raw JSON' },
];

const valOf = (field) => {
  if (field === null || field === undefined) return '';
  if (typeof field === 'object' && 'value' in field) return field.value ?? '';
  return field;
};

export const LegacyCharacterViewerModal = ({
  isOpen,
  legacyCharacters = [],
  onDeleteLegacy,
  colorTheme = 'var(--theme-color, #4a90e2)',
  onClose,
}) => {
  const [uploadedEntries, setUploadedEntries] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [activeSection, setActiveSection] = useState('identity');
  const [exportFormat, setExportFormat] = useState('md');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Merge stored cloud/local legacy characters with any uploaded file entries
  const allEntries = useMemo(() => {
    const stored = legacyCharacters.map((item) => ({
      ...item,
      isStored: true,
    }));
    return [...stored, ...uploadedEntries];
  }, [legacyCharacters, uploadedEntries]);

  useEffect(() => {
    if (!isOpen) return;
    setUploadError('');
    setConfirmDelete(false);
    setActiveSection('identity');
    setSelectedId((prev) => {
      if (prev && allEntries.some((e) => e.id === prev)) return prev;
      return allEntries[0]?.id || '';
    });
  }, [isOpen, allEntries]);

  if (!isOpen) return null;

  const activeEntry = allEntries.find((e) => e.id === selectedId) || allEntries[0] || null;
  const activeRecord = activeEntry?.rawRecord || null;
  const data = activeRecord?.characterData || activeRecord || {};
  const header = data.header || {};

  const handleSelectCharacter = (nextId) => {
    setSelectedId(nextId);
    setConfirmDelete(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        if (!list.length || typeof list[0] !== 'object') {
          setUploadError('File does not contain valid character data.');
          return;
        }
        const timestamp = Date.now();
        const mapped = list.map((rec, idx) => {
          const uploadId = `uploaded_${timestamp}_${idx}`;
          const summary = getLegacyCharacterSummary(rec, uploadId);
          return {
            ...summary,
            id: uploadId,
            name: `${summary.name} (Uploaded)`,
            isStored: false,
          };
        });
        setUploadedEntries((prev) => [...prev, ...mapped]);
        setSelectedId(mapped[0].id);
        setConfirmDelete(false);
        setActiveSection('identity');
      } catch {
        setUploadError('Could not parse JSON file. Ensure it is a valid legacy save.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDeleteCurrent = async () => {
    if (!activeEntry) return;

    if (!activeEntry.isStored) {
      setUploadedEntries((prev) => prev.filter((e) => e.id !== activeEntry.id));
      setConfirmDelete(false);
      return;
    }

    if (!onDeleteLegacy) return;
    setIsDeleting(true);
    try {
      await onDeleteLegacy(activeEntry.id);
      setConfirmDelete(false);
      // Close modal if that was the last legacy character
      if (allEntries.length <= 1) {
        onClose();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const cardStyle = {
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    padding: '10px 12px',
  };

  const labelStyle = {
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    color: 'var(--text-secondary)',
    fontWeight: 700,
    display: 'block',
    marginBottom: '2px',
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3500,
        padding: 'var(--spacing-md, 16px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: `1.5px solid ${colorTheme}`,
          borderRadius: 'var(--radius-md, 8px)',
          width: '100%',
          maxWidth: '760px',
          height: '60vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            padding: 'var(--spacing-md, 14px)',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>📜 Legacy Character Manager</h3>
            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                marginTop: '2px',
              }}
            >
              Inspect, export, or remove legacy character saves
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type='button'
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: '6px 10px',
                fontSize: '0.8rem',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              📂 Load .JSON
            </button>
            <input
              ref={fileInputRef}
              type='file'
              accept='.json,application/json'
              hidden
              onChange={handleFileUpload}
            />
            <button
              type='button'
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '1.4rem',
                lineHeight: 1,
                cursor: 'pointer',
                color: 'var(--text-secondary)',
              }}
              aria-label='Close viewer'
            >
              &times;
            </button>
          </div>
        </div>

        {/* Legacy Character Selection Dropdown Bar */}
        {allEntries.length > 0 && (
          <div
            style={{
              padding: '10px 14px',
              borderBottom: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <label
              htmlFor='legacy-character-select'
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
              }}
            >
              Legacy Character:
            </label>
            <select
              id='legacy-character-select'
              value={activeEntry?.id || ''}
              onChange={(e) => handleSelectCharacter(e.target.value)}
              style={{
                flex: 1,
                minWidth: '200px',
                padding: '6px 10px',
                fontSize: '0.86rem',
                fontWeight: 600,
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
              }}
            >
              {allEntries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} — {entry.systemName}
                  {entry.subtitle ? ` (${entry.subtitle})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {uploadError && (
          <div
            style={{
              padding: '8px 14px',
              backgroundColor: 'rgba(198, 40, 40, 0.15)',
              color: '#ef5350',
              fontSize: '0.82rem',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            {uploadError}
          </div>
        )}

        {/* Section Tabs */}
        {activeRecord && (
          <div
            style={{
              display: 'flex',
              overflowX: 'auto',
              borderBottom: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-app)',
              flexShrink: 0,
            }}
          >
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type='button'
                  onClick={() => setActiveSection(sec.id)}
                  style={{
                    padding: '9px 12px',
                    border: 'none',
                    borderBottom: isActive
                      ? `2.5px solid ${colorTheme}`
                      : '2.5px solid transparent',
                    backgroundColor: isActive ? 'var(--bg-panel)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {!activeRecord ? (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 20px',
                border: '1px dashed var(--border-color)',
                borderRadius: '8px',
                color: 'var(--text-secondary)',
              }}
            >
              <p style={{ margin: '0 0 12px 0' }}>
                No legacy characters selected. Upload an exported legacy <code>.json</code> file to
                inspect or convert it.
              </p>
              <button
                type='button'
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: `1px solid ${colorTheme}`,
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                📂 Choose Legacy .JSON File
              </button>
            </div>
          ) : (
            <>
              {/* 1. IDENTITY & VITALS */}
              {activeSection === 'identity' && (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    {[
                      ['Name', activeEntry?.name.replace(/ \(Uploaded\)$/, '')],
                      ['Ancestry', header.ancestry],
                      ['Class', header.class],
                      ['Level', header.level],
                      ['XP', header.xp],
                      ['Size', header.size],
                      ['Being Type', header.beingType],
                      ['Max Bulk', data.maxBulk],
                    ]
                      .filter(([, v]) => v !== undefined && v !== '')
                      .map(([label, val]) => (
                        <div key={label} style={cardStyle}>
                          <span style={labelStyle}>{label}</span>
                          <div style={{ fontWeight: 600 }}>{String(val)}</div>
                        </div>
                      ))}
                  </div>

                  {data.secondaryStats && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>Secondary Stats</h4>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                          gap: '10px',
                        }}
                      >
                        {Object.entries(data.secondaryStats).map(([k, v]) => (
                          <div key={k} style={cardStyle}>
                            <span style={labelStyle}>{k}</span>
                            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                              {String(v ?? '—')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.resources && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>
                        Resources & Pools
                      </h4>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                          gap: '10px',
                        }}
                      >
                        {Object.entries(data.resources)
                          .filter(([, r]) => r && (r.current !== null || r.max !== null))
                          .map(([k, r]) => (
                            <div key={k} style={cardStyle}>
                              <span style={labelStyle}>{k.toUpperCase()}</span>
                              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                                {r.current ?? 0}
                                {r.max !== null && r.max !== undefined ? ` / ${r.max}` : ''}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 2. ATTRIBUTES, SAVES & SKILLS */}
              {activeSection === 'stats' && (
                <>
                  {data.attributes && (
                    <div>
                      <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>Attributes</h4>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                          gap: '10px',
                        }}
                      >
                        {Object.entries(data.attributes).map(([k, v]) => (
                          <div key={k} style={{ ...cardStyle, textAlign: 'center' }}>
                            <span style={labelStyle}>{k.toUpperCase()}</span>
                            <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{String(v)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.saves && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>Saves</h4>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                          gap: '10px',
                        }}
                      >
                        {Object.entries(data.saves).map(([k, s]) => (
                          <div key={k} style={cardStyle}>
                            <span style={labelStyle}>
                              {k.toUpperCase()} {s?.proficient ? '• Prof' : ''}
                            </span>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                              {s?.value ?? '—'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.skills && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>Skills</h4>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                          gap: '8px',
                        }}
                      >
                        {Object.entries(data.skills)
                          .sort(([a], [b]) => a.localeCompare(b))
                          .map(([k, sk]) => (
                            <div
                              key={k}
                              style={{
                                ...cardStyle,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                                  {k.charAt(0).toUpperCase() + k.slice(1)}
                                </div>
                                <div
                                  style={{
                                    fontSize: '0.72rem',
                                    color: 'var(--text-secondary)',
                                  }}
                                >
                                  {sk?.proficient ? 'Trained' : 'Untrained'}
                                  {sk?.source ? ` (${sk.source})` : ''}
                                </div>
                              </div>
                              <strong style={{ fontSize: '0.95rem' }}>{sk?.ranks ?? '—'}</strong>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 3. ABILITIES & SPELLS */}
              {activeSection === 'abilities' && (
                <>
                  {(data.abilities || []).length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No abilities recorded.</p>
                  ) : (
                    (data.abilities || []).map((ab, idx) => (
                      <div key={ab.id || idx} style={cardStyle}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '8px',
                            marginBottom: '4px',
                          }}
                        >
                          <strong>{ab.name || 'Unnamed Ability'}</strong>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {[ab.source, ab.level ? `Lv ${ab.level}` : null]
                              .filter(Boolean)
                              .join(' • ')}
                          </span>
                        </div>
                        {ab.selectedStat && (
                          <div style={{ fontSize: '0.78rem', marginBottom: '4px' }}>
                            <em>Selected Stat:</em> {ab.selectedStat}
                          </div>
                        )}
                        {ab.selections && (
                          <div style={{ fontSize: '0.78rem', marginBottom: '4px' }}>
                            <em>Selections:</em>{' '}
                            {Object.entries(ab.selections)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(', ')}
                          </div>
                        )}
                        {ab.desc && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.84rem',
                              lineHeight: 1.45,
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {ab.desc}
                          </p>
                        )}
                      </div>
                    ))
                  )}

                  {Array.isArray(data.spells) && data.spells.length > 0 && (
                    <div>
                      <h4 style={{ margin: '6px 0 8px 0', fontSize: '0.9rem' }}>Spells</h4>
                      {data.spells.map((sp, idx) => (
                        <div key={sp.id || idx} style={{ ...cardStyle, marginBottom: '8px' }}>
                          <strong>{sp.name || String(sp)}</strong>
                          {sp.description && (
                            <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem' }}>
                              {sp.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* 4. WEAPONS, ARMOR & ALCHEMY */}
              {activeSection === 'gear' && (
                <>
                  {Array.isArray(data.weapons) && data.weapons.length > 0 && (
                    <div>
                      <h4 style={{ margin: '0 0 8px 0', fontSize: '0.9rem' }}>Weapons</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {data.weapons.map((w, idx) => {
                          const t = w.traits || {};
                          const meta = [
                            valOf(t.damage) ? `Dmg: ${valOf(t.damage)}` : null,
                            valOf(t.grip) ? `Grip: ${valOf(t.grip)}` : null,
                            valOf(t.range) ? `Range: ${valOf(t.range)}` : null,
                            valOf(t.properties) ? valOf(t.properties) : null,
                            valOf(t.value) ? `Value: ${valOf(t.value)}` : null,
                          ]
                            .filter(Boolean)
                            .join(' • ');
                          return (
                            <div key={w.id || idx} style={cardStyle}>
                              <strong>{w.name}</strong>
                              {meta && (
                                <div
                                  style={{
                                    fontSize: '0.78rem',
                                    color: 'var(--text-secondary)',
                                    marginTop: '2px',
                                  }}
                                >
                                  {meta}
                                </div>
                              )}
                              {w.description && (
                                <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem' }}>
                                  {w.description}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {Array.isArray(data.armor) && data.armor.length > 0 && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>Armor</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {data.armor.map((a, idx) => {
                          const meta = [
                            valOf(a.rating) !== '' ? `Rating: ${valOf(a.rating)}` : null,
                            valOf(a.might) !== '' ? `Might: ${valOf(a.might)}` : null,
                            valOf(a.slots) !== '' ? `Slots: ${valOf(a.slots)}` : null,
                            valOf(a.value) ? `Value: ${valOf(a.value)}` : null,
                          ]
                            .filter(Boolean)
                            .join(' • ');
                          return (
                            <div key={a.id || idx} style={cardStyle}>
                              <strong>{a.name}</strong>
                              {meta && (
                                <div
                                  style={{
                                    fontSize: '0.78rem',
                                    color: 'var(--text-secondary)',
                                    marginTop: '2px',
                                  }}
                                >
                                  {meta}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {Array.isArray(data.alchemy) && data.alchemy.length > 0 && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>
                        Alchemy & Formulae
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {data.alchemy.map((al, idx) => (
                          <div key={al.id || idx} style={cardStyle}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <strong>{al.name}</strong>
                              <span
                                style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {[valOf(al.type), valOf(al.value)].filter(Boolean).join(' • ')}
                              </span>
                            </div>
                            {al.description && (
                              <p
                                style={{
                                  margin: '4px 0 0 0',
                                  fontSize: '0.82rem',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {al.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 5. INVENTORY, BANK & WEALTH */}
              {activeSection === 'inventory' && (
                <>
                  {data.wealth && (
                    <div style={cardStyle}>
                      <span style={labelStyle}>Wealth</span>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                        {['gp', 'sp', 'cp']
                          .filter((c) => data.wealth[c] !== undefined)
                          .map((c) => `${data.wealth[c]} ${c.toUpperCase()}`)
                          .join('  |  ')}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>
                      Carried Items ({(data.items || []).length})
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(data.items || []).map((item, idx) => (
                        <div
                          key={item.id || idx}
                          style={{
                            ...cardStyle,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span>
                            <strong>{item.qty ?? 1}x</strong> {item.name}
                          </span>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {[
                              item.bulk !== undefined ? `Bulk ${item.bulk}` : null,
                              item.value || null,
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {Array.isArray(data.bank) && data.bank.length > 0 && (
                    <div>
                      <h4 style={{ margin: '4px 0 8px 0', fontSize: '0.9rem' }}>
                        Bank / Stash ({data.bank.length})
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {data.bank.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            style={{
                              ...cardStyle,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <span>
                              <strong>{item.qty ?? 1}x</strong> {item.name}
                            </span>
                            <span
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {[
                                item.bulk !== undefined ? `Bulk ${item.bulk}` : null,
                                item.value || null,
                              ]
                                .filter(Boolean)
                                .join(' • ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* 6. NOTES */}
              {activeSection === 'notes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(data.notes || []).filter((n) => n?.content?.trim()).length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>
                      No notes saved on this character.
                    </p>
                  ) : (
                    (data.notes || [])
                      .filter((n) => n?.content?.trim())
                      .map((note, idx) => (
                        <div
                          key={note.id || idx}
                          style={{
                            ...cardStyle,
                            fontSize: '0.86rem',
                            lineHeight: 1.45,
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {note.content}
                        </div>
                      ))
                  )}
                </div>
              )}

              {/* 7. RAW JSON */}
              {activeSection === 'raw' && (
                <pre
                  style={{
                    margin: 0,
                    padding: '12px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.75rem',
                    overflowX: 'auto',
                    lineHeight: 1.4,
                  }}
                >
                  {JSON.stringify(activeRecord, null, 2)}
                </pre>
              )}
            </>
          )}
        </div>

        {/* Footer: Export Dropdown + Delete + Close */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            padding: 'var(--spacing-md, 14px)',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          {activeRecord ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <select
                aria-label='Export file format'
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                style={{
                  padding: '6px 10px',
                  fontSize: '0.82rem',
                  borderRadius: '4px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-panel)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value='md'>Markdown (.md)</option>
                <option value='txt'>Plain Text (.txt)</option>
                <option value='json'>Raw JSON (.json)</option>
              </select>

              <button
                type='button'
                onClick={() => downloadLegacyCharacter(activeRecord, exportFormat)}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: colorTheme,
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                Export
              </button>

              {confirmDelete ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type='button'
                    disabled={isDeleting}
                    onClick={handleDeleteCurrent}
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: 'var(--color-debuff, #c62828)',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                  </button>
                  <button
                    type='button'
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    style={{
                      padding: '6px 10px',
                      fontSize: '0.82rem',
                      borderRadius: '4px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-panel)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type='button'
                  onClick={() => setConfirmDelete(true)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.82rem',
                    borderRadius: '4px',
                    border: '1px solid var(--color-debuff, #c62828)',
                    backgroundColor: 'transparent',
                    color: 'var(--color-debuff, #ef5350)',
                    cursor: 'pointer',
                  }}
                >
                  Delete Character
                </button>
              )}
            </div>
          ) : (
            <div />
          )}

          <button
            type='button'
            onClick={onClose}
            style={{
              padding: '6px 14px',
              fontSize: '0.82rem',
              borderRadius: '4px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
