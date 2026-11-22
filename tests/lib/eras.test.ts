import { describe, expect, it } from "vitest";
import { eraRange, groupEras, noteParts, type EraSpan } from "@/lib/eras";
import type { Square, SquareYear } from "@/lib/home";

const square = (title: string): Square => ({
  title,
  url: `/posts/${title}/`,
  kind: "notes",
  year: 0,
  holdsUp: false,
  question: "",
  pull: "",
  summary: "",
  excerpt: "",
  inside: [],
  minutes: 1,
});

const row = (year: number, ...titles: string[]): SquareYear => ({
  year,
  squares: titles.map(square),
});

const SPANS: EraSpan[] = [
  { name: "old", to: 2015, note: "" },
  { name: "new", from: 2016, note: "" },
];

describe("groupEras", () => {
  it("orders eras newest first whatever order the config lists them", () => {
    const eras = groupEras([row(2020, "a"), row(2010, "b")], SPANS);
    expect(eras.map(e => e.name)).toEqual(["new", "old"]);
  });

  it("fills years with no posts so the gap shows", () => {
    const [newest] = groupEras([row(2019, "a"), row(2016, "b")], SPANS);
    expect(newest.years.map(y => [y.year, y.squares.length])).toEqual([
      [2019, 1],
      [2018, 0],
      [2017, 0],
      [2016, 1],
    ]);
  });

  it("stretches open ends only as far as the posts go", () => {
    const eras = groupEras([row(2018, "a"), row(2013, "b")], SPANS);
    expect(eras[0].years[0].year).toBe(2018);
    expect(eras[1].years.at(-1)!.year).toBe(2013);
  });

  it("drops an era with no years in range", () => {
    const eras = groupEras([row(2012, "a")], SPANS);
    expect(eras.map(e => e.name)).toEqual(["old"]);
  });

  it("fails loudly when a year with posts is in no era", () => {
    const gappy: EraSpan[] = [
      { name: "old", to: 2010, note: "" },
      { name: "new", from: 2015, note: "" },
    ];
    expect(() => groupEras([row(2016, "a"), row(2012, "b"), row(2009, "c")], gappy)).toThrow(
      /2012/
    );
  });

  it("returns nothing for no posts", () => {
    expect(groupEras([], SPANS)).toEqual([]);
  });
});

describe("eraRange", () => {
  it("leaves an open end blank", () => {
    expect(eraRange({ name: "", from: 2025, note: "" })).toBe("2025 –");
    expect(eraRange({ name: "", to: 2015, note: "" })).toBe("– 2015");
    expect(eraRange({ name: "", from: 2016, to: 2024, note: "" })).toBe("2016 – 2024");
  });
});

describe("noteParts", () => {
  it("keeps a plain note as one piece of text", () => {
    expect(noteParts("Fewer, longer posts.")).toEqual([{ text: "Fewer, longer posts." }]);
  });

  it("turns [text](url) into a link between the text around it", () => {
    expect(noteParts("Something changed. [More here](/posts/x/) and on.")).toEqual([
      { text: "Something changed. " },
      { text: "More here", href: "/posts/x/" },
      { text: " and on." },
    ]);
  });

  it("handles more than one link", () => {
    const parts = noteParts("[a](/a/) or [b](/b/)");
    expect(parts.filter(p => p.href).map(p => p.href)).toEqual(["/a/", "/b/"]);
  });

  it("leaves html as text rather than markup", () => {
    expect(noteParts("<b>hi</b>")).toEqual([{ text: "<b>hi</b>" }]);
  });
});
