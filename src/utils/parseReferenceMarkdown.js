// Eagerly import all .md files in src/systems/references/ as raw strings
const referenceMdModules = import.meta.glob('../systems/references/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/**
 * Converts a heading or filename into a clean, state-safe slug ID.
 */
const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Splits a raw Markdown string into reference entries on every top-level `# ` heading.
 * Ignores `#` lines inside fenced code blocks (```).
 *
 * @param {string} markdownText - Raw contents of a .md file.
 * @param {string} [prefix=''] - Optional ID prefix when loading multiple .md files.
 * @returns {Array<{ id: string, title: string, content: string }>}
 */
export const parseMarkdownSections = (markdownText, prefix = '') => {
  if (!markdownText || typeof markdownText !== 'string') return [];

  const lines = markdownText.split(/\r?\n/);
  const sections = [];
  let currentTitle = null;
  let currentLines = [];
  let inCodeFence = false;

  const flushSection = () => {
    if (!currentTitle) return;
    const baseId = slugify(currentTitle) || `section-${sections.length + 1}`;
    sections.push({
      id: prefix ? `${prefix}-${baseId}` : baseId,
      title: currentTitle,
      content: currentLines.join('\n').trim(),
    });
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
    }

    // Match single `# ` (H1) only outside of code fences
    const h1Match = !inCodeFence && line.match(/^#\s+(.+)$/);
    if (h1Match) {
      flushSection();
      currentTitle = h1Match[1].trim();
      currentLines = [];
    } else if (currentTitle !== null) {
      currentLines.push(line);
    }
  }

  flushSection();
  return sections;
};

/**
 * Resolves an array of .md filenames configured in systemConfig.referenceFiles
 * into a flat list of referenceDocs entries.
 *
 * @param {string[]} fileNames - e.g. ["shadowdark_reference.md"]
 * @returns {Array<{ id: string, title: string, content: string }>}
 */
export const loadSystemMarkdownReferences = (fileNames = []) => {
  if (!Array.isArray(fileNames) || fileNames.length === 0) return [];

  return fileNames.flatMap((fileName) => {
    const normalizedTarget = fileName.replace(/^\.?\//, '');
    const matchedKey = Object.keys(referenceMdModules).find((path) =>
      path.endsWith(`/${normalizedTarget}`),
    );

    if (!matchedKey) {
      console.warn(`[ReferenceLoader] Markdown file not found: ${fileName}`);
      return [];
    }

    const prefix = fileNames.length > 1 ? slugify(normalizedTarget.replace(/\.md$/i, '')) : '';

    return parseMarkdownSections(referenceMdModules[matchedKey], prefix);
  });
};
