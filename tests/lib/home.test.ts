import { describe, expect, it, vi } from "vitest";
import type { Feature, Post } from "@/types/content";
import { getHomeFeatures, getHomePosts, getSeriesParts } from "@/lib/home";

vi.mock("astro:content", () => ({ getCollection: vi.fn() }));

const post = (over: {
  id: string;
  date?: string;
  pinned?: boolean;
  series?: string;
  seriesOrder?: number;
}): Post =>
  ({
    id: over.id,
    collection: "posts",
    data: {
      title: over.id,
      date: new Date(over.date ?? "2024-01-01"),
      tags: [],
      author: "me",
      kind: "essay",
      pinned: over.pinned ?? false,
      series: over.series,
      seriesOrder: over.seriesOrder,
    },
  }) as unknown as Post;

const feature = (over: { id: string; pinned?: boolean }): Feature =>
  ({
    id: over.id,
    collection: "features",
    data: {
      title: over.id,
      description: over.id,
      date: new Date("2024-01-01"),
      tags: [],
      author: "me",
      pinned: over.pinned ?? false,
    },
  }) as unknown as Feature;

describe("getHomeFeatures", () => {
  it("puts pinned features first and caps at the limit", () => {
    const features = [
      feature({ id: "a" }),
      feature({ id: "b", pinned: true }),
      feature({ id: "c" }),
      feature({ id: "d" }),
    ];
    expect(getHomeFeatures(features, 3).map(f => f.id)).toEqual(["b", "a", "c"]);
  });
});

describe("getHomePosts", () => {
  it("excludes series posts, puts pinned first, and caps at the limit", () => {
    const posts = [
      post({ id: "series-part", series: "A Network in Rust" }),
      post({ id: "newest" }),
      post({ id: "second" }),
      post({ id: "older-pinned", pinned: true }),
      post({ id: "third" }),
    ];
    expect(getHomePosts(posts, 3).map(p => p.id)).toEqual([
      "older-pinned",
      "newest",
      "second",
    ]);
  });
});

describe("getSeriesParts", () => {
  it("orders by seriesOrder ascending then date ascending", () => {
    const posts = [
      post({ id: "p3", date: "2024-06-01", series: "Rust Net" }),
      post({ id: "other", date: "2024-05-01", series: "Other" }),
      post({ id: "p1", date: "2024-05-10", series: "Rust Net", seriesOrder: 1 }),
      post({ id: "p2", date: "2024-05-01", series: "Rust Net", seriesOrder: 2 }),
    ];
    expect(getSeriesParts(posts, "Rust Net").map(p => p.id)).toEqual([
      "p1",
      "p2",
      "p3",
    ]);
  });
});
