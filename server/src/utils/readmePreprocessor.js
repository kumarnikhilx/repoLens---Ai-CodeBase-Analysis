/**
 * Responsibility: Preprocess raw GitHub README Markdown content to extract high-value sections
 * and strip non-analytical noise (badges, HTML comments, giant code blocks, media)
 * before sending to Gemini API for analysis.
 */

// Relevant section keywords for documentation quality analysis
const RELEVANT_SECTION_KEYWORDS = [
  'description', 'about', 'overview', 'summary', 'introduction', 'what is',
  'install', 'setup', 'getting started', 'quick start', 'requirements', 'prerequisites',
  'usage', 'example', 'how to use', 'api', 'guide', 'tutorial',
  'feature', 'key feature', 'highlights',
  'license',
  'contribut', 'development', 'building', 'testing', 'test'
];

// Noise/Boilerplate keywords to explicitly exclude
const EXCLUDED_SECTION_KEYWORDS = [
  'changelog', 'release note', 'history', 'version',
  'contributor', 'all contributors', 'sponsors', 'backers', 'donations',
  'star history', 'financial contributors', 'wall of fame', 'badge'
];

/**
 * Strips noise such as HTML comments, shields/badges, inline media, and oversized code blocks.
 * @param {string} text - Raw markdown text
 * @returns {string} Cleaned markdown text
 */
function stripNoise(text) {
  if (!text) return '';

  let cleaned = text;

  // 1. Remove HTML comments <!-- ... -->
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Remove HTML image tags, SVG tags, script tags
  cleaned = cleaned.replace(/<img[\s\S]*?>/gi, '');
  cleaned = cleaned.replace(/<svg[\s\S]*?<\/svg>/gi, '');
  cleaned = cleaned.replace(/<script[\s\S]*?<\/script>/gi, '');

  // 3. Remove Markdown badges and images: [![alt](img_url)](link_url) or ![alt](img_url)
  cleaned = cleaned.replace(/\[!\[[\s\S]*?\]\([\s\S]*?\)]\([\s\S]*?\)/g, '');
  cleaned = cleaned.replace(/!\[[\s\S]*?\]\([\s\S]*?\)/g, '');

  // 4. Remove standalone shield.io / badge link lines
  cleaned = cleaned.replace(/^\[?https?:\/\/img\.shields\.io\/.*$/gm, '');
  cleaned = cleaned.replace(/^\[?https?:\/\/badge\..*$/gm, '');

  // 5. Truncate oversized code blocks (> 15 lines)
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
 * Splits Markdown into headed sections and filters out non-analytical sections.
 * @param {string} markdown - Cleaned markdown text
 * @returns {Array<{title: string, content: string}>} Array of section objects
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

  // Filter sections based on relevance
  const filteredSections = [];
  for (const sec of sections) {
    const titleLower = sec.title.toLowerCase();

    // Skip explicitly excluded sections
    if (EXCLUDED_SECTION_KEYWORDS.some(kw => titleLower.includes(kw))) {
      continue;
    }

    // Include if Overview or matches relevant keywords
    const isRelevant = titleLower.includes('overview') ||
      RELEVANT_SECTION_KEYWORDS.some(kw => titleLower.includes(kw));

    if (isRelevant && sec.content.length > 0) {
      filteredSections.push(sec);
    }
  }

  // If filtering was too strict and returned nothing, fallback to non-excluded sections
  if (filteredSections.length === 0) {
    return sections.filter(sec => !EXCLUDED_SECTION_KEYWORDS.some(kw => sec.title.toLowerCase().includes(kw)));
  }

  return filteredSections;
}

/**
 * Main preprocessing entry point.
 * Accepts raw README markdown string, returns token-efficient cleaned markdown string.
 * @param {string} rawReadme - Raw README content from GitHub
 * @returns {string} Preprocessed markdown content optimized for LLM prompt
 */
function preprocessReadme(rawReadme) {
  if (!rawReadme || typeof rawReadme !== 'string') {
    return '';
  }

  // Step 1: Strip HTML comments, badges, inline media, oversized code blocks
  const strippedText = stripNoise(rawReadme);

  // Step 2: Extract & filter headed sections
  const sections = extractRelevantSections(strippedText);

  // Step 3: Reconstruct markdown and apply strict length caps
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
