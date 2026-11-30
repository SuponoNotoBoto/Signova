export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  const len = Math.min(vecA.length, vecB.length);
  if (len === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < len; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  const raw = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return Number(Math.max(-1, Math.min(1, raw)).toFixed(4));
}

export interface SimilarityCandidate<T> {
  item: T;
  similarity: number;
}

export function rankByCosineSimilarity<T>(
  queryEmbedding: number[],
  entries: Array<{ item: T; embedding: number[] }>,
  topK = 5,
  minThreshold = 0.25
): Array<SimilarityCandidate<T>> {
  return entries
    .map((entry) => ({
      item: entry.item,
      similarity: cosineSimilarity(queryEmbedding, entry.embedding),
    }))
    .filter((entry) => entry.similarity >= minThreshold)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, Math.max(1, topK));
}
