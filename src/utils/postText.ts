// plain text pulled from a markdown body at build time, for the home page
// preview pane: a fallback summary, the h2 outline and a reading time.

const WORDS_PER_MINUTE = 230;
const SUMMARY_MAX = 320;
const INSIDE_MAX = 6;

// markdown and html down to readable text
export function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// cut at a word boundary and mark the cut
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)).replace(/[,.;:]$/, "") + "…";
}

// the first paragraph that reads as prose: not a heading, image, code,
// import, list or quote
export function firstParagraph(body: string): string {
  const blocks = body.replace(/```[\s\S]*?```/g, "").split(/\n\s*\n/);
  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed || /^(#|!\[|<img|<figure|import |[-*+] |\d+\. |>|\|)/.test(trimmed)) {
      continue;
    }
    const text = toPlainText(trimmed);
    if (text.length > 40) return clip(text, SUMMARY_MAX);
  }
  return "";
}

// the h2 headings, as an outline of what is inside
export function h2Outline(body: string): string[] {
  const withoutCode = body.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^##\s+(.+?)\s*#*\s*$/gm)]
    .map(m => toPlainText(m[1]))
    .filter(Boolean)
    .slice(0, INSIDE_MAX);
}

export function readingMinutes(body: string): number {
  const words = toPlainText(body).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
