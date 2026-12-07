// what the home page and /posts show, gathered from the collections at build
// time: featured cards, writing, series, and every post/feature as squares.
import type { Feature, Post } from "@/types/content";
import { getPostUrl } from "./posts";
import { getFeatureUrl } from "./features";
import { getHeroExcerpt } from "@/utils/excerpt";
import { firstParagraph, h2Outline, readingMinutes } from "@/utils/postText";

export type SquareKind = "feature" | "series" | Post["data"]["kind"];

export interface Square {
  title: string;
  url: string;
  kind: SquareKind;
  year: number;
  pull: string;
  summary: string;
  // one-line hook/summary shown right under the title
  excerpt: string;
  // optional fuller standfirst shown below feature art
  description: string;
  inside: string[];
  minutes: number;
}

// each kind's name, on the /posts legend and preview and on the home page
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

export interface FeaturedCard {
  id: string;
  source: "feature" | "post";
  kind: SquareKind;
  label: string;
  title: string;
  url: string;
  summary: string;
  pull: string;
  art: string;
  date: Date;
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

const latest = (series: Series): Date => series.parts.at(-1)!.data.date;

function featureCard(feature: Feature): FeaturedCard {
  return {
    id: feature.id,
    source: "feature",
    kind: "feature",
    label: "interactive lab",
    title: feature.data.title,
    url: getFeatureUrl(feature),
    summary: feature.data.excerpt ?? feature.data.description,
    pull: "",
    art: feature.id,
    date: feature.data.updated ?? feature.data.date,
  };
}

function postCard(post: Post): FeaturedCard {
  const kind: SquareKind = post.data.series ? "series" : post.data.kind;
  return {
    id: post.id,
    source: "post",
    kind,
    label: KIND_LABEL[kind],
    title: post.data.title,
    url: getPostUrl(post),
    summary: getHeroExcerpt(post),
    pull: post.data.pull ?? "",
    art: "",
    date: post.data.updated ?? post.data.date,
  };
}

// top Featured band: items explicitly marked `featured: true` across features
// and posts (newest first, up to limit). if nothing is marked, falls back to
// the newest features so the top band is never empty.
export function getFeaturedCards(
  posts: Post[],
  features: Feature[],
  limit = 3
): FeaturedCard[] {
  const chosen = [
    ...features.filter(f => f.data.featured).map(featureCard),
    ...posts.filter(p => p.data.featured).map(postCard),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  if (chosen.length > 0) return chosen.slice(0, limit);
  return features.slice(0, limit).map(featureCard);
}

// home page writing: loose active posts only (series live beside it, featured
// posts live in the top band), newest first
export function getHomePosts(
  posts: Post[],
  excludeIds: ReadonlySet<string> = new Set(),
  limit = 6
): Post[] {
  return posts
    .filter(p => !p.data.series && !excludeIds.has(p.id))
    .slice(0, limit);
}

// bottom Features band: up to limit features not already shown in Featured
export function getHomeFeatures(
  features: Feature[],
  excludeIds: ReadonlySet<string> = new Set(),
  limit = 3
): Feature[] {
  return features.filter(f => !excludeIds.has(f.id)).slice(0, limit);
}

function postSquare(post: Post): Square {
  const body = post.body ?? "";
  return {
    title: post.data.title,
    url: getPostUrl(post),
    kind: post.data.series ? "series" : post.data.kind,
    year: post.data.date.getUTCFullYear(),
    pull: post.data.pull ?? "",
    summary: getHeroExcerpt(post) || firstParagraph(body),
    excerpt: getHeroExcerpt(post),
    description: "",
    inside: h2Outline(body),
    minutes: readingMinutes(body),
  };
}

function featureSquare(feature: Feature): Square {
  const excerpt = feature.data.excerpt ?? feature.data.description;
  return {
    title: feature.data.title,
    url: getFeatureUrl(feature),
    kind: "feature",
    year: feature.data.date.getUTCFullYear(),
    pull: "",
    summary: excerpt,
    excerpt,
    description: feature.data.excerpt ? feature.data.description : "",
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
