import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Modal } from '../../components/modal/Modal';
import { Button } from '../../components/forms/Button';

// --- Styled Components ---
const ToggleSwitchRow = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  font-size: 1rem;
  padding: ${({ theme }) => theme.spacing.sm} 0;
  color: ${({ theme }) => theme.colors.primary};
  font-weight: bold;

  /* Hide the default checkbox */
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  /* The slider track */
  .slider {
    position: relative;
    width: 44px;
    height: 24px;
    background-color: ${({ theme }) => theme.colors.border};
    border-radius: 9999px;
    transition: background-color 0.2s ease-in-out;
  }

  /* The slider knob */
  .slider:before {
    content: '';
    position: absolute;
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    border-radius: 50%;
    transition: transform 0.2s ease-in-out;
  }

  /* Checked state styles */
  input:checked + .slider {
    background-color: ${({ theme }) => theme.colors.primary};
  }

  input:checked + .slider:before {
    transform: translateX(20px);
  }
`;

const ModalWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const SectionTitle = styled.h3`
  margin: 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.primary};
`;

const OptionRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const Select = styled.select`
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  flex-grow: 1;
`;

// --- Delivery Table ---
const DeliveryTableWrapper = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
`;

const DeliveryTable = styled.table`
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    padding: ${({ theme }) => theme.spacing.sm};
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }

  th {
    background-color: ${({ theme }) => theme.colors.surface};
    font-size: 0.9em;
  }

  tr {
    cursor: pointer;
    &:hover {
      background-color: ${({ theme }) => theme.colors.surface};
    }
  }

  input[type='radio'] {
    width: 20px;
    height: 20px;
  }
`;

const StepperContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};

  button {
    width: 40px;
    height: 40px;
    font-size: 1.5rem;
    padding: 0;
    line-height: 1;
    flex-shrink: 0;
  }

  span {
    font-size: 1.25em;
    font-weight: bold;
    min-width: 20px;
    text-align: center;
  }
`;

// --- TotalDisplay ---
const TotalDisplay = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: 4px;

  /* Use Grid for 3 columns */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`;

const TotalBox = styled.div`
  text-align: center;

  h4 {
    margin: 0 0 8px 0;
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 1em;
  }

  strong {
    font-size: 2.5em;
    color: ${({ theme, $isInvalid }) => ($isInvalid ? theme.colors.danger : theme.colors.primary)};
  }
`;

const ErrorMessage = styled.p`
  margin: 8px 0 0 0;
  font-size: 0.9em;
  color: ${({ theme }) => theme.colors.danger};
  text-align: center;
  grid-column: 1 / -1; /* Span both columns */
`;

// --- (NumberStepper component is unchanged) ---
const NumberStepper = ({ label, value, onIncrement, onDecrement, min = 0 }) => (
  <OptionRow>
    <label>{label}</label>
    <StepperContainer>
      <Button className='secondary' onClick={onDecrement} disabled={value <= min}>
        -
      </Button>
      <span>{value}</span>
      <Button className='secondary' onClick={onIncrement}>
        +
      </Button>
    </StepperContainer>
  </OptionRow>
);

// --- Helper function to parse cost ---
const parseModCost = (costString) => {
  if (!costString || costString === 'N/A') return 0;
  const match = costString.match(/\+(\d+)/); // Finds the first "+Number"
  return match ? parseInt(match[1], 10) : 0;
};

// This new helper parses the base size and mod step from the reference tables
const _parseDeliverySize = (deliveryRow, allDeliveryDescriptions) => {
  const descRow = allDeliveryDescriptions.find((d) => d.Delivery === deliveryRow.Delivery);
  if (!descRow) {
    return { baseSize: 0, unit: '', modStep: 0, display: 'N/A' };
  }

  const desc = descRow.Description;
  const modDesc = deliveryRow['Modification Cost'];

  let baseSize = 0,
    unit = 'Target(s)',
    modStep = 0,
    display = '1 Target';

  const sizeMatch = desc.match(/(\d+)-foot(?:-radius|-square|-long)?/);
  if (sizeMatch) {
    baseSize = parseInt(sizeMatch[1]);
    if (desc.includes('radius')) unit = 'ft radius';
    else if (desc.includes('square')) unit = 'ft square';
    else if (desc.includes('long')) unit = 'ft line';
    else if (desc.includes('cone')) unit = 'ft cone';
    else unit = 'ft';
    display = `${baseSize} ${unit}`;
  } else if (desc.includes('Target') || desc.includes('Weapon')) {
    baseSize = 1;
    unit = 'Target(s)';
    display = '1 Target';
  } else {
    display = 'N/A'; // For things like Glyph
  }

  const modMatch = modDesc.match(/\+(\d+)\s*(?:per)?\s*\+(\d+)\s*(ft|Target|foot-cube)/);
  if (modMatch) {
    modStep = parseInt(modMatch[2]);
  } else if (modDesc.includes('additional Target')) {
    modStep = 1;
  }

  return { baseSize, unit, modStep, display };
};

