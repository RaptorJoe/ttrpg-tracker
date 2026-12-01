/**
 * Detects whether a Firestore/localStorage record uses the legacy v1 save schema.
 *
 * @param {Object} record - Raw document object from Firestore or localStorage.
 * @returns {boolean}
 */
export const isLegacyCharacterRecord = (record) => {
  if (!record || typeof record !== 'object') return false;
  if (record.characterData && typeof record.characterData === 'object') return true;
  if (record.systemName && !record.systemId) return true;
  if (record.header && record.attributes && !record.descriptors && !record.baseStats) {
    return true;
  }
  return false;
};

/**
 * Extracts normalized metadata from a legacy save for list display.
 *
 * @param {Object} record - Raw legacy document.
 * @param {string} [fallbackId] - Firestore doc ID fallback.
 */
export const getLegacyCharacterSummary = (record, fallbackId = '') => {
  const data = record?.characterData || record || {};
  const header = data.header || {};

  const name = header.name?.trim() || record?.characterName?.trim() || 'Unnamed Legacy Character';

  const systemRaw = record?.systemName || data.systemName || 'Legacy';
  const systemLabel = systemRaw.charAt(0).toUpperCase() + systemRaw.slice(1);

  const subtitleParts = [
    header.level ? `Lv ${header.level}` : null,
    header.ancestry || null,
    header.class || null,
  ].filter(Boolean);

  return {
    id: record?.id || fallbackId,
    name,
    systemName: systemLabel,
    subtitle: subtitleParts.join(' '),
    lastModified: record?.lastModified || null,
    rawRecord: record,
  };
};

const valOf = (field) => {
  if (field === null || field === undefined) return '';
  if (typeof field === 'object' && 'value' in field) return field.value ?? '';
  return field;
};

const formatDate = (timestamp) => {
  if (!timestamp) return 'Unknown';
  const ms =
    typeof timestamp === 'number'
      ? timestamp
      : timestamp?.toMillis
        ? timestamp.toMillis()
        : Date.parse(timestamp);
  return Number.isFinite(ms) ? new Date(ms).toLocaleDateString() : 'Unknown';
};

/**
 * Converts a legacy character save into a complete, readable Markdown sheet.
 *
 * @param {Object} record - Raw legacy document.
 * @returns {string} Formatted Markdown document.
 */
