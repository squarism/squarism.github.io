import type { transformerNotationDiff } from "@shikijs/transformers";

type ShikiTransformer = ReturnType<typeof transformerNotationDiff>;

// shiki transformer that adds `.wide-code` to <pre> when a fence carries the
// `wide` meta token, e.g. ```text wide
export const transformerWideCode = (): ShikiTransformer => ({
  name: "wide-code",
  pre(node) {
    const tokens = this.options.meta?.__raw?.split(/\s+/) ?? [];
    if (tokens.includes("wide")) {
      this.addClassToHast(node, "wide-code");
    }
  },
});