// --- Main Modal Component ---

export const SpellCastingModal = ({
  isOpen,
  onClose,
  onCast,
  character,
  systemConfig,
  calculations,
  setCharacter,
}) => {
  // 1. Get data from config
  const spellCastingData = systemConfig.referenceData?.spellCasting?.items || [];
  const allDeliveryDescriptions =
    spellCastingData.find((i) => i.label.includes('Delivery Descriptions'))?.rows || [];
  const abilities = character.abilities || [];
  const hasSculptSpell = useMemo(
    () => abilities.some((ab) => ab.name === 'Sculpt Spell'),
    [abilities]
  );
  const hasArchwizard = useMemo(
    () => abilities.some((ab) => ab.name === 'Archwizard'),
    [abilities]
  );
  // 2. Add parsed cost AND size info to delivery options
  const deliveryOptions = useMemo(
    () =>
      (spellCastingData.find((i) => i.label.includes('Delivery Costs'))?.rows || []).map((d) => ({
        ...d,
        modCost: parseModCost(d['Modification Cost']),
        sizeInfo: _parseDeliverySize(d, allDeliveryDescriptions),
      })),
    [spellCastingData, allDeliveryDescriptions]
  );

  if (deliveryOptions.length === 0) {
    return (
      <Modal isOpen={isOpen} onClose={onClose}>
        <div style={{ padding: '24px', textAlign: 'center' }}>
          <h3>Spellcasting Not Configured</h3>
          <p>
            The current system configuration does not have the required "spellCasting" reference
            data.
          </p>
          <Button onClick={onClose}>Close</Button>
        </div>
      </Modal>
    );
  }

  // 3. State for user selections
  const [intent, setIntent] = useState('Effect Only');
  const [delivery, setDelivery] = useState(deliveryOptions[0] || {});
  const [addedDamage, setAddedDamage] = useState(0);
  const [modifications, setModifications] = useState(0);
  const [lineModifications, setLineModifications] = useState(0);
  const [isOvercharged, setIsOvercharged] = useState(false);

  // 4. Calculate costs
  const maxManaPerCast = calculations.calculateTabExtra('maxManaPerCast', character, systemConfig);
  const currentMana = character.resources.mp?.current || 0;
  const isLevel10Sorcerer = useMemo(() => {
    return character.header.class === 'Sorcerer' && parseInt(character.header.level, 10) >= 10;
  }, [character.header.class, character.header.level]);

  const totalCost = useMemo(() => {
    let cost = 0;
    if (intent === 'Both') cost += 1;
    let deliveryCost = delivery['Base Cost Inc.'] || 0;
    cost += addedDamage;

    // Calculate modification costs
    let baseModCost = modifications * (delivery.modCost || 0);
    const costMultiplier = Math.pow(2, lineModifications);
    deliveryCost += baseModCost;

    if (hasArchwizard) {
      deliveryCost -= 2;
    } else if (hasSculptSpell) {
      deliveryCost -= 1;
    }
    deliveryCost = Math.max(0, deliveryCost);
    cost += deliveryCost;
    cost *= costMultiplier;

    return cost;
  }, [intent, delivery, addedDamage, modifications, lineModifications]);

  const totalDamage = useMemo(() => {
    if (intent === 'Effect Only') return 0;
    return 1 + addedDamage;
  }, [intent, addedDamage]);

  const hasSpellSlinger = useMemo(
    () => (character.abilities || []).some((ab) => ab.name === 'Spell-Slinger'),
    [character.abilities]
  );
  const damageDie = hasSpellSlinger ? 'd8' : 'd6';

  // 5. Calculate Modified Total Size
  const modifiedTotalSize = useMemo(() => {
    const { baseSize = 0, unit = '', modStep = 0 } = delivery.sizeInfo || {};
    if (modStep === 0 && baseSize === 0) return 'N/A';

    const totalLength = baseSize + modifications * modStep;
    let sizeString = `${totalLength} ${unit}`;

    // Add Line modification string
    if (delivery.Delivery === 'Line' && lineModifications > 0) {
      const newWidth = 5 + lineModifications * 5;
      const newHeight = 10 + lineModifications * 10;
      sizeString += ` (x ${newWidth}ft W OR ${newHeight}ft H)`;
    }

    return sizeString;
  }, [delivery, modifications, lineModifications]);

  // 6. Validation
  const isOverMaxPerCast = totalCost > maxManaPerCast && !isOvercharged;
  const isOverCurrentMana = totalCost > currentMana;
  // Can cast if NOT over current mana AND (within max OR overcharging)
  const canCast = !isOverCurrentMana && (!isOverMaxPerCast || isOvercharged);

  // 7. Handlers
  const handleDeliveryChange = (selectedDelivery) => {
    setDelivery(selectedDelivery);
    if (selectedDelivery.Delivery !== 'Line') {
      setLineModifications(0);
    }
    // Reset overcharge when settings change
    setIsOvercharged(false);
  };

  // Simple state handlers
  const handleIntentChange = (e) => {
    setIntent(e.target.value);
    setIsOvercharged(false);
  };
  const handleDmgInc = () => {
    setAddedDamage((v) => v + 1);
    setIsOvercharged(false);
  };
  const handleDmgDec = () => {
    setAddedDamage((v) => v - 1);
    setIsOvercharged(false);
  };
  const handleModInc = () => {
    setModifications((v) => v + 1);
    setIsOvercharged(false);
  };
  const handleModDec = () => {
    setModifications((v) => v - 1);
    setIsOvercharged(false);
  };
  const handleLineInc = () => {
    setLineModifications((v) => v + 1);
    setIsOvercharged(false);
  };
  const handleLineDec = () => {
    setLineModifications((v) => v - 1);
    setIsOvercharged(false);
  };

  const handleCastClick = () => {
    if (!canCast) return;
    // Pass 'isOvercharged' to the handler
    onCast(totalCost, isOvercharged);
    onClose();
  };

  // 7. Determine button text
  const castButtonText = isOvercharged
    ? `Cast & Gain 2 Fatigue (${totalCost} Mana)`
    : `Cast Spell & Spend ${totalCost} Mana`;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalWrapper>
        <SectionTitle>Cast a Spell</SectionTitle>

        <Section>
          <OptionRow>
            <label>Intent</label>
            <Select value={intent} onChange={handleIntentChange}>
              <option value='Damage Only'>Damage Only (0 Mana)</option>
              <option value='Effect Only'>Effect Only (0 Mana)</option>
              <option value='Both'>Both (1 Mana)</option>
            </Select>
          </OptionRow>

          <DeliveryTableWrapper>
            <DeliveryTable>
              <thead>
                <tr>
                  <th></th>
                  <th>Delivery</th>
                  <th>Base Cost</th>
                  <th>Base Size</th>
                  <th>Modification</th>
                </tr>
              </thead>
              <tbody>
                {deliveryOptions.map((d) => (
                  <tr key={d.Delivery} onClick={() => handleDeliveryChange(d)}>
                    <td>
                      <input
                        type='radio'
                        name='delivery'
                        checked={delivery.Delivery === d.Delivery}
                        onChange={() => handleDeliveryChange(d)}
                      />
                    </td>
                    <td>{d.Delivery}</td>
                    <td>+{d['Base Cost Inc.']}</td>
                    <td>{d.sizeInfo.display}</td>
                    <td>{d['Modification Cost']}</td>
                  </tr>
                ))}
              </tbody>
            </DeliveryTable>
          </DeliveryTableWrapper>

          <NumberStepper
            label={`Additional Damage (+${damageDie})`}
            value={addedDamage}
            onIncrement={handleDmgInc}
            onDecrement={handleDmgDec}
          />

          <NumberStepper
            label='Delivery Modifications'
            value={modifications}
            onIncrement={handleModInc}
            onDecrement={handleModDec}
          />

          {delivery.Delivery === 'Line' && (
            <NumberStepper
              label='Widen/Heighten (Doubles Cost)'
              value={lineModifications}
              onIncrement={handleLineInc}
              onDecrement={handleLineDec}
            />
          )}
        </Section>

        <TotalDisplay $isInvalid={!canCast}>
          <TotalBox $isInvalid={!canCast}>
            <h4>Total Mana Cost</h4>
            <strong>{totalCost}</strong>
          </TotalBox>
          <TotalBox>
            <h4>Total Damage</h4>
            <strong>
              {totalDamage}
              {damageDie}
            </strong>
          </TotalBox>
          {/* NEW: Total Size Box */}
          <TotalBox>
            <h4>Modified Size</h4>
            <strong>{modifiedTotalSize}</strong>
          </TotalBox>

          {isOverMaxPerCast && (
            <ErrorMessage>Exceeds Max Mana per Cast ({maxManaPerCast})</ErrorMessage>
          )}
          {isOverCurrentMana && (
            <ErrorMessage>Not enough current Mana ({currentMana})</ErrorMessage>
          )}
        </TotalDisplay>
        {isLevel10Sorcerer && isOverMaxPerCast && !isOverCurrentMana && (
          <ToggleSwitchRow>
            <span>Overcharge (Ignore Max / Cast)</span>
            <input
              type='checkbox'
              checked={isOvercharged}
              onChange={(e) => setIsOvercharged(e.target.checked)}
            />
            <span className='slider'></span>
          </ToggleSwitchRow>
        )}

        <Button onClick={handleCastClick} disabled={!canCast}>
          {castButtonText}
        </Button>
      </ModalWrapper>
    </Modal>
  );
};
