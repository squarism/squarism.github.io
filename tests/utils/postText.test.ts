import { describe, expect, it } from "vitest";
import { firstParagraph, h2Outline, readingMinutes, toPlainText } from "@/utils/postText";

describe("toPlainText", () => {
  it("keeps link text and drops images, tags and markup", () => {
    expect(toPlainText('See [the docs](http://x) <b>now</b> ![pic](a.png) **ok**')).toBe(
      "See the docs now ok"
    );
  });
});

describe("firstParagraph", () => {
  it("skips images, headings and code to find prose", () => {
    const body = [
      '<img src="/a.jpg" />',
      "## Intro",
      "```\ncode here that is long enough to count as a paragraph\n```",
      "Let's take the magic out of networking, shall we? It is less scary than it looks.",
    ].join("\n\n");
    expect(firstParagraph(body)).toBe(
      "Let's take the magic out of networking, shall we? It is less scary than it looks."
    );
  });

  it("skips lines too short to be a summary", () => {
    expect(firstParagraph("Hi.\n\nThis one is a real paragraph with enough words in it.")).toBe(
      "This one is a real paragraph with enough words in it."
    );
  });

  it("clips long paragraphs at a word", () => {
    const text = firstParagraph("word ".repeat(200));
    expect(text.length).toBeLessThanOrEqual(321);
    expect(text.endsWith("…")).toBe(true);
  });

  it("is empty when there is no prose", () => {
    expect(firstParagraph("## Only a heading")).toBe("");
  });
});

describe("h2Outline", () => {
  it("lists h2s but not h3s or hashes inside code", () => {
    const body = "## One\n\ntext\n\n### Sub\n\n```\n## not a heading\n```\n\n## Two ##";
    expect(h2Outline(body)).toEqual(["One", "Two"]);
  });
});

describe("readingMinutes", () => {
  it("is at least one minute", () => {
    expect(readingMinutes("short")).toBe(1);
  });

  it("counts words at 230 a minute", () => {
    expect(readingMinutes("word ".repeat(1150))).toBe(5);
  });
});
