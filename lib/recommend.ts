/**
 * Port of the original books.html recommender: bag-of-words cosine
 * similarity. It now compares a user's own archive against other
 * people's public items instead of a hardcoded list.
 */

type Vector = Map<string, number>;

const STOP_WORDS = new Set(["the", "a", "an", "of", "and", "in", "on", "to", "for", "my", "is", "all"]);

export function vectorize(text: string): Vector {
  const vector: Vector = new Map();
  for (const word of text.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (!word || STOP_WORDS.has(word)) continue;
    vector.set(word, (vector.get(word) ?? 0) + 1);
  }
  return vector;
}

export function cosineSimilarity(a: Vector, b: Vector): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [key, value] of a) {
    dot += value * (b.get(key) ?? 0);
    normA += value ** 2;
  }
  for (const value of b.values()) normB += value ** 2;
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

type Recommendable = {
  title: string;
  creator: string | null;
  tags: string[];
};

function itemText(item: Recommendable) {
  return [item.title, item.creator ?? "", ...item.tags].join(" ");
}

export function recommend<T extends Recommendable>(history: Recommendable[], candidates: T[], limit = 3) {
  if (history.length === 0) return [];
  const owned = new Set(history.map((h) => h.title.trim().toLowerCase()));
  const historyVector = vectorize(history.map(itemText).join(" "));

  const seen = new Set<string>();
  return candidates
    .filter((c) => {
      const key = c.title.trim().toLowerCase();
      if (owned.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((item) => ({
      item,
      score: Math.round(cosineSimilarity(historyVector, vectorize(itemText(item))) * 100),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
