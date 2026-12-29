// Markdown decoration around the heading is allowed, e.g. "## **Works Cited:**"
const BIBLIOGRAPHY_REGEX = /(?:^|\n)\s*(?:#{1,6}\s*)?[*_~]*(?:Bibliography|References|Works Cited|Sources)[*_~]*\s*:?[*_~]*\s*(?:\n|$)/i;
const FOOTNOTES_REGEX = /(?:^|\n)\s*(?:#{1,6}\s*)?[*_~]*(?:Notes|Footnotes|Endnotes)[*_~]*\s*:?[*_~]*\s*(?:\n|$)/i;

export interface ReportSections {
  body: string;
  notes: string;
  bibliography: string;
}

/** Returns null when the report has neither a bibliography nor a notes heading. */
export const splitReport = (text: string): ReportSections | null => {
  const bibMatch = text.match(BIBLIOGRAPHY_REGEX);
  const notesMatch = text.match(FOOTNOTES_REGEX);
  if (!bibMatch && !notesMatch) return null;

  const bibIndex = bibMatch?.index ?? text.length;
  const notesIndex = notesMatch?.index ?? text.length;

  // Each section runs from the end of its heading to the other heading, or to the end.
  const sectionAfter = (match: RegExpMatchArray | null, otherIndex: number) => {
    if (!match) return '';
    const end = otherIndex > match.index! ? otherIndex : text.length;
    return text.slice(match.index! + match[0].length, end).trim();
  };

  return {
    body: text.slice(0, Math.min(bibIndex, notesIndex)),
    notes: sectionAfter(notesMatch, bibIndex),
    bibliography: sectionAfter(bibMatch, notesIndex),
  };
};

/** `primaryAuthor` may come back as "McDougall" or, as the bibliography has it, "McDougall, Walter A." */
export const isAuthorCited = (primaryAuthor: string | undefined, text: string): boolean => {
  const name = primaryAuthor?.split(',')[0].trim();
  if (!name) return false;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(text);
};
