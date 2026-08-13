/**
 * Cleans up the README file by removing images, badges, and long code blocks.
 * This makes the text shorter and easier for the AI to understand.
 */

// Words we look for to find important sections in the README
const RELEVANT_SECTION_KEYWORDS = [
  'description', 'about', 'overview', 'summary', 'introduction', 'what is',
  'install', 'setup', 'getting started', 'quick start', 'requirements', 'prerequisites',
  'usage', 'example', 'how to use', 'api', 'guide', 'tutorial',
  'feature', 'key feature', 'highlights',
  'license',
  'contribut', 'development', 'building', 'testing', 'test'
];

// Words that usually mean the section is not helpful for our analysis
const EXCLUDED_SECTION_KEYWORDS = [
  'changelog', 'release note', 'history', 'version',
  'contributor', 'all contributors', 'sponsors', 'backers', 'donations',
  'star history', 'financial contributors', 'wall of fame', 'badge'
];

/**
 * Removes things like images, badges, and very long code from the text.
 */
function stripNoise(text) {
  if (!text) return '';

  let cleaned = text;

  // 1. Delete hidden HTML comments
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Delete HTML images and scripts
  cleaned = cleaned.replace(/<img[\s\S]*?>/gi, '');
  cleaned = cleaned.replace(/<svg[\s\S]*?<\/svg>/gi, '');
  cleaned = cleaned.replace(/<script[\s\S]*?<\/script>/gi, '');

  // 3. Delete Markdown images and badges
  cleaned = cleaned.replace(/\[!\[[\s\S]*?\]\([\s\S]*?\)]\([\s\S]*?\)/g, '');
  cleaned = cleaned.replace(/!\[[\s\S]*?\]\([\s\S]*?\)/g, '');

  // 4. Delete links to status badges
  cleaned = cleaned.replace(/^\[?https?:\/\/img\.shields\.io\/.*$/gm, '');
  cleaned = cleaned.replace(/^\[?https?:\/\/badge\..*$/gm, '');

  // 5. Make long code blocks shorter so they don't take up too much space
  cleaned = cleaned.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (match, lang, code) => {
    const lines = code.trim().split('\n');
    if (lines.length > 15) {
      const top = lines.slice(0, 8).join('\n');
      const bottom = lines.slice(-4).join('\n');
      return `\`\`\`${lang}\n${top}\n... [${lines.length - 12} lines omitted for brevity] ...\n${bottom}\n\`\`\``;
    }
    return match;
  });

  return cleaned;
}

/**
 * Breaks the README into sections and only keeps the ones we need.
 */
function extractRelevantSections(markdown) {
  const lines = markdown.split('\n');
  const sections = [];
  let currentTitle = 'Overview';
  let currentLines = [];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      if (currentLines.join('\n').trim().length > 0) {
        sections.push({ title: currentTitle, content: currentLines.join('\n').trim() });
      }
      currentTitle = headingMatch[2].replace(/[*_~`]/g, '').trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  if (currentLines.join('\n').trim().length > 0) {
    sections.push({ title: currentTitle, content: currentLines.join('\n').trim() });
  }

  // Only keep the sections that look useful
  const filteredSections = [];
  for (const sec of sections) {
    const titleLower = sec.title.toLowerCase();

    // Ignore sections that we know are not helpful
    if (EXCLUDED_SECTION_KEYWORDS.some(kw => titleLower.includes(kw))) {
      continue;
    }

    // Keep the section if the title matches our important keywords
    const isRelevant = titleLower.includes('overview') ||
      RELEVANT_SECTION_KEYWORDS.some(kw => titleLower.includes(kw));

    if (isRelevant && sec.content.length > 0) {
      filteredSections.push(sec);
    }
  }

  // If we accidentally removed everything, just return sections that are not strictly ignored
  if (filteredSections.length === 0) {
    return sections.filter(sec => !EXCLUDED_SECTION_KEYWORDS.some(kw => sec.title.toLowerCase().includes(kw)));
  }

  return filteredSections;
}

/**
 * This is the main function that cleans the README file.
 * It takes the original text and returns a shorter, cleaner version.
 */
function preprocessReadme(rawReadme) {
  if (!rawReadme || typeof rawReadme !== 'string') {
    return '';
  }

  // Step 1: Remove images, badges, and long code
  const strippedText = stripNoise(rawReadme);

  // Step 2: Pick only the important sections
  const sections = extractRelevantSections(strippedText);

  // Step 3: Put the text back together and make sure it is not too long
  const MAX_SECTION_CHARS = 2000;
  const MAX_TOTAL_CHARS = 7500;

  let combined = '';
  for (const sec of sections) {
    let content = sec.content;
    if (content.length > MAX_SECTION_CHARS) {
      content = content.substring(0, MAX_SECTION_CHARS) + '\n... [section capped for length]';
    }

    const sectionBlock = `## ${sec.title}\n${content}\n\n`;
    if ((combined.length + sectionBlock.length) > MAX_TOTAL_CHARS) {
      const remainingSpace = MAX_TOTAL_CHARS - combined.length;
      if (remainingSpace > 100) {
        combined += sectionBlock.substring(0, remainingSpace) + '\n... [README capped for token efficiency]';
      }
      break;
    }

    combined += sectionBlock;
  }

  return combined.trim();
}

export {
  preprocessReadme,
  stripNoise,
  extractRelevantSections
};
