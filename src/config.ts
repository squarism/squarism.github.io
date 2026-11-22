import type { EraSpan } from "@/lib/eras";

export const SITE = {
  website: "https://squarism.com/",
  author: "@squarism",
  profile: "https://squarism.com/",
  // the tagline: under the wordmark on the social card, the meta description,
  // and the rss feed description
  desc: "Notes on the systems we work with.",
  title: "SQUARISM",
  // social card for pages without their own: a file under public/, or "" for
  // the generated /og.png (see src/utils/og-templates/site.ts)
  ogImage: "",
  lightAndDarkMode: true,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: false,
  // per-post social cards rendered at build time from the post title
  dynamicOgImage: true,
  dir: "ltr",
  lang: "en",
  timezone: "America/Los_Angeles",
} as const;

// posts live at BLOG_PATH/YYYY/slug.md; the year folder never appears in the URL
export const BLOG_PATH = "src/content/posts";

// /posts groups its years into eras, newest first. an era covers from..to,
// both years included. leave `from` off the oldest era and `to` off the newest
// so they stretch to the first and last post. the note opens from the era's
// name; write a link in it as [text](/url). every year with posts must fall in
// some era, or the build fails
export const ERAS: readonly EraSpan[] = [
  {
    name: "An AI era",
    from: 2025,
    note: "Not the first AI era, but something has changed. [More here](/posts/an-ai-era/)",
  },
  {
    name: "Essays",
    from: 2016,
    to: 2024,
    note: "Fewer, longer posts: arguments about how software gets built and run.",
  },
  {
    name: "Tutorials and Early Learning",
    to: 2015,
    note: "Lots of short dated posts: how-tos, fixes and notes from running systems at work.",
  },
];