export const formatLegacyCharacterToMarkdown = (record) => {
  const data = record?.characterData || record || {};
  const header = data.header || {};
  const summary = getLegacyCharacterSummary(record);
  const lines = [];

  lines.push(`# ${summary.name}`);
  lines.push(
    `**System:** ${summary.systemName} | **Last Modified:** ${formatDate(summary.lastModified)}`,
  );
  lines.push('');

  // 1. Identity / Header
  lines.push('## Character Details');
  const headerEntries = [
    ['Ancestry', header.ancestry],
    ['Class', header.class],
    ['Level', header.level],
    ['XP', header.xp],
    ['Size', header.size],
    ['Being Type', header.beingType],
  ].filter(([, v]) => v !== undefined && v !== '');
  headerEntries.forEach(([label, val]) => lines.push(`- **${label}:** ${val}`));
  lines.push('');

  // 2. Attributes & Saves
  if (data.attributes && Object.keys(data.attributes).length > 0) {
    lines.push('## Attributes');
    const attrLabels = {
      mit: 'Might (MIT)',
      dex: 'Dexterity (DEX)',
      awr: 'Awareness (AWR)',
      rsn: 'Reason (RSN)',
      prs: 'Presence (PRS)',
      luck: 'Luck (LUCK)',
    };
    Object.entries(data.attributes).forEach(([key, val]) => {
      lines.push(`- **${attrLabels[key] || key.toUpperCase()}:** ${val}`);
    });
    lines.push('');
  }

  if (data.saves && Object.keys(data.saves).length > 0) {
    lines.push('## Saves');
    const saveLabels = { end: 'Endure', ref: 'Reflex', wil: 'Will' };
    Object.entries(data.saves).forEach(([key, save]) => {
      const prof = save?.proficient ? ' (Proficient)' : '';
      lines.push(`- **${saveLabels[key] || key.toUpperCase()}:** ${save?.value ?? '—'}${prof}`);
    });
    lines.push('');
  }

  // 3. Resources & Secondary Stats
  lines.push('## Vitals & Secondary Stats');
  if (data.secondaryStats) {
    if (data.secondaryStats.armor !== undefined)
      lines.push(`- **Armor:** ${data.secondaryStats.armor}`);
    if (data.secondaryStats.spd !== undefined)
      lines.push(`- **Speed:** ${data.secondaryStats.spd}`);
    if (data.secondaryStats.fatigue !== undefined)
      lines.push(`- **Fatigue:** ${data.secondaryStats.fatigue}`);
  }
  if (data.maxBulk !== undefined) {
    lines.push(`- **Max Bulk:** ${data.maxBulk}`);
  }
  if (data.resources) {
    const resLabels = {
      hp: 'HP',
      b_hp: 'Bonus HP',
      hd: 'Hit Dice',
      mp: 'Mana (MP)',
      luck: 'Luck Pool',
      study: 'Studied Dice',
    };
    Object.entries(data.resources).forEach(([key, res]) => {
      if (res?.current === null && res?.max === null) return;
      const maxPart = res?.max !== null && res?.max !== undefined ? ` / ${res.max}` : '';
      lines.push(`- **${resLabels[key] || key.toUpperCase()}:** ${res?.current ?? 0}${maxPart}`);
    });
  }
  lines.push('');

  // 4. Skills
  if (data.skills && Object.keys(data.skills).length > 0) {
    lines.push('## Skills');
    Object.entries(data.skills)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([key, sk]) => {
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        const status = sk?.proficient ? 'Trained' : 'Untrained';
        const ranks = sk?.ranks !== undefined ? ` (Target/Rank: ${sk.ranks})` : '';
        const src = sk?.source ? ` [${sk.source}]` : '';
        lines.push(`- **${label}:** ${status}${ranks}${src}`);
      });
    lines.push('');
  }

  // 5. Abilities, Perks & Class Features
  if (Array.isArray(data.abilities) && data.abilities.length > 0) {
    lines.push('## Abilities, Perks & Features');
    data.abilities.forEach((ab) => {
      const meta = [
        ab.source ? `Source: ${ab.source}` : null,
        ab.level ? `Lv ${ab.level}` : null,
        Array.isArray(ab.categories) && ab.categories.length ? ab.categories.join(', ') : null,
      ]
        .filter(Boolean)
        .join(' | ');
      lines.push(`### ${ab.name || 'Unnamed Ability'}${meta ? ` (${meta})` : ''}`);
      if (ab.req && (ab.req.stat || ab.req.trained || ab.req.spell)) {
        const reqs = [ab.req.stat, ab.req.trained, ab.req.spell].filter(Boolean).join(', ');
        lines.push(`*Prerequisites:* ${reqs}`);
      }
      if (ab.selectedStat) lines.push(`*Selected Stat:* ${ab.selectedStat}`);
      if (ab.selections && typeof ab.selections === 'object') {
        const picks = Object.entries(ab.selections)
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ');
        if (picks) lines.push(`*Selections:* ${picks}`);
      }
      if (ab.desc) lines.push(ab.desc);
      lines.push('');
    });
  }

  // 6. Spells & Relics
  if (Array.isArray(data.spells) && data.spells.length > 0) {
    lines.push('## Spells');
    data.spells.forEach((sp) => {
      lines.push(`- **${sp.name || sp}**${sp.description ? `: ${sp.description}` : ''}`);
    });
    lines.push('');
  }

  if (Array.isArray(data.relics) && data.relics.length > 0) {
    lines.push('## Relics');
    data.relics.forEach((rel) => {
      lines.push(`- **${rel.name || rel}**${rel.description ? `: ${rel.description}` : ''}`);
    });
    lines.push('');
  }

  // 7. Weapons & Armor
  if (Array.isArray(data.weapons) && data.weapons.length > 0) {
    lines.push('## Weapons');
    data.weapons.forEach((w) => {
      const t = w.traits || {};
      const stats = [
        valOf(t.damage) ? `Damage: ${valOf(t.damage)}` : null,
        valOf(t.grip) ? `Grip: ${valOf(t.grip)}` : null,
        valOf(t.range) ? `Range: ${valOf(t.range)}` : null,
        valOf(t.properties) ? `Properties: ${valOf(t.properties)}` : null,
        valOf(t.slots) !== '' ? `Slots: ${valOf(t.slots)}` : null,
        valOf(t.value) ? `Value: ${valOf(t.value)}` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      lines.push(`- **${w.name}**${stats ? ` — ${stats}` : ''}`);
      if (w.description) lines.push(`  - ${w.description}`);
    });
    lines.push('');
  }

  if (Array.isArray(data.armor) && data.armor.length > 0) {
    lines.push('## Armor');
    data.armor.forEach((a) => {
      const stats = [
        valOf(a.rating) !== '' ? `Rating: ${valOf(a.rating)}` : null,
        valOf(a.might) !== '' ? `Might Req: ${valOf(a.might)}` : null,
        valOf(a.slots) !== '' ? `Slots: ${valOf(a.slots)}` : null,
        valOf(a.value) ? `Value: ${valOf(a.value)}` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      lines.push(`- **${a.name}**${stats ? ` — ${stats}` : ''}`);
      if (a.description) lines.push(`  - ${a.description}`);
    });
    lines.push('');
  }

  // 8. Alchemy & Formulae
  if (Array.isArray(data.alchemy) && data.alchemy.length > 0) {
    lines.push('## Alchemy & Formulae');
    data.alchemy.forEach((al) => {
      const stats = [
        valOf(al.type) ? `Type: ${valOf(al.type)}` : null,
        valOf(al.slots) !== '' ? `Slots: ${valOf(al.slots)}` : null,
        valOf(al.value) ? `Value: ${valOf(al.value)}` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      lines.push(`- **${al.name}**${stats ? ` — ${stats}` : ''}`);
      if (al.description) lines.push(`  - ${al.description}`);
    });
    lines.push('');
  }

  // 9. Wealth, Inventory & Bank
  if (data.wealth) {
    lines.push('## Wealth');
    const coins = ['gp', 'sp', 'cp']
      .filter((c) => data.wealth[c] !== undefined)
      .map((c) => `${data.wealth[c]}${c}`)
      .join(', ');
    lines.push(`- **Purse:** ${coins || '0'}`);
    lines.push('');
  }

  if (Array.isArray(data.items) && data.items.length > 0) {
    lines.push('## Carried Inventory');
    data.items.forEach((item) => {
      const qty = item.qty ?? 1;
      const meta = [
        item.bulk !== undefined ? `Bulk: ${item.bulk}` : null,
        item.value ? `Value: ${item.value}` : null,
      ]
        .filter(Boolean)
        .join(', ');
      lines.push(`- ${qty}x **${item.name}**${meta ? ` (${meta})` : ''}`);
    });
    lines.push('');
  }

  if (Array.isArray(data.bank) && data.bank.length > 0) {
    lines.push('## Bank / Stash');
    data.bank.forEach((item) => {
      const qty = item.qty ?? 1;
      const meta = [
        item.bulk !== undefined ? `Bulk: ${item.bulk}` : null,
        item.value ? `Value: ${item.value}` : null,
      ]
        .filter(Boolean)
        .join(', ');
      lines.push(`- ${qty}x **${item.name}**${meta ? ` (${meta})` : ''}`);
    });
    lines.push('');
  }

  // 10. Notes
  if (Array.isArray(data.notes) && data.notes.length > 0) {
    lines.push('## Notes');
    data.notes.forEach((note) => {
      const text = (note?.content || '').trim();
      if (text) lines.push(`- ${text}`);
    });
    lines.push('');
  }

  return lines.join('\n');
};

const triggerFileDownload = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Triggers a browser download for a legacy character in 'md', 'txt', or 'json' format.
 *
 * @param {Object} record - Raw legacy save object.
 * @param {'md'|'txt'|'json'} [format='md'] - Export file format.
 */
export const downloadLegacyCharacter = (record, format = 'md') => {
  const summary = getLegacyCharacterSummary(record);
  const safeSlug =
    summary.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'legacy_character';

  if (format === 'json') {
    triggerFileDownload(
      JSON.stringify(record, null, 2),
      `${safeSlug}_legacy_backup.json`,
      'application/json;charset=utf-8',
    );
    return;
  }

  const markdown = formatLegacyCharacterToMarkdown(record);
  const ext = format === 'txt' ? 'txt' : 'md';
  const mime = format === 'txt' ? 'text/plain;charset=utf-8' : 'text/markdown;charset=utf-8';

  triggerFileDownload(markdown, `${safeSlug}_sheet.${ext}`, mime);
};
