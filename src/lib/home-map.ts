// the home page map: every recent thing gets a weight, newer things shrink
// older ones, and whatever falls below a floor leaves the map for the archive.
// all of it runs at build time, so publishing a post re-weighs the map.
//
//   weight = base × DECAY^(entries newer than it)
//
// base comes from frontmatter `weight:` or the default for its kind. a pinned
// entry keeps its base and never decays. one "still holds up" tile and one
// archive tile are added at fixed weights.

export type TileKind =
  | "feature"
  | "series"
  | "build"
  | "essay"
  | "argument"
  | "notes"
  | "fix"
  | "hold"
  | "archive";

export interface MapEntry {
  id: string;
  title: string;
  url: string;
  kind: TileKind;
  date: Date;
  base: number;
  pinned: boolean;
  question?: string;
  pull?: string;
  meta?: string;
  // a feature's folder name, for its line drawing
  art?: string;
  // a series tile can switch between its parts, newest shown first
  parts?: SeriesPart[];
}

export interface SeriesPart {
  title: string;
  url: string;
  question: string;
  pull: string;
  summary: string;
}

export interface WeighedEntry extends MapEntry {
  weight: number;
}

export interface Tile extends WeighedEntry {
  // percentages of the map box
  x: number;
  y: number;
  w: number;
  h: number;
  // share of the whole map's area, 0..1
  share: number;
}

export const DECAY = 0.85;
export const DROP_BELOW = 1.3;
export const HOLD_WEIGHT = 3.4;
export const ARCHIVE_WEIGHT = 2.4;

export const BASE_WEIGHT = { series: 10, feature: 9, post: 6 } as const;

// newest first in, survivors out heaviest first, plus how many decayed off
export function decay(entries: MapEntry[]): {
  live: WeighedEntry[];
  dropped: number;
} {
  const newestFirst = [...entries].sort(
    (a, b) => b.date.getTime() - a.date.getTime()
  );
  const weighed = newestFirst.map((entry, i) => ({
    ...entry,
    weight: entry.pinned ? entry.base : entry.base * DECAY ** i,
  }));
  const live = weighed.filter(e => e.weight >= DROP_BELOW);
  return {
    live: live.sort((a, b) => b.weight - a.weight),
    dropped: weighed.length - live.length,
  };
}

// rotate through the list, one step per day, so each build can surface a
// different old post without anyone touching the config
export function pickDaily<T>(items: T[], now = Date.now()): T | null {
  if (items.length === 0) return null;
  const day = Math.floor(now / 86_400_000);
  return items[day % items.length];
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Placed<T> extends Rect {
  item: T;
}

// the worst aspect ratio in a row laid along a side of the given length
function worst(areas: number[], side: number): number {
  const sum = areas.reduce((a, b) => a + b, 0);
  return Math.max(
    ...areas.map(a =>
      Math.max((side * side * a) / (sum * sum), (sum * sum) / (side * side * a))
    )
  );
}

// lay one finished row along the short side and return what is left over
function placeRow<T>(
  row: { area: number; item: T }[],
  box: Rect,
  out: Placed<T>[]
): Rect {
  const sum = row.reduce((a, r) => a + r.area, 0);
  if (box.w >= box.h) {
    const rw = sum / box.h;
    let y = box.y;
    for (const r of row) {
      const rh = r.area / rw;
      out.push({ x: box.x, y, w: rw, h: rh, item: r.item });
      y += rh;
    }
    return { x: box.x + rw, y: box.y, w: box.w - rw, h: box.h };
  }
  const rh = sum / box.w;
  let x = box.x;
  for (const r of row) {
    const rw = r.area / rh;
    out.push({ x, y: box.y, w: rw, h: rh, item: r.item });
    x += rw;
  }
  return { x: box.x, y: box.y + rh, w: box.w, h: box.h - rh };
}

// squarified treemap (bruls, huizing, van wijk). items should come in
// heaviest first; area is proportional to weight
export function squarify<T extends { weight: number }>(
  items: T[],
  box: Rect
): Placed<T>[] {
  const total = items.reduce((a, i) => a + i.weight, 0);
  const queue = items.map(item => ({
    area: (item.weight * box.w * box.h) / total,
    item,
  }));
  const out: Placed<T>[] = [];
  let rest = box;
  while (queue.length) {
    const side = Math.min(rest.w, rest.h);
    const row = [queue.shift()!];
    while (
      queue.length &&
      worst([...row, queue[0]].map(r => r.area), side) <=
        worst(row.map(r => r.area), side)
    ) {
      row.push(queue.shift()!);
    }
    rest = placeRow(row, rest, out);
  }
  return out;
}

// the drawing box. its ratio is roughly the map's on a desktop screen; the
// css stretches it to whatever the real box is
const BOX = { x: 0, y: 0, w: 800, h: 620 };

export function layoutMap(live: WeighedEntry[]): Tile[] {
  const area = BOX.w * BOX.h;
  return squarify(live, BOX).map(({ x, y, w, h, item }) => ({
    ...item,
    x: (x / BOX.w) * 100,
    y: (y / BOX.h) * 100,
    w: (w / BOX.w) * 100,
    h: (h / BOX.h) * 100,
    share: (w * h) / area,
  }));
}
