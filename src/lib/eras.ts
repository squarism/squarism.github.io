// /posts sorts its year rows into eras (see ERAS in src/config.ts). every
// year inside an era gets a row, even an empty one, so a quiet year shows up as
// a gap rather than disappearing.
import type { SquareYear } from "./home";

export interface EraSpan {
  name: string;
  // first and last year, inclusive. leave one off to reach the end of the posts
  from?: number;
  to?: number;
  // plain text; [text](/url) becomes a link
  note: string;
}

export interface NotePart {
  text: string;
  href?: string;
}

// splits a note into text and [text](url) links so the page can render the
// links without trusting the note as html
export function noteParts(note: string): NotePart[] {
  const parts: NotePart[] = [];
  let last = 0;
  for (const m of note.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > last) parts.push({ text: note.slice(last, m.index) });
    parts.push({ text: m[1], href: m[2] });
    last = m.index + m[0].length;
  }
  if (last < note.length) parts.push({ text: note.slice(last) });
  return parts;
}

export interface Era extends EraSpan {
  // newest year first; an empty `squares` means no posts that year
  years: SquareYear[];
}

// "2016 – 2024", "2025 –", "– 2015"
export function eraRange(span: EraSpan): string {
  return `${span.from ?? ""} – ${span.to ?? ""}`.trim();
}

export function groupEras(years: SquareYear[], spans: readonly EraSpan[]): Era[] {
  if (years.length === 0) return [];
  const byYear = new Map(years.map(y => [y.year, y.squares]));
  const newest = Math.max(...byYear.keys());
  const oldest = Math.min(...byYear.keys());

  const eras = spans
    .map(span => ({ ...span, years: yearsOf(span, byYear, newest, oldest) }))
    .filter(era => era.years.length > 0)
    .sort((a, b) => b.years[0].year - a.years[0].year);

  assertCovered([...byYear.keys()], eras);
  return eras;
}

function yearsOf(
  span: EraSpan,
  byYear: Map<number, SquareYear["squares"]>,
  newest: number,
  oldest: number
): SquareYear[] {
  const top = Math.min(span.to ?? newest, newest);
  const bottom = Math.max(span.from ?? oldest, oldest);
  const out: SquareYear[] = [];
  for (let year = top; year >= bottom; year--) {
    out.push({ year, squares: byYear.get(year) ?? [] });
  }
  return out;
}

// a year in no era would quietly drop its posts from the page
function assertCovered(years: number[], eras: Era[]) {
  const covered = new Set(eras.flatMap(e => e.years.map(y => y.year)));
  const lost = years.filter(y => !covered.has(y));
  if (lost.length) {
    throw new Error(`posts from ${lost.join(", ")} fall in no era, see ERAS in src/config.ts`);
  }
}
