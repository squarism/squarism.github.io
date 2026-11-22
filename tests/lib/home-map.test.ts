import { describe, expect, it } from "vitest";
import {
  DECAY,
  decay,
  layoutMap,
  pickDaily,
  squarify,
  type MapEntry,
} from "@/lib/home-map";

const entry = (id: string, date: string, over: Partial<MapEntry> = {}): MapEntry => ({
  id,
  title: id,
  url: `/${id}/`,
  kind: "build",
  date: new Date(date),
  base: 6,
  pinned: false,
  ...over,
});

describe("decay", () => {
  it("shrinks each entry by one step per newer entry", () => {
    const { live } = decay([
      entry("old", "2020-01-01"),
      entry("new", "2024-01-01"),
    ]);
    const old = live.find(e => e.id === "old")!;
    const fresh = live.find(e => e.id === "new")!;
    expect(fresh.weight).toBe(6);
    expect(old.weight).toBeCloseTo(6 * DECAY);
  });

  it("keeps a pinned entry at its base however old", () => {
    const entries = [
      entry("pinned", "2001-01-01", { pinned: true, base: 8 }),
      ...Array.from({ length: 20 }, (_, i) =>
        entry(`p${i}`, `2010-01-${String(i + 1).padStart(2, "0")}`)
      ),
    ];
    const { live } = decay(entries);
    expect(live.find(e => e.id === "pinned")?.weight).toBe(8);
  });

  it("drops entries that fall below the floor and counts them", () => {
    const entries = Array.from({ length: 15 }, (_, i) =>
      entry(`p${i}`, `2010-01-${String(i + 1).padStart(2, "0")}`)
    );
    const { live, dropped } = decay(entries);
    // 6 × 0.85^n < 1.3 from n = 10
    expect(live).toHaveLength(10);
    expect(dropped).toBe(5);
    expect(live.map(e => e.id)).not.toContain("p0");
  });

  it("returns the survivors heaviest first", () => {
    const { live } = decay([
      entry("a", "2024-01-01"),
      entry("b", "2023-01-01", { base: 10 }),
    ]);
    expect(live.map(e => e.id)).toEqual(["b", "a"]);
  });
});

describe("pickDaily", () => {
  it("moves one item per day and wraps", () => {
    const day = 86_400_000;
    const items = ["a", "b", "c"];
    expect(pickDaily(items, 0)).toBe("a");
    expect(pickDaily(items, day)).toBe("b");
    expect(pickDaily(items, 3 * day)).toBe("a");
  });

  it("returns null for nothing", () => {
    expect(pickDaily([])).toBeNull();
  });
});

describe("squarify", () => {
  const box = { x: 0, y: 0, w: 800, h: 600 };
  const items = [6, 4, 3, 2, 2, 1].map(weight => ({ weight }));
  const placed = squarify(items, box);

  it("places every item", () => {
    expect(placed).toHaveLength(items.length);
  });

  it("gives each item area in proportion to its weight", () => {
    const total = 18;
    for (const p of placed) {
      expect(p.w * p.h).toBeCloseTo((p.item.weight / total) * 800 * 600, 3);
    }
  });

  it("keeps everything inside the box", () => {
    for (const p of placed) {
      expect(p.x).toBeGreaterThanOrEqual(-1e-9);
      expect(p.y).toBeGreaterThanOrEqual(-1e-9);
      expect(p.x + p.w).toBeLessThanOrEqual(800 + 1e-9);
      expect(p.y + p.h).toBeLessThanOrEqual(600 + 1e-9);
    }
  });
});

describe("layoutMap", () => {
  it("reports positions as percentages and shares that sum to one", () => {
    const { live } = decay([entry("a", "2024-01-01"), entry("b", "2023-01-01")]);
    const tiles = layoutMap(live);
    const share = tiles.reduce((a, t) => a + t.share, 0);
    expect(share).toBeCloseTo(1);
    for (const t of tiles) expect(t.x + t.w).toBeLessThanOrEqual(100 + 1e-9);
  });
});
