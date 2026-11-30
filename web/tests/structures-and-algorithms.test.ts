import { describe, expect, it } from 'vitest';
import {
  buildNaturalIndonesianSuggestion,
  rankCandidatesWithContext,
} from '@/algorithms/context-ranking';
import { cosineSimilarity, rankByCosineSimilarity } from '@/algorithms/cosine-similarity';
import { computeDTWDistance, evaluateMotionSimilarity } from '@/algorithms/dynamic-time-warping';
import {
  collectSubtreeCategoryIds,
  findCategoryNodeById,
  findCategoryPath,
  flattenCategoryTree,
} from '@/algorithms/recursive-traversal';
import { calculateNextReview, classifyReviewGroup } from '@/algorithms/spaced-repetition';
import { ContextRecognitionGraph } from '@/structures/graph';
import { SentenceTokenLinkedList } from '@/structures/linked-list';
import { ProcessingQueue } from '@/structures/queue';
import { HistoryStack } from '@/structures/stack';
import { buildCategoryTree } from '@/structures/tree';

describe('Mandatory Data Structures', () => {
  it('HistoryStack supports bounded push, pop, peek, and clear', () => {
    const stack = new HistoryStack<string>(2);
    expect(stack.isEmpty).toBe(true);
    stack.push('a');
    stack.push('b');
    stack.push('c');
    expect(stack.size).toBe(2);
    expect(stack.peek()).toBe('c');
    expect(stack.pop()).toBe('c');
    expect(stack.pop()).toBe('b');
    expect(stack.pop()).toBeUndefined();
    stack.push('x');
    stack.clear();
    expect(stack.size).toBe(0);
  });

  it('ProcessingQueue preserves FIFO order and compacts head pointer', () => {
    const queue = new ProcessingQueue<number>();
    for (let i = 0; i < 45; i += 1) {
      queue.enqueue(i);
    }
    expect(queue.size).toBe(45);
    expect(queue.peek()).toBe(0);
    for (let i = 0; i < 40; i += 1) {
      expect(queue.dequeue()).toBe(i);
    }
    expect(queue.toArray()).toEqual([40, 41, 42, 43, 44]);
  });

  it('SentenceTokenLinkedList supports append, insertAt, updateGloss, move, and removeById', () => {
    const list = SentenceTokenLinkedList.fromArray([
      { id: '1', gloss: 'SAYA', source: 'recognition' },
      { id: '2', gloss: 'BELAJAR', source: 'recognition' },
    ]);
    list.insertAt(1, { id: '3', gloss: 'INGIN', source: 'manual' });
    expect(list.toArray().map((t) => t.gloss)).toEqual(['SAYA', 'INGIN', 'BELAJAR']);
    expect(list.move('3', 'left')).toBe(true);
    expect(list.toArray().map((t) => t.gloss)).toEqual(['INGIN', 'SAYA', 'BELAJAR']);
    expect(list.updateGloss('1', ' kami ')).toBe(true);
    expect(list.toArray()[1].gloss).toBe('KAMI');
    expect(list.removeById('3')).toBe(true);
    expect(list.size).toBe(2);
  });

  it('Category Tree and Recursive Traversal handle nested categories', () => {
    const tree = buildCategoryTree([
      { id: 'root', parent_id: null, name: 'Sapaan', order_index: 1 },
      { id: 'child-1', parent_id: 'root', name: 'Salam', order_index: 2 },
      { id: 'child-2', parent_id: 'root', name: 'Sopan Santun', order_index: 3 },
      { id: 'leaf', parent_id: 'child-2', name: 'Ucapan Resmi', order_index: 4 },
    ]);
    const rootNode = findCategoryNodeById(tree, 'root');
    expect(rootNode).not.toBeNull();
    expect(collectSubtreeCategoryIds(rootNode!)).toEqual(['root', 'child-1', 'child-2', 'leaf']);
    expect(flattenCategoryTree(tree).map((n) => n.depth)).toEqual([0, 1, 1, 2]);
    expect(findCategoryPath(tree, 'leaf').map((n) => n.id)).toEqual(['root', 'child-2', 'leaf']);
  });

  it('ContextRecognitionGraph boosts contextual and transitional candidates without inventing labels', () => {
    const graph = new ContextRecognitionGraph();
    graph.addContextAffinity('kesehatan', 'DOKTER', 0.14);
    graph.addTokenTransition('PERLU', 'BANTUAN', 0.11);

    const ranked = rankCandidatesWithContext(
      graph,
      [
        { gloss: 'BANTUAN', baseScore: 0.72 },
        { gloss: 'DOKTER', baseScore: 0.74 },
      ],
      'kesehatan',
      'PERLU'
    );
    expect(ranked[0].gloss).toBe('DOKTER');
    expect(ranked[0].adjustedScore).toBe(0.88);
    expect(ranked[0].contextAssisted).toBe(true);
  });
});

describe('Algorithms', () => {
  it('buildNaturalIndonesianSuggestion converts gloss tokens into natural Indonesian sentences', () => {
    expect(
      buildNaturalIndonesianSuggestion([
        { id: '1', gloss: 'SAYA', source: 'recognition' },
        { id: '2', gloss: 'INGIN', source: 'recognition' },
        { id: '3', gloss: 'BELAJAR', source: 'recognition' },
      ])
    ).toBe('Saya ingin belajar.');
    expect(buildNaturalIndonesianSuggestion([])).toBe('');
  });

  it('DTW evaluates temporal alignment and refuses to penalize poor tracking', () => {
    const ref = [
      [0, 0],
      [1, 1],
      [2, 2],
    ];
    const aligned = [
      [0, 0],
      [0.5, 0.5],
      [1, 1],
      [2, 2],
    ];
    expect(computeDTWDistance(ref, ref)).toBe(0);
    const evalAligned = evaluateMotionSimilarity(aligned, ref, 'good');
    expect(evalAligned.status).toBe('aligned');

    const evalPoor = evaluateMotionSimilarity([], ref, 'poor');
    expect(evalPoor.status).toBe('insufficient_data');
  });

  it('Cosine Similarity ranks closest embeddings above threshold', () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBe(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    const top = rankByCosineSimilarity(
      [1, 0.2],
      [
        { item: 'A', embedding: [1, 0.1] },
        { item: 'B', embedding: [0, 1] },
      ],
      2,
      0.5
    );
    expect(top.map((t) => t.item)).toEqual(['A']);
  });

  it('Spaced Repetition increases interval on completion and preserves interval on poor tracking', () => {
    const poor = calculateNextReview(5, 2.5, 2, 'tracking_poor');
    expect(poor.nextIntervalDays).toBe(5);
    expect(poor.nextCompletedReviews).toBe(2);

    const ok = calculateNextReview(3, 2.5, 2, 'completed');
    expect(ok.nextIntervalDays).toBe(8);
    expect(ok.nextCompletedReviews).toBe(3);

    const group = classifyReviewGroup({
      nextReviewAt: new Date(Date.now() - 3600_000).toISOString(),
      lastReviewAt: new Date(Date.now() - 86400_000).toISOString(),
      completedReviews: 1,
    });
    expect(group).toBe('today');
  });
});
