import React, { useEffect, useMemo, useState } from 'react';
import { FiCheckCircle, FiX, FiXCircle } from 'react-icons/fi';
import { rollDie } from '../../utils/diceRoller';
import {
  calculateTotalBaseValue,
  parseCostToBase,
  formatBaseToCoins,
} from '../../utils/currencyUtils';

const parseHitDieSides = (hitDieStr = '1d6') => {
  const match = String(hitDieStr || '1d6').match(/d(\d+)/i);
  return match ? Number(match[1]) : 6;
};

const getWeaponDieSides = (damageStr = '') => {
  const match = String(damageStr || '').match(/d(\d+)/i);
  return match ? Number(match[1]) : 0;
};

const getHitDieTier = (sides) => {
  if (sides <= 4) return 'd4';
  if (sides <= 6) return 'd6';
  return 'd8+';
};

export const DowntimeModal = ({
  isOpen,
  config = {},
  characterData = {},
  uiData = {},
  systemConfig = {},
  currencies = [],
  colorTheme = 'var(--theme-color)',
  onClose,
  onConfirm,
}) => {
  const categories = useMemo(() => config?.categories || [], [config]);
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || 'spiritualism');
  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [selectedStat, setSelectedStat] = useState('wis');
  const [waiveCost, setWaiveCost] = useState(false);
  const [showAllOptions, setShowAllOptions] = useState(false);
  const [rollResult, setRollResult] = useState(null); // { dieRoll, mod, total, dc, passed, statLabel }
  const [manualOutcome, setManualOutcome] = useState(null); // 'pass' | 'fail' | null
  const [errorMsg, setErrorMsg] = useState('');

  // Mechanical sub-choices
  const [conditionKey, setConditionKey] = useState('');
  const [rerollAbilityId, setRerollAbilityId] = useState('');
  const [rumorTarget, setRumorTarget] = useState('');
  const [rumorDirection, setRumorDirection] = useState('decrease');
  const [weaponName, setWeaponName] = useState('');
  const [splitChoice, setSplitChoice] = useState('hit');
  const [equipmentKind, setEquipmentKind] = useState('weapon');
  const [equipmentName, setEquipmentName] = useState('');
  const [spellId, setSpellId] = useState('');
  const [addSpellId, setAddSpellId] = useState('');
  const [potionName, setPotionName] = useState('');

  const refData = useMemo(() => systemConfig?.referenceData || {}, [systemConfig?.referenceData]);
  const className = String(characterData?.descriptors?.class || '').trim();
  const classDef = useMemo(
    () =>
      (refData.classes || []).find((c) => c.name.toLowerCase() === className.toLowerCase()) || null,
    [refData.classes, className],
  );

  const hitDieSides = parseHitDieSides(classDef?.hitDie || '1d6');
  const pcHitDieTier = getHitDieTier(hitDieSides);
  const castingStat = String(classDef?.castingStat || classDef?.spellcastingStat || '')
    .trim()
    .toLowerCase();

  const statMods = useMemo(() => {
    const map = {};
    (uiData?.attributes || []).forEach((attr) => {
      const parsed = parseInt(String(attr.modifier ?? '0').replace(/[^0-9-]/g, ''), 10);
      map[attr.id] = Number.isFinite(parsed) ? parsed : 0;
    });
    return map;
  }, [uiData?.attributes]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCatId) || categories[0] || null,
    [categories, selectedCatId],
  );

  const visibleActivities = useMemo(() => {
    const list = activeCategory?.activities || [];
    if (showAllOptions) return list;

    return list.filter((act) => {
      if (act.hitDieTier && act.hitDieTier !== pcHitDieTier) return false;
      if (Array.isArray(act.casterStats) && act.casterStats.length > 0) {
        if (!castingStat) return false;
        return act.casterStats.includes(castingStat);
      }
      return true;
    });
  }, [activeCategory, showAllOptions, pcHitDieTier, castingStat]);

  const selectedActivity = useMemo(
    () =>
      visibleActivities.find((a) => a.id === selectedActivityId) || visibleActivities[0] || null,
    [visibleActivities, selectedActivityId],
  );

  const failureCount = Number(characterData?.downtimeFailures?.[selectedActivity?.id]) || 0;
  const dcStepDown = Number(config?.dcStepDown) || 3;
  const minDc = Number(config?.minDc) || 9;
  const baseDc = Number(selectedActivity?.dc) || 12;
  const effectiveDc = Math.max(minDc, baseDc - failureCount * dcStepDown);

  const costGp = waiveCost ? 0 : Math.max(0, Number(selectedActivity?.costGp) || 0);
  const totalWealthBase = useMemo(() => {
    const carried = calculateTotalBaseValue(characterData?.wealth || {}, currencies);
    const stash = calculateTotalBaseValue(characterData?.bankWealth || {}, currencies);
    return carried + stash;
  }, [characterData?.wealth, characterData?.bankWealth, currencies]);
  const costBase = parseCostToBase(`${costGp} gp`, currencies);
  const canAfford = costGp === 0 || totalWealthBase >= costBase;

  const activeStatKey = useMemo(() => {
    if (!selectedActivity) return 'wis';
    if (Array.isArray(selectedActivity.allowedStats)) {
      return selectedActivity.allowedStats.includes(selectedStat)
        ? selectedStat
        : selectedActivity.allowedStats[0];
    }
    if (selectedActivity.stat === 'cast') {
      return castingStat || 'int';
    }
    return selectedActivity.stat || 'wis';
  }, [selectedActivity, selectedStat, castingStat]);

  const activeMod = statMods[activeStatKey] ?? 0;

  // Owned weapons & catalog helpers
  const ownedWeapons = useMemo(
    () =>
      (characterData?.inventory || []).filter(
        (it) => String(it.category || '').toLowerCase() === 'weapon',
      ),
    [characterData?.inventory],
  );
  const trainingLog = useMemo(
    () => characterData?.martialTrainingLog || {},
    [characterData?.martialTrainingLog],
  );

  const activeConditions = useMemo(
    () => Object.entries(characterData?.conditions || {}),
    [characterData?.conditions],
  );

  const eligibleSpells = useMemo(() => {
    const maxTier = Number(selectedActivity?.maxSpellTier) || 5;
    return (characterData?.spells || []).filter((sp) => (Number(sp.level) || 1) <= maxTier);
  }, [characterData?.spells, selectedActivity?.maxSpellTier]);

  const existingWandSpells = useMemo(() => {
    const set = new Set();
    (characterData?.inventory || []).forEach((it) => {
      if (it.craftedWandSpell) set.add(String(it.craftedWandSpell).toLowerCase());
      else if (
        String(it.name || '')
          .toLowerCase()
          .startsWith('wand of ')
      ) {
        set.add(
          String(it.name)
            .toLowerCase()
            .replace(/^wand of\s+/, '')
            .trim(),
        );
      }
    });
    return set;
  }, [characterData?.inventory]);

  const tradeTargetSpells = useMemo(() => {
    const current = (characterData?.spells || []).find((s) => s.id === spellId);
    if (!current) return [];
    const targetTier = Number(current.level) || 1;
    const ownedNames = new Set(
      (characterData?.spells || []).map((s) => String(s.name || '').toLowerCase()),
    );
    return (refData.spells || []).filter(
      (s) => Number(s.level) === targetTier && !ownedNames.has(String(s.name || '').toLowerCase()),
    );
  }, [characterData?.spells, spellId, refData.spells]);

  const proficiencySummary = useMemo(() => {
    const normalize = (raw) =>
      (Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : [])
        .map((s) =>
          String(s || '')
            .trim()
            .toLowerCase(),
        )
        .filter((s) => s && s !== 'none');

    const weapons = new Set(normalize(classDef?.weaponsAllowed));
    const armor = new Set(normalize(classDef?.armorAllowed));

    (characterData?.abilities || []).forEach((ab) => {
      if (ab.isActive === false) return;
      normalize(ab.grantsWeapons).forEach((w) => weapons.add(w));
      normalize(ab.grantsArmor).forEach((a) => armor.add(a));
      normalize(ab.grantProficiency?.weapons).forEach((w) => weapons.add(w));
      normalize(ab.grantProficiency?.armor).forEach((a) => armor.add(a));
    });

    const hasAllWeapons = [...weapons].some((w) => w.includes('all weapons') || w === 'all');
    const hasAllArmor = [...armor].some((a) => a.includes('all armor'));
    const hasShields = [...armor].some((a) => a.includes('shield'));

    return { weapons, armor, hasAllWeapons, hasAllArmor, hasShields };
  }, [classDef, characterData?.abilities]);

  const isWeaponProficient = (weaponName) => {
    if (proficiencySummary.hasAllWeapons) return true;
    const norm = String(weaponName || '')
      .trim()
      .toLowerCase();
    return [...proficiencySummary.weapons].some(
      (allowed) => norm === allowed || norm.includes(allowed),
    );
  };

  const isArmorProficient = (armorItem) => {
    if (!armorItem) return false;
    const norm = String(armorItem.name || '')
      .trim()
      .toLowerCase();
    const isShield =
      norm.includes('shield') ||
      (Array.isArray(armorItem.properties) && armorItem.properties.includes('Carried'));
    if (isShield && proficiencySummary.hasShields) return true;
    if (proficiencySummary.hasAllArmor && !isShield) return true;
    return [...proficiencySummary.armor].some(
      (allowed) => norm === allowed || norm.includes(allowed),
    );
  };

  const catalogWeaponsFiltered = useMemo(() => {
    const maxSides = Number(selectedActivity?.maxDieSides) || 12;
    return (refData.weapons || []).filter((w) => {
      const sides = getWeaponDieSides(w.damage);
      const withinDieLimit = sides === 0 || sides <= maxSides;
      return withinDieLimit && !isWeaponProficient(w.name);
    });
  }, [refData.weapons, selectedActivity?.maxDieSides, proficiencySummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const catalogArmorFiltered = useMemo(() => {
    const allArmor = (refData.armor || []).filter(
      (a) =>
        !String(a.name || '')
          .toLowerCase()
          .includes('mithral'),
    );
    const unproficient = allArmor.filter((a) => !isArmorProficient(a));

    // For d6 Martial Training ("next step up in armor"), restrict to the lowest AC tier above current
    if (selectedActivity?.hitDieTier === 'd6') {
      const bodyUnprof = unproficient
        .filter((a) => a.baseAc !== null && a.baseAc !== undefined)
        .sort((a, b) => Number(a.baseAc) - Number(b.baseAc));
      const shieldsUnprof = unproficient.filter((a) => a.baseAc === null || a.baseAc === undefined);
      if (bodyUnprof.length > 0) {
        const nextBaseAc = Number(bodyUnprof[0].baseAc);
        const nextBodyStep = bodyUnprof.filter((a) => Number(a.baseAc) === nextBaseAc);
        return [...nextBodyStep, ...shieldsUnprof];
      }
      return shieldsUnprof;
    }

    return unproficient;
  }, [refData.armor, selectedActivity?.hitDieTier, proficiencySummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const priorTalents = useMemo(() => {
    return (characterData?.abilities || []).filter((ab) => {
      if (ab.isForced) return false;
      const isTalentSlot = Boolean(ab.slotKey && /talent/i.test(String(ab.slotKey)));
      const isTalentCat = String(ab.category || '').toLowerCase() === 'class talent';
      return isTalentSlot || isTalentCat;
    });
  }, [characterData?.abilities]);

  useEffect(() => {
    if (!isOpen) return;
    setRollResult(null);
    setManualOutcome(null);
    setErrorMsg('');
    setWaiveCost(false);
    setSelectedCatId(categories[0]?.id || 'spiritualism');
    setSelectedActivityId('');
  }, [isOpen, categories]);

  useEffect(() => {
    setRollResult(null);
    setManualOutcome(null);
    setErrorMsg('');
    if (selectedActivity?.potionOptions?.length > 0) {
      setPotionName(selectedActivity.potionOptions[0]);
    }
    if (selectedActivity?.effectType === 'reroll_talent') {
      setRerollAbilityId(priorTalents[0]?.id || '');
    }
    if (
      selectedActivity?.effectType === 'weapon_training_split' ||
      selectedActivity?.effectType === 'weapon_training_both' ||
      selectedActivity?.effectType === 'weapon_die_upgrade'
    ) {
      setWeaponName(ownedWeapons[0]?.name || '');
    }
    if (selectedActivity?.effectType === 'remove_condition') {
      setConditionKey(activeConditions[0]?.[0] || '');
    }
    if (
      selectedActivity?.effectType === 'create_scroll' ||
      selectedActivity?.effectType === 'create_wand' ||
      selectedActivity?.effectType === 'trade_spell'
    ) {
      setSpellId(eligibleSpells[0]?.id || '');
    }
  }, [selectedActivity?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  const isPassed = rollResult ? rollResult.passed : manualOutcome === 'pass';
  const hasResolution = Boolean(rollResult) || manualOutcome !== null;

  const handleRollCheck = () => {
    const dieRoll = rollDie(20);
    const total = dieRoll + activeMod;
    setManualOutcome(null);
    setRollResult({
      dieRoll,
      mod: activeMod,
      total,
      dc: effectiveDc,
      passed: total >= effectiveDc,
      statLabel: activeStatKey,
    });
    setErrorMsg('');
  };

  const handleManualResult = (result) => {
    setRollResult(null);
    setManualOutcome(result);
    setErrorMsg('');
  };

  const validateChoices = () => {
    if (!selectedActivity || !isPassed) return true;
    const type = selectedActivity.effectType;

    if (type === 'weapon_training_split' && weaponName) {
      const log = trainingLog[weaponName.toLowerCase()] || {};
      if (
        (splitChoice === 'hit' && log.hit >= 1) ||
        (splitChoice === 'damage' && log.damage >= 1)
      ) {
        setErrorMsg(
          `Limit reached: ${weaponName} already has +1 ${splitChoice} from downtime training.`,
        );
        return false;
      }
    }

    if (type === 'weapon_training_both' && weaponName) {
      const log = trainingLog[weaponName.toLowerCase()] || {};
      if ((log.hit || 0) >= 1 && (log.damage || 0) >= 1) {
        setErrorMsg(`Limit reached: ${weaponName} has already received +1 hit & damage training.`);
        return false;
      }
    }

    if (type === 'weapon_die_upgrade' && weaponName) {
      const log = trainingLog[weaponName.toLowerCase()] || {};
      if ((log.dieUpgrades || 0) >= (selectedActivity.maxUpgrades || 2)) {
        setErrorMsg(`Limit reached: ${weaponName} has already been upgraded twice.`);
        return false;
      }
    }

    if (type === 'create_wand' && spellId) {
      const sp = (characterData?.spells || []).find((s) => s.id === spellId);
      if (sp && existingWandSpells.has(String(sp.name || '').toLowerCase())) {
        setErrorMsg(
          `You already own a Wand of ${sp.name}. Wait until it breaks before crafting another.`,
        );
        return false;
      }
    }

    return true;
  };

  const handleApply = () => {
    if (!selectedActivity || !hasResolution) return;
    if (!canAfford) {
      setErrorMsg(`Insufficient funds (${costGp} gp required).`);
      return;
    }
    if (!validateChoices()) return;

    const ok = onConfirm?.({
      activity: selectedActivity,
      categoryLabel: activeCategory?.label || 'Downtime',
      passed: isPassed,
      rollDetails: rollResult,
      waiveCost,
      choices: {
        conditionKey,
        rumorTarget,
        rumorDirection,
        weaponName,
        splitChoice,
        equipmentKind,
        equipmentName,
        spellId,
        addSpellId,
        potionName,
        rerollAbilityId,
      },
    });

    if (ok === false) {
      setErrorMsg('Could not apply downtime activity (check available funds).');
      return;
    }
    onClose?.();
  };

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.68)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2400,
      padding: 'var(--spacing-md)',
    },
    card: {
      backgroundColor: 'var(--bg-panel)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      width: '100%',
      maxWidth: '680px',
      maxHeight: '88vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    header: {
      padding: 'var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '10px',
    },
    body: {
      padding: 'var(--spacing-md)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    tabRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
    },
    tabBtn: (active) => ({
      padding: '6px 12px',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: active ? colorTheme : 'var(--bg-surface)',
      color: active ? '#fff' : 'var(--text-primary)',
      fontWeight: active ? 700 : 500,
      fontSize: '0.84rem',
      cursor: 'pointer',
    }),
    box: {
      padding: '10px 12px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '7px 10px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.88rem',
    },
    btn: (bg = 'var(--bg-surface)', color = 'var(--text-primary)') => ({
      padding: '7px 12px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: bg,
      color,
      fontWeight: 700,
      fontSize: '0.84rem',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    }),
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.card} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>
              {config?.modalTitle || 'Downtime Activity'}
            </h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
              {className || 'Class'} ({classDef?.hitDie || '1d6'} / {pcHitDieTier})
              {castingStat ? ` • Caster: ${castingStat.toUpperCase()}` : ' • Non-Caster'}
              {' • '}
              Wealth: {formatBaseToCoins(totalWealthBase, currencies) || '0 gp'}
            </div>
          </div>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close Downtime Modal'
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        <div style={styles.body}>
          {/* Category Tabs */}
          <div style={styles.tabRow}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type='button'
                onClick={() => {
                  setSelectedCatId(cat.id);
                  setSelectedActivityId('');
                }}
                style={styles.tabBtn(cat.id === activeCategory?.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {activeCategory?.description && (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {activeCategory.description}
            </div>
          )}

          {/* Eligibility Toggle for Martial/Magical */}
          {(selectedCatId === 'martial_training' || selectedCatId === 'magical_research') && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type='checkbox'
                checked={showAllOptions}
                onChange={(e) => setShowAllOptions(e.target.checked)}
              />
              Show all options (override Hit Die / caster stat filter)
            </label>
          )}

          {/* Activity Selection */}
          {visibleActivities.length === 0 ? (
            <div style={{ ...styles.box, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
              No activities match your current class Hit Die or spellcasting stat. Toggle
              &ldquo;Show all options&rdquo; above if the GM permits it.
            </div>
          ) : (
            <div style={styles.box}>
              <label
                style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}
              >
                Select Activity
              </label>
              <select
                value={selectedActivity?.id || ''}
                onChange={(e) => setSelectedActivityId(e.target.value)}
                style={styles.input}
              >
                {visibleActivities.map((act) => {
                  const fails = Number(characterData?.downtimeFailures?.[act.id]) || 0;
                  const effDc = Math.max(minDc, (Number(act.dc) || 12) - fails * dcStepDown);
                  return (
                    <option key={act.id} value={act.id}>
                      DC {effDc}
                      {fails > 0 ? ` (was ${act.dc})` : ''} — {act.label}
                    </option>
                  );
                })}
              </select>

              {selectedActivity && (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '4px',
                      alignItems: 'center',
                    }}
                  >
                    <strong style={{ color: colorTheme }}>Effective DC: {effectiveDc}</strong>
                    {failureCount > 0 && (
                      <span
                        style={{
                          fontSize: '0.76rem',
                          color: 'var(--color-buff, #27ae60)',
                          fontWeight: 700,
                        }}
                      >
                        (-{failureCount * dcStepDown} from {failureCount} prior fail
                        {failureCount > 1 ? 's' : ''})
                      </span>
                    )}
                    <span style={{ fontSize: '0.78rem' }}>
                      Cost: {selectedActivity.costGp > 0 ? `${selectedActivity.costGp} gp` : 'Free'}
                    </span>
                  </div>
                  <div>{selectedActivity.description}</div>
                </div>
              )}

              {selectedActivity?.costGp > 0 && (
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type='checkbox'
                    checked={waiveCost}
                    onChange={(e) => setWaiveCost(e.target.checked)}
                  />
                  Waive {selectedActivity.costGp} gp cost (GM override)
                </label>
              )}
            </div>
          )}

          {/* Check Resolution: Roll or Manual Pass/Fail */}
          {selectedActivity && (
            <div style={styles.box}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '0.86rem' }}>
                    {activeStatKey.toUpperCase()} Check (
                    {activeMod >= 0 ? `+${activeMod}` : activeMod})
                  </strong>
                  {Array.isArray(selectedActivity.allowedStats) && (
                    <select
                      value={activeStatKey}
                      onChange={(e) => setSelectedStat(e.target.value)}
                      style={{ ...styles.input, width: 'auto' }}
                    >
                      {selectedActivity.allowedStats.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()} (
                          {(statMods[s] ?? 0) >= 0 ? `+${statMods[s] ?? 0}` : (statMods[s] ?? 0)})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  No luck tokens allowed
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type='button'
                  onClick={handleRollCheck}
                  style={styles.btn(colorTheme, '#fff')}
                >
                  🎲 Roll 1d20 {activeMod >= 0 ? `+ ${activeMod}` : `- ${Math.abs(activeMod)}`}
                </button>
                <button
                  type='button'
                  onClick={() => handleManualResult('pass')}
                  style={styles.btn(
                    manualOutcome === 'pass' ? 'var(--color-buff, #27ae60)' : 'var(--bg-app)',
                    manualOutcome === 'pass' ? '#fff' : 'var(--text-primary)',
                  )}
                >
                  <FiCheckCircle size={15} /> Manual Pass
                </button>
                <button
                  type='button'
                  onClick={() => handleManualResult('fail')}
                  style={styles.btn(
                    manualOutcome === 'fail' ? 'var(--color-debuff, #e53935)' : 'var(--bg-app)',
                    manualOutcome === 'fail' ? '#fff' : 'var(--text-primary)',
                  )}
                >
                  <FiXCircle size={15} /> Manual Fail
                </button>
              </div>

              {rollResult && (
                <div
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: rollResult.passed
                      ? 'var(--color-buff, #27ae60)'
                      : 'var(--color-debuff, #e53935)',
                  }}
                >
                  Rolled {rollResult.dieRoll}{' '}
                  {rollResult.mod >= 0 ? `+ ${rollResult.mod}` : `- ${Math.abs(rollResult.mod)}`} ={' '}
                  {rollResult.total} vs DC {rollResult.dc} —{' '}
                  {rollResult.passed ? 'SUCCESS' : 'FAIL'}
                </div>
              )}
              {manualOutcome && (
                <div
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color:
                      manualOutcome === 'pass'
                        ? 'var(--color-buff, #27ae60)'
                        : 'var(--color-debuff, #e53935)',
                  }}
                >
                  Manual result: {manualOutcome === 'pass' ? 'SUCCESS' : 'FAIL'}
                </div>
              )}
            </div>
          )}

          {/* Mechanical Choice Inputs (shown on Pass) */}
          {selectedActivity && isPassed && (
            <div style={styles.box}>
              <strong style={{ fontSize: '0.84rem' }}>Success Options</strong>

              {selectedActivity.effectType === 'remove_condition' && (
                <select
                  value={conditionKey}
                  onChange={(e) => setConditionKey(e.target.value)}
                  style={styles.input}
                >
                  <option value=''>— Select active curse/condition —</option>
                  {activeConditions.map(([k, val]) => (
                    <option key={k} value={k}>
                      {val?.name || k}
                    </option>
                  ))}
                </select>
              )}
              {selectedActivity.effectType === 'reroll_talent' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <select
                    value={rerollAbilityId}
                    onChange={(e) => setRerollAbilityId(e.target.value)}
                    style={styles.input}
                  >
                    <option value=''>— Select prior talent to reroll —</option>
                    {priorTalents.map((ab) => (
                      <option key={ab.id} value={ab.id}>
                        {ab.name}
                        {ab.slotKey
                          ? ` (${ab.slotKey.replace(/^lvl_(\d+)_talent_(\d+)$/, 'Lv $1 Talent')})`
                          : ''}
                      </option>
                    ))}
                  </select>
                  {priorTalents.length === 0 && (
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                      }}
                    >
                      No eligible prior class talents found to reroll.
                    </div>
                  )}
                </div>
              )}
              {selectedActivity.effectType === 'rumor' && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type='text'
                    value={rumorTarget}
                    onChange={(e) => setRumorTarget(e.target.value)}
                    placeholder='Who is the rumor about?'
                    style={{ ...styles.input, flex: 2, minWidth: '180px' }}
                  />
                  <select
                    value={rumorDirection}
                    onChange={(e) => setRumorDirection(e.target.value)}
                    style={{ ...styles.input, flex: 1 }}
                  >
                    <option value='decrease'>-1 Renown</option>
                    <option value='increase'>+1 Renown</option>
                  </select>
                </div>
              )}

              {(selectedActivity.effectType === 'weapon_training_split' ||
                selectedActivity.effectType === 'weapon_training_both' ||
                selectedActivity.effectType === 'weapon_die_upgrade') && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <select
                    value={weaponName}
                    onChange={(e) => setWeaponName(e.target.value)}
                    style={styles.input}
                  >
                    <option value=''>— Choose weapon —</option>
                    {ownedWeapons.map((w) => (
                      <option key={w.id || w.name} value={w.name}>
                        {w.name} ({w.damage || '1d6'})
                      </option>
                    ))}
                    {(refData.weapons || []).map((w) => (
                      <option key={`cat_${w.id}`} value={w.name}>
                        [Catalog] {w.name} ({w.damage || '1d6'})
                      </option>
                    ))}
                  </select>
                  {selectedActivity.effectType === 'weapon_training_split' && (
                    <select
                      value={splitChoice}
                      onChange={(e) => setSplitChoice(e.target.value)}
                      style={styles.input}
                    >
                      <option value='hit'>+1 to Hit</option>
                      <option value='damage'>+1 to Damage</option>
                    </select>
                  )}
                </div>
              )}

              {(selectedActivity.effectType === 'learn_weapon' ||
                selectedActivity.effectType === 'learn_weapon_or_armor') && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedActivity.effectType === 'learn_weapon_or_armor' && (
                    <select
                      value={equipmentKind}
                      onChange={(e) => {
                        setEquipmentKind(e.target.value);
                        setEquipmentName('');
                      }}
                      style={styles.input}
                    >
                      <option value='weapon'>Weapon (not yet proficient)</option>
                      <option value='armor'>Armor (not yet proficient)</option>
                    </select>
                  )}
                  <select
                    value={equipmentName}
                    onChange={(e) => setEquipmentName(e.target.value)}
                    style={styles.input}
                  >
                    <option value=''>— Choose {equipmentKind} —</option>
                    {(equipmentKind === 'armor'
                      ? catalogArmorFiltered
                      : catalogWeaponsFiltered
                    ).map((it) => (
                      <option key={it.id} value={it.name}>
                        {it.name} {it.damage ? `(${it.damage})` : it.acText ? `(${it.acText})` : ''}
                      </option>
                    ))}
                  </select>
                  {(equipmentKind === 'armor'
                    ? catalogArmorFiltered.length === 0
                    : catalogWeaponsFiltered.length === 0) && (
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic',
                      }}
                    >
                      No eligible unproficient {equipmentKind} available within this Hit Die tier.
                    </div>
                  )}
                </div>
              )}

              {(selectedActivity.effectType === 'create_scroll' ||
                selectedActivity.effectType === 'create_wand') && (
                <select
                  value={spellId}
                  onChange={(e) => setSpellId(e.target.value)}
                  style={styles.input}
                >
                  <option value=''>— Choose known spell (Tier ≤ 3) —</option>
                  {eligibleSpells.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      [Tier {sp.level}] {sp.name}
                    </option>
                  ))}
                </select>
              )}

              {selectedActivity.effectType === 'create_potion' && (
                <select
                  value={potionName}
                  onChange={(e) => setPotionName(e.target.value)}
                  style={styles.input}
                >
                  {(selectedActivity.potionOptions || []).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}

              {selectedActivity.effectType === 'trade_spell' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <select
                    value={spellId}
                    onChange={(e) => setSpellId(e.target.value)}
                    style={styles.input}
                  >
                    <option value=''>— Spell to replace —</option>
                    {(characterData?.spells || []).map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        [Tier {sp.level}] {sp.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={addSpellId}
                    onChange={(e) => setAddSpellId(e.target.value)}
                    style={styles.input}
                  >
                    <option value=''>— New spell (same tier) —</option>
                    {tradeTargetSpells.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        [Tier {sp.level}] {sp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(229,57,53,0.15)',
                color: 'var(--color-debuff, #e53935)',
                fontSize: '0.84rem',
                fontWeight: 700,
              }}
            >
              {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type='button' onClick={onClose} style={styles.btn()}>
              Cancel
            </button>
            <button
              type='button'
              disabled={!hasResolution || !canAfford}
              onClick={handleApply}
              style={{
                ...styles.btn(colorTheme, '#fff'),
                opacity: !hasResolution || !canAfford ? 0.5 : 1,
                cursor: !hasResolution || !canAfford ? 'not-allowed' : 'pointer',
              }}
            >
              {hasResolution
                ? `Apply ${isPassed ? 'Success' : 'Failure'}`
                : 'Roll or Select Result'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
