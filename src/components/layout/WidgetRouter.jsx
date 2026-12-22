import React, { useContext } from 'react';
import {
  SectionWrapper,
  CharacterTraits,
  SkillGrid,
  Inventory,
  Actions,
  Abilities,
  Spells,
  Conditions,
  Notes,
  Advancement,
  Weapons,
  WealthTracker,
  SessionLootTracker,
  Companions,
} from '../../modules';
import { ModalContext } from '../../contexts/ModalContext';

const COMPONENT_REGISTRY = {
  SkillGrid,
  CharacterTraits,
  Inventory,
  Actions,
  Abilities,
  Spells,
  Conditions,
  Notes,
  Advancement,
  Weapons,
  WealthTracker,
  SessionLootTracker,
  Companions,
};

/**
 * Resolves a tab widget configuration object into its corresponding UI module,
 * applying optional data filters and collapsible SectionWrapper framing.
 *
 * @param {Object} props
 * @param {Object} props.widget - Widget config entry from systemConfig.tabs[].widgets.
 * @param {Object} props.characterData - Live character save state.
 * @param {Object} props.systemConfig - Active system configuration.
 * @param {Object} props.widgetCallbacks - Memoized action callbacks from useCharacterActions.
 */
export const WidgetRouter = ({
  colorTheme,
  widget,
  characterData,
  systemConfig,
  uiData,
  widgetCallbacks = {},
}) => {
  const { openDiceTray } = useContext(ModalContext) || {};
  const Component = COMPONENT_REGISTRY[widget.type];

  if (!Component) {
    return (
      <div style={{ color: 'var(--color-debuff, #e53935)' }}>
        Unknown widget type: {widget.type}
      </div>
    );
  }

  let widgetData = uiData?.computedData?.[widget.dataSource] ?? characterData?.[widget.dataSource];

  if (widget.filter && Array.isArray(widgetData)) {
    widgetData = widgetData.filter((item) =>
      Object.entries(widget.filter).every(([key, expected]) => {
        const actual = item?.[key];

        if (Array.isArray(expected)) {
          return expected.some((val) =>
            typeof val === 'string' && typeof actual === 'string'
              ? val.toLowerCase() === actual.toLowerCase()
              : val === actual,
          );
        }

        if (typeof expected === 'string' && typeof actual === 'string') {
          return expected.toLowerCase() === actual.toLowerCase();
        }

        return actual === expected;
      }),
    );
  }

  const handleActionTrigger = ({ actionName, rollFormula }) => {
    if (openDiceTray) {
      openDiceTray({
        title: actionName,
        formula: rollFormula,
      });
    }
  };

  const resolvedColor = widget.colorTheme || widget.props?.colorTheme || colorTheme;

  const content = (
    <Component
      colorTheme={resolvedColor}
      data={widgetData}
      characterData={characterData}
      systemConfig={uiData?.systemConfig || systemConfig}
      uiData={uiData}
      vaultItems={characterData?.bank || []}
      vaultWealth={characterData?.bankWealth || {}}
      currencies={systemConfig?.wealth?.currencies}
      onTrigger={handleActionTrigger}
      {...(widget.props || {})}
      {...widgetCallbacks}
    />
  );

  if (widget.wrapper) {
    return (
      <SectionWrapper
        title={widget.wrapper.title}
        defaultExpanded={widget.wrapper.defaultExpanded ?? true}
        colorTheme={resolvedColor}
      >
        {content}
      </SectionWrapper>
    );
  }

  return content;
};
