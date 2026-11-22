// the /posts search box. it runs in the browser over each post's title and
// excerpts. every word of the query has to begin some word in the text, so
// "dock" finds "Docker" but "rust" doesn't find "trust".

const words = (text: string): string[] =>
  text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function matchesQuery(text: string, query: string): boolean {
  const have = words(text);
  return words(query).every(want => have.some(word => word.startsWith(want)));
}
