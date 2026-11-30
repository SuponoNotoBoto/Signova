import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  interpolateMissingLandmarkFrames,
  normalizeHandLandmarks,
  packCanonicalTwoHandFrame,
  resampleLandmarkSequence,
} from '@/ai/landmark-extractor';
import {
  GruSequentialClassifier,
  resolveModelAvailability,
} from '@/ai/sign-classifier';

describe('Signova Browser AI Landmark & Classifier Runtime', () => {
  it('packs Left/Right hands into canonical 126-dim slots and normalizes to wrist origin', () => {
    const leftPoints = Array.from({ length: 21 }, (_, idx) => ({
      x: 0.6 + idx * 0.01,
      y: 0.4,
      z: 0,
    }));
    const rightPoints = Array.from({ length: 21 }, (_, idx) => ({
      x: 0.2 + idx * 0.02,
      y: 0.5,
      z: 0,
    }));

    const packed = packCanonicalTwoHandFrame(
      [
        { handedness: 'Right', landmarks: rightPoints },
        { handedness: 'Left', landmarks: leftPoints },
      ],
      true
    );

    expect(packed.handsDetected).toBe(2);
    expect(packed.presenceMask).toEqual([1, 1]);
    expect(packed.vector).toHaveLength(126);
    expect(packed.vector.slice(0, 3)).toEqual([0, 0, 0]);
    expect(packed.vector.slice(63, 66)).toEqual([0, 0, 0]);
  });

  it('returns zeroed vector when hand slice is empty', () => {
    const empty = normalizeHandLandmarks(new Array<number>(63).fill(0));
    expect(empty).toHaveLength(63);
    expect(empty.every((v) => v === 0)).toBe(true);
  });

  it('interpolates short tracking dropouts and resamples cleanly to 30 frames', () => {
    const frameA = new Array<number>(126).fill(1);
    const gap = new Array<number>(126).fill(0);
    const frameB = new Array<number>(126).fill(3);

    const filled = interpolateMissingLandmarkFrames([frameA, gap, frameB], 3);
    expect(filled[1][0]).toBeCloseTo(2, 4);

    const resampled = resampleLandmarkSequence(filled, 30);
    expect(resampled).toHaveLength(30);
  });

  it('honestly reports unavailable model status and executes deterministic GRU forward pass', () => {
    const unavailable = resolveModelAvailability([]);
    expect(unavailable.available).toBe(false);

    const classifier = new GruSequentialClassifier(
      {
        version: 'v0.1.0-test',
        sequence_length: 30,
        feature_dim: 126,
        labels: ['HALO', 'MAAF', 'TERIMA KASIH'],
        thresholds: { high: 0.75, verify: 0.5, low: 0.3 },
      },
      {
        version: 'v0.1.0-test',
        layers: [
          {
            name: 'gru_1',
            class_name: 'GRU',
            config: { units: 2, return_sequences: false },
            weights: [
              Array.from({ length: 4 }, () => new Array<number>(6).fill(0.1)),
              Array.from({ length: 2 }, () => new Array<number>(6).fill(0.05)),
              new Array<number>(6).fill(0.0),
            ],
          },
          {
            name: 'dense_out',
            class_name: 'Dense',
            config: { units: 3, activation: 'softmax' },
            weights: [
              [
                [0.8, -0.2, 0.1],
                [0.4, 0.3, -0.5],
              ],
              [0.1, 0.0, -0.1],
            ],
          },
        ],
      }
    );

    const fakeSequence = Array.from({ length: 30 }, () => [0.2, 0.4, -0.1, 0.3]);
    const candidates = classifier.predictTopK(fakeSequence, 3);
    expect(candidates).toHaveLength(3);
    const probSum = candidates.reduce((acc, c) => acc + c.score, 0);
    expect(probSum).toBeCloseTo(1, 3);
    expect(candidates[0].score).toBeGreaterThanOrEqual(candidates[1].score);
  });

  it('loads exported WL-BISINDO weights (32 classes) and predicts deterministic Top-k candidates', () => {
    const modelDir = path.resolve(process.cwd(), 'public/models/signova-gru');
    const metaPath = path.join(modelDir, 'model_metadata.json');
    const weightsPath = path.join(modelDir, 'signova_gru_weights.json');
    expect(fs.existsSync(metaPath)).toBe(true);
    expect(fs.existsSync(weightsPath)).toBe(true);

    const metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    const weights = JSON.parse(fs.readFileSync(weightsPath, 'utf-8'));
    const classifier = new GruSequentialClassifier(metadata, weights);

    const sampleSequence = Array.from({ length: 30 }, (_, t) =>
      Array.from({ length: 126 }, (__, d) => ((t + d) % 7) * 0.05)
    );
    const top5 = classifier.predictTopK(sampleSequence, 5);
    expect(top5).toHaveLength(5);
    expect(metadata.labels).toHaveLength(32);
    expect(top5[0].score).toBeGreaterThan(0);
    expect(top5[0].score).toBeGreaterThanOrEqual(top5[4].score);
  });
});
