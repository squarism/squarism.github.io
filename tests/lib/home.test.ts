import { describe, expect, it, vi } from "vitest";
import type { Feature, Post } from "@/types/content";
import {
  getFeaturedCards,
  getHomeFeatures,
  getHomePosts,
  getSeriesParts,
} from "@/lib/home";

vi.mock("astro:content", () => ({ getCollection: vi.fn() }));

const post = (over: {
  id: string;
  date?: string;
  featured?: boolean;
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
      featured: over.featured ?? false,
      series: over.series,
      seriesOrder: over.seriesOrder,
    },
  }) as unknown as Post;

const feature = (over: {
  id: string;
  date?: string;
  featured?: boolean;
}): Feature =>
  ({
    id: over.id,
    collection: "features",
    data: {
      title: over.id,
      description: over.id,
      date: new Date(over.date ?? "2024-01-01"),
      tags: [],
      author: "me",
      featured: over.featured ?? false,
    },
  }) as unknown as Feature;

describe("getFeaturedCards", () => {
  it("shows only explicitly featured posts and features newest first", () => {
    const features = [
      feature({ id: "sim-a", date: "2026-09-01", featured: true }),
      feature({ id: "sim-b", date: "2026-08-01" }),
      feature({ id: "sim-c", date: "2026-07-01" }),
    ];
    const posts = [
      post({ id: "post-featured", date: "2026-10-01", featured: true }),
      post({ id: "post-plain", date: "2026-11-01" }),
    ];
    const cards = getFeaturedCards(posts, features, 3);
    expect(cards.map(c => c.id)).toEqual(["post-featured", "sim-a"]);
    expect(cards.map(c => c.source)).toEqual(["post", "feature"]);
  });

  it("falls back to newest features when nothing is explicitly featured", () => {
    const features = [
      feature({ id: "sim-a" }),
      feature({ id: "sim-b" }),
      feature({ id: "sim-c" }),
      feature({ id: "sim-d" }),
    ];
    expect(getFeaturedCards([], features, 3).map(c => c.id)).toEqual([
      "sim-a",
      "sim-b",
      "sim-c",
    ]);
  });
});

describe("getHomePosts and getHomeFeatures", () => {
  it("excludes series posts and already-featured posts from Writing", () => {
    const posts = [
      post({ id: "series-part", series: "A Network in Rust" }),
      post({ id: "featured-post", featured: true }),
      post({ id: "newest" }),
      post({ id: "second" }),
      post({ id: "third" }),
      post({ id: "fourth" }),
    ];
    expect(getHomePosts(posts, new Set(["featured-post"]), 3).map(p => p.id)).toEqual([
      "newest",
      "second",
      "third",
    ]);
  });

  it("excludes already-featured features from the bottom Features band", () => {
    const features = [
      feature({ id: "downtime", featured: true }),
      feature({ id: "database-migration" }),
      feature({ id: "raid" }),
    ];
    expect(
      getHomeFeatures(features, new Set(["downtime"]), 3).map(f => f.id)
    ).toEqual(["database-migration", "raid"]);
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
