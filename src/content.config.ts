import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { SITE, BLOG_PATH } from "@/config";

export { BLOG_PATH };
export const TIL_PATH = "src/content/til";
export const DEVLOG_PATH = "src/content/devlog";
export const LINKS_PATH = "src/content/links";

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.date(),
      updated: z.date().optional().nullable(),
      tags: z.array(z.string()).default(["others"]),
      excerpt: z.string().optional(),
      draft: z.boolean().optional(),
      // older posts moved off /posts into /archive; their /posts/<slug>/ url stays live
      archived: z.boolean().default(false),
      author: z.string().default(SITE.author),
      ogImage: image().or(z.string()).optional(),
      description: z.string().optional(),
      canonicalURL: z.string().optional(),
      timezone: z.string().optional(),
      // old urls for this post, see src/lib/redirects.ts
      aliases: z.array(z.string()).default([]),
      // /posts square colour and preview text; featured promotes a post into
      // the top Featured band on the home page
      kind: z.enum(["build", "essay", "argument", "notes", "fix"]).default("notes"),
      series: z.string().optional(),
      // optional explicit order within a series; falls back to date ascending
      seriesOrder: z.number().int().optional(),
      // optional pulled quote for Featured cards and /posts preview
      pull: z.string().optional(),
      featured: z.boolean().default(false),
    }),
});

const til = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/til" }),
  schema: () =>
    z.object({
      title: z.string(),
      date: z.date(),
      tags: z.array(z.string()).default(["til"]),
      draft: z.boolean().optional(),
      author: z.string().default(SITE.author),
      category: z.string().optional(),
      source: z.string().optional(),
    }),
});

const devlog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/devlog" }),
  schema: () =>
    z.object({
      title: z.string(),
      date: z.date(),
      draft: z.boolean().optional(),
      author: z.string().default(SITE.author),
      project: z.string().optional(),
      mood: z
        .enum(["progress", "stuck", "breakthrough", "planning"])
        .optional(),
    }),
});

const links = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/links" }),
  schema: () =>
    z.object({
      title: z.string(),
      url: z.string().url(),
      date: z.date(),
      tags: z.array(z.string()).default([]),
      description: z.string(),
      draft: z.boolean().optional(),
      author: z.string().default(SITE.author),
    }),
});

// one folder per project under src/content/projects, each with an index.md and
// its image beside it. folders starting with "_" are templates and never load.
// the folder name is the id and the url: projects/microfile -> /projects/microfile
const projects = defineCollection({
  loader: glob({
    pattern: "[^_]*/index.md",
    base: "./src/content/projects",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.date(),
      repo: z.string().url().optional(),
      link: z.string().url().optional(),
      image: image().optional(),
      // lower numbers list first; projects without one follow, newest first
      order: z.number().int().optional(),
      draft: z.boolean().optional(),
    }),
});

// features: long-form rich posts, one folder per feature under src/content/features
// with an index.mdx so a feature can embed components (labs, diagrams). the
// folder name is the id and the url: features/downtime -> /features/downtime
const features = defineCollection({
  loader: glob({
    pattern: "[^_]*/index.mdx",
    base: "./src/content/features",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // one-line hook for home cards and /posts preview
      excerpt: z.string().optional(),
      // fuller standfirst under the headline on /features and below the art in /posts
      description: z.string(),
      date: z.date(),
      updated: z.date().optional().nullable(),
      tags: z.array(z.string()).default([]),
      // picture for the card on /features. not shown in the article itself
      image: image().optional(),
      author: z.string().default(SITE.author),
      // lower numbers list first; features without one follow, newest first
      order: z.number().int().optional(),
      draft: z.boolean().optional(),
      // home page Featured band
      featured: z.boolean().default(false),
    }),
});

export const collections = { posts, til, devlog, links, projects, features };
