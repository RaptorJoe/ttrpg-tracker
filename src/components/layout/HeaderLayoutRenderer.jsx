import React from 'react';
import {
  CharacterHeader,
  AttributeCard,
  MiniStatCard,
  ResourceTracker,
  PipTracker,
  Conditions,
  SectionWrapper,
} from '../../modules';
import { WidgetRouter } from './WidgetRouter';

const CenteredHeading = ({ title }) => {
  if (!title) return null;
  return (
    <h2
      style={{
        fontSize: '1rem',
        color: 'var(--text-secondary)',
        textTransform: 'uppercase',
        marginBottom: '12px',
        textAlign: 'center',
      }}
    >
      {title}
    </h2>
  );
};

export const HeaderLayoutRenderer = ({
  sections = [],
  uiData,
  characterData,
  systemConfig,
  onUpdateHeader,
  onResourceChange,
  onTempChange,
  onSaveProficiencyToggle,
  widgetCallbacks = {},
}) => {
  if (!uiData || !Array.isArray(sections) || sections.length === 0) return null;

  const renderBlock = (block, isNestedColumn = false) => {
    switch (block.type) {
      case 'CharacterHeader':
        return (
          <CharacterHeader
            {...uiData.characterHeader}
            characterId={characterData?.characterId}
            rawDescriptors={characterData?.descriptors}
            systemConfig={systemConfig}
            onUpdateHeader={onUpdateHeader}
          />
        );

      case 'AttributeGrid': {
        if (!uiData.attributes?.length) return null;
        return (
          <>
            {block.title && (
              <div style={{ padding: '0 var(--spacing-md)', marginTop: 'var(--spacing-md)' }}>
                <h2
                  style={{
                    fontSize: '1rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  {block.title}
                </h2>
              </div>
            )}
            <div className='attribute-grid'>
              {uiData.attributes.map((attr) => (
                <div className='attribute-card-container' key={attr.id}>
                  <AttributeCard
                    {...attr}
                    onAddAttributeEffect={widgetCallbacks?.onAddAttributeEffect}
                    onRemoveAttributeEffect={widgetCallbacks?.onRemoveAttributeEffect}
                    onResetAttributeEffects={widgetCallbacks?.onResetAttributeEffects}
                  />
                </div>
              ))}
            </div>
          </>
        );
      }

      case 'StatusBar': {
        const activeSources = block.sources || ['resources', 'pipTrackers'];
        const items = [];

        activeSources.forEach((sourceKey) => {
          if (sourceKey === 'resources') {
            (uiData.resources || []).forEach((res) => {
              items.push(
                <ResourceTracker
                  key={`res_${res.id}`}
                  label={res.label}
                  currentValue={res.currentValue}
                  maxValue={res.maxValue}
                  tempValue={res.tempValue}
                  ledger={res.ledger}
                  colorTheme={res.colorTheme}
                  onValueChange={(_, delta) => onResourceChange && onResourceChange(res.id, delta)}
                  onTempChange={(_, delta) => onTempChange && onTempChange(res.id, delta)}
                />,
              );
            });
          }

          if (sourceKey === 'derivedStats') {
            (uiData.derivedStats || []).forEach((stat) => {
              items.push(
                <MiniStatCard
                  key={`stat_${stat.id}`}
                  id={stat.id}
                  name={stat.name}
                  value={stat.value}
                  icon={stat.icon}
                  colorTheme={stat.colorTheme}
                  augmentValue={stat.augmentValue}
                  augmentType={stat.augmentType}
                  ledger={stat.ledger}
                />,
              );
            });
          }

          if (sourceKey === 'pipTrackers') {
            (uiData.pipTrackers || []).forEach((tracker) => {
              items.push(
                <PipTracker
                  key={`pip_${tracker.id}`}
                  label={tracker.label}
                  currentValue={tracker.currentValue}
                  maxValue={tracker.maxValue}
                  colorTheme={tracker.colorTheme}
                  onValueChange={(_, exactValue) => {
                    if (tracker.abilityId) {
                      widgetCallbacks?.onUpdateAbilityUses?.(
                        tracker.abilityId,
                        exactValue,
                        tracker.maxValue,
                      );
                    } else if (tracker.itemId) {
                      widgetCallbacks?.onUpdateAbilityUses?.(
                        tracker.itemId,
                        exactValue,
                        tracker.maxValue,
                      );
                    } else if (onResourceChange) {
                      onResourceChange(tracker.id, exactValue - tracker.currentValue);
                    }
                  }}
                />,
              );
            });
          }
        });

        if (items.length === 0) return null;

        return (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--spacing-md)',
              padding: isNestedColumn ? 0 : 'var(--spacing-md)',
            }}
          >
            {items}
          </div>
        );
      }
      case 'Conditions': {
        const conditionData = characterData?.[block.dataSource || 'conditions'] || {};

        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isNestedColumn ? 'stretch' : 'center',
              padding: isNestedColumn ? 0 : '0 var(--spacing-md) var(--spacing-md)',
            }}
          >
            <CenteredHeading title={block.title} />
            <div style={{ width: '100%' }}>
              <Conditions data={conditionData} systemConfig={systemConfig} {...widgetCallbacks} />
            </div>
          </div>
        );
      }

      case 'DerivedStats': {
        if (!uiData.derivedStats?.length) return null;
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: isNestedColumn ? 0 : '0 var(--spacing-md) var(--spacing-md)',
            }}
          >
            <CenteredHeading title={block.title} />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--spacing-sm)',
                justifyContent: 'center',
                width: '100%',
              }}
            >
              {uiData.derivedStats.map((stat) => (
                <MiniStatCard
                  key={stat.id}
                  id={stat.id}
                  name={stat.name}
                  value={stat.value}
                  icon={stat.icon}
                  colorTheme={stat.colorTheme}
                  augmentValue={stat.augmentValue}
                  augmentType={stat.augmentType}
                  ledger={stat.ledger}
                />
              ))}
            </div>
          </div>
        );
      }

      case 'SaveGrid': {
        if (systemConfig?.systemMetadata?.usesSaves === false || !uiData.saves?.length) {
          return null;
        }
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: isNestedColumn ? 0 : '0 var(--spacing-md) var(--spacing-md)',
            }}
          >
            <CenteredHeading title={block.title} />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--spacing-sm)',
                justifyContent: 'center',
                width: '100%',
              }}
            >
              {uiData.saves.map((save) => (
                <MiniStatCard
                  key={save.id}
                  id={save.id}
                  name={save.name}
                  abbreviation={save.abbreviation}
                  value={save.value}
                  rollFormula={save.rollFormula}
                  showProficiency={true}
                  isProficient={save.isProficient}
                  augmentValue={save.augmentValue}
                  augmentType={save.augmentType}
                  ledger={save.ledger}
                  onProficiencyToggle={onSaveProficiencyToggle}
                />
              ))}
            </div>
          </div>
        );
      }

      case 'SplitGrid': {
        const renderedCols = (block.columns || [])
          .map((col) => {
            const colNode = renderBlock(col, true);
            return colNode ? <React.Fragment key={col.id}>{colNode}</React.Fragment> : null;
          })
          .filter(Boolean);

        if (renderedCols.length === 0) return null;

        return (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              paddingTop: 0,
            }}
          >
            {renderedCols}
          </div>
        );
      }

      default:
        return (
          <div style={{ padding: isNestedColumn ? 0 : '0 var(--spacing-md)' }}>
            <WidgetRouter
              widget={block}
              characterData={characterData}
              systemConfig={systemConfig}
              uiData={uiData}
              widgetCallbacks={widgetCallbacks}
            />
          </div>
        );
    }
  };

  return (
    <>
      {sections.map((section) => {
        const body = renderBlock(section, false);
        if (!body) return null;

        if (section.wrapper) {
          return (
            <div key={section.id} style={{ padding: '0 var(--spacing-md)' }}>
              <SectionWrapper
                title={section.wrapper.title}
                defaultExpanded={section.wrapper.defaultExpanded ?? true}
              >
                {body}
              </SectionWrapper>
            </div>
          );
        }

        return <React.Fragment key={section.id}>{body}</React.Fragment>;
      })}
    </>
  );
};
