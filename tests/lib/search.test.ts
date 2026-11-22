import { describe, expect, it } from "vitest";
import { matchesQuery } from "@/lib/search";

const text = "The Docker Image Store Is Cache. When is it safe to delete a Docker image?";

describe("matchesQuery", () => {
  it("ignores case", () => {
    expect(matchesQuery(text, "DOCKER")).toBe(true);
  });

  it("matches the start of a word", () => {
    expect(matchesQuery(text, "dock")).toBe(true);
    expect(matchesQuery("Trust the process", "rust")).toBe(false);
  });

  it("needs every word, in any order", () => {
    expect(matchesQuery(text, "cache docker")).toBe(true);
    expect(matchesQuery(text, "docker rust")).toBe(false);
  });

  it("ignores punctuation in the query", () => {
    expect(matchesQuery(text, "docker, cache.")).toBe(true);
  });

  it("matches everything for an empty query", () => {
    expect(matchesQuery(text, "  ")).toBe(true);
  });
});
