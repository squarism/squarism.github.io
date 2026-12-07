// what the home page shows, gathered from the collections at build time:
// the decaying map, every post as squares with a preview, and series. the
// weighing itself lives in ./home-map.ts.
import type { Feature, Post } from "@/types/content";
import { getPostUrl } from "./posts";
import { getFeatureUrl } from "./features";
import {
  ARCHIVE_WEIGHT,
  BASE_WEIGHT,
  decay,
  layoutMap,
  type MapEntry,
  type Tile,
  type WeighedEntry,
} from "./home-map";
import { getHeroExcerpt } from "@/utils/excerpt";
import { firstParagraph, h2Outline, readingMinutes } from "@/utils/postText";

export type SquareKind = "feature" | "series" | Post["data"]["kind"];

export interface Square {
  title: string;
  url: string;
  kind: SquareKind;
  year: number;
  question: string;
  pull: string;
  summary: string;
  // hand-written only (frontmatter or above <!-- more -->), never scraped
  excerpt: string;
  inside: string[];
  minutes: number;
}

// each kind's name, on the /posts legend and preview and on the home map
export const KIND_LABEL: Record<SquareKind, string> = {
  feature: "features",
  series: "series",
  build: "building",
  essay: "essays",
  argument: "arguments",
  notes: "notes + events",
  fix: "how-tos",
};

export interface SquareYear {
  year: number;
  squares: Square[];
}

export interface Series {
  name: string;
  parts: Post[];
}

const bySeriesOrder = (a: Post, b: Post) => {
  const ao = a.data.seriesOrder ?? Infinity;
  const bo = b.data.seriesOrder ?? Infinity;
  if (ao !== bo) return ao - bo;
  return a.data.date.getTime() - b.data.date.getTime();
};

// posts belonging to one series, ordered by seriesOrder asc then date asc
export function getSeriesParts(posts: Post[], seriesName: string): Post[] {
  return posts.filter(p => p.data.series === seriesName).sort(bySeriesOrder);
}

// posts sharing a `series:` name, parts oldest first, newest series first
export function getSeries(posts: Post[]): Series[] {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    const name = post.data.series;
    if (name) groups.set(name, [...(groups.get(name) ?? []), post]);
  }
  return [...groups.entries()]
    .map(([name, parts]) => ({ name, parts: [...parts].sort(bySeriesOrder) }))
    .sort((a, b) => latest(b).getTime() - latest(a).getTime());
}

// home page features: pinned first, then getFeatures() order (order asc, newest first)
export function getHomeFeatures(features: Feature[], limit = 3): Feature[] {
  const pinned = features.filter(f => f.data.pinned);
  const rest = features.filter(f => !f.data.pinned);
  return [...pinned, ...rest].slice(0, limit);
}

// home page writing: loose active posts only (series live in their own band),
// pinned first, then newest first
export function getHomePosts(posts: Post[], limit = 6): Post[] {
  const loose = posts.filter(p => !p.data.series);
  const pinned = loose.filter(p => p.data.pinned);
  const rest = loose.filter(p => !p.data.pinned);
  return [...pinned, ...rest].slice(0, limit);
}

const latest = (series: Series): Date => series.parts.at(-1)!.data.date;

function postEntry(post: Post): MapEntry {
  return {
    id: post.id,
    title: post.data.title,
    url: getPostUrl(post),
    kind: post.data.kind,
    date: post.data.date,
    base: post.data.weight ?? BASE_WEIGHT.post,
    pinned: post.data.pinned,
    question: post.data.question,
    pull: post.data.pull,
  };
}

// one tile for the whole series, dated by its newest part and speaking with
// the newest part's words
function seriesEntry(series: Series): MapEntry {
  const newest = series.parts.at(-1)!;
  const weights = series.parts.map(p => p.data.weight ?? BASE_WEIGHT.series);
  return {
    id: `series:${series.name}`,
    title: series.name,
    url: getPostUrl(newest),
    kind: "series",
    date: newest.data.date,
    base: Math.max(...weights),
    pinned: series.parts.some(p => p.data.pinned),
    question: newest.data.question,
    pull: [...series.parts].reverse().find(p => p.data.pull)?.data.pull,
    meta: "series",
    parts: series.parts.map(p => ({
      title: p.data.title,
      url: getPostUrl(p),
      question: p.data.question ?? "",
      pull: p.data.pull ?? "",
      summary: getHeroExcerpt(p) || firstParagraph(p.body ?? ""),
    })),
  };
}

function featureEntry(feature: Feature): MapEntry {
  return {
    id: `feature:${feature.id}`,
    title: feature.data.title,
    url: getFeatureUrl(feature),
    kind: "feature",
    date: feature.data.date,
    base: feature.data.weight ?? BASE_WEIGHT.feature,
    pinned: feature.data.pinned,
    question: feature.data.question,
    pull: feature.data.pull,
    art: feature.id,
  };
}

export interface HomeMap {
  tiles: Tile[];
  dropped: number;
}

export function buildMap(posts: Post[], features: Feature[]): HomeMap {
  const series = getSeries(posts);
  const loose = posts.filter(p => !p.data.series);
  const { live, dropped } = decay([
    ...features.map(featureEntry),
    ...series.map(seriesEntry),
    ...loose.map(postEntry),
  ]);

  const archive: WeighedEntry = {
    id: "archive",
    title: `the ${posts.length} long archive →`,
    url: "/posts/",
    kind: "archive",
    date: new Date(0),
    base: ARCHIVE_WEIGHT,
    pinned: true,
    weight: ARCHIVE_WEIGHT,
    meta: "posts decay off this map to",
  };

  const weighed = [...live, archive].sort((a, b) => b.weight - a.weight);
  return { tiles: layoutMap(weighed), dropped };
}

function postSquare(post: Post): Square {
  const body = post.body ?? "";
  return {
    title: post.data.title,
    url: getPostUrl(post),
    kind: post.data.series ? "series" : post.data.kind,
    year: post.data.date.getUTCFullYear(),
    question: post.data.question ?? "",
    pull: post.data.pull ?? "",
    summary: getHeroExcerpt(post) || firstParagraph(body),
    excerpt: getHeroExcerpt(post),
    inside: h2Outline(body),
    minutes: readingMinutes(body),
  };
}

function featureSquare(feature: Feature): Square {
  return {
    title: feature.data.title,
    url: getFeatureUrl(feature),
    kind: "feature",
    year: feature.data.date.getUTCFullYear(),
    question: feature.data.question ?? "",
    pull: feature.data.pull ?? "",
    summary: feature.data.description,
    excerpt: feature.data.description,
    inside: h2Outline(feature.body ?? ""),
    minutes: 0,
  };
}

// every post and feature as one square each, by year, newest year first and
// newest first within a year
export function getSquareYears(posts: Post[], features: Feature[]): SquareYear[] {
  const dated = [
    ...features.map(f => ({ date: f.data.date, square: featureSquare(f) })),
    ...posts.map(p => ({ date: p.data.date, square: postSquare(p) })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const years = new Map<number, Square[]>();
  for (const { square } of dated) {
    years.set(square.year, [...(years.get(square.year) ?? []), square]);
  }
  return [...years.entries()].map(([year, squares]) => ({ year, squares }));
}
