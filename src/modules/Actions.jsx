import React, { useState } from 'react';

const ActionCard = ({
  actionName,
  actionType = null,
  costText = null,
  description = null,
  rollFormula = null,
  colorTheme = null,
  onTrigger,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className='hover-lift'
      style={{
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => description && setIsExpanded((prev) => !prev)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--spacing-md)',
          backgroundColor: 'var(--bg-surface)',
          cursor: description ? 'pointer' : 'default',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span
            style={{
              fontSize: '1.1rem',
              fontWeight: 'bold',
              color: 'var(--text-primary)',
            }}
          >
            {actionName}
          </span>
          {(actionType || costText) && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem' }}>
              {actionType && (
                <span
                  style={{
                    color: '#fff',
                    backgroundColor: colorTheme || 'transparent',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                  }}
                >
                  {actionType}
                </span>
              )}
              {costText && (
                <span
                  style={{
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-color)',
                    padding: '1px 6px',
                    borderRadius: '4px',
                  }}
                >
                  {costText}
                </span>
              )}
            </div>
          )}
        </div>

        {rollFormula && (
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              if (onTrigger) onTrigger({ actionName, rollFormula });
            }}
            style={{
              backgroundColor: colorTheme || 'var(--accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 12px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            {rollFormula}
          </button>
        )}
      </div>

      {isExpanded && description && (
        <div
          style={{
            padding: 'var(--spacing-md)',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-panel)',
            fontSize: '0.95rem',
            lineHeight: 1.5,
            color: 'var(--text-secondary)',
          }}
        >
          {description}
        </div>
      )}
    </div>
  );
};

export const Actions = ({ data = [], colorTheme = null, onTrigger }) => {
  const actions = Array.isArray(data)
    ? data
    : Object.entries(data || {}).map(([id, action]) => ({ id, ...action }));

  if (actions.length === 0) {
    return (
      <div style={{ color: 'var(--text-secondary)', padding: 'var(--spacing-sm)' }}>
        No actions available.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
      {actions.map((action, index) => (
        <ActionCard
          key={action.id ?? action.name ?? index}
          actionName={action.name ?? action.actionName ?? 'Unnamed Action'}
          actionType={action.type ?? action.actionType ?? null}
          costText={action.usage ?? action.costText ?? null}
          description={action.description ?? null}
          rollFormula={action.rollFormula ?? null}
          colorTheme={action.colorTheme ?? colorTheme}
          onTrigger={onTrigger}
        />
      ))}
    </div>
  );
};
