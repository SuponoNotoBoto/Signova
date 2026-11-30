import type { LandmarkFrame } from '@/algorithms/dynamic-time-warping';
import type { AiModelVersionEntry } from '@/types/signova';

export type InferenceAvailability =
  | {
      available: true;
      modelVersion: string;
      supportedVocabulary: string[];
      note: string;
    }
  | {
      available: false;
      reason: 'no_active_model' | 'artifact_not_deployed';
      note: string;
    };

export interface SerializedGruLayer {
  name: string;
  class_name: string;
  config: {
    units?: number;
    return_sequences?: boolean;
    activation?: string;
  };
  weights: Array<number[] | number[][] | number[][][]>;
}

export interface SerializedGruWeightsPayload {
  version: string;
  layers: SerializedGruLayer[];
}

export interface DeployedModelMetadata {
  version: string;
  sequence_length: number;
  feature_dim: number;
  labels: string[];
  thresholds: { high: number; verify: number; low: number };
  regional_coverage?: string[];
  limitation_notice?: string;
}

export interface ClassificationCandidate {
  gloss: string;
  score: number;
  band: 'high' | 'verify' | 'low' | 'unknown';
}

export function resolveModelAvailability(models: AiModelVersionEntry[]): InferenceAvailability {
  const active = models.find((m) => m.isActive);
  if (!active) {
    return {
      available: false,
      reason: 'no_active_model',
      note: 'Belum ada model pengenalan BISINDO aktif yang dipublikasikan. Gunakan input manual atau aktifkan Mode Demonstrasi untuk pengujian alur.',
    };
  }
  if (!active.modelStoragePath) {
    return {
      available: false,
      reason: 'artifact_not_deployed',
      note: `Versi model ${active.version} tercatat, tetapi berkas bobot model peramban belum tersedia.`,
    };
  }

  return {
    available: true,
    modelVersion: active.version,
    supportedVocabulary: active.supportedVocabulary,
    note: `Model aktif ${active.version} (${active.supportedVocabulary.length} kelas kosakata terverifikasi).`,
  };
}

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

function softmax(logits: number[]): number[] {
  const maxVal = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return sum > 0 ? exps.map((v) => v / sum) : logits.map(() => 1 / Math.max(logits.length, 1));
}

function runGruLayer(
  sequence: number[][],
  kernel: number[][],
  recurrentKernel: number[][],
  bias: number[] | number[][],
  units: number,
  returnSequences: boolean
): number[][] {
  const inputDim = kernel.length;
  let hidden = new Array<number>(units).fill(0);
  const outputs: number[][] = [];

  const isSplitBias = Array.isArray(bias[0]);
  const bIn = (isSplitBias ? (bias as number[][])[0] : (bias as number[])) ?? [];
  const bRec = (isSplitBias ? (bias as number[][])[1] : new Array<number>(units * 3).fill(0)) ?? [];

  for (const frame of sequence) {
    const isZeroMask = frame.every((v) => Math.abs(v) <= 1e-8);
    if (isZeroMask) {
      if (returnSequences) outputs.push([...hidden]);
      continue;
    }

    const xProj = new Array<number>(units * 3).fill(0);
    const hProj = new Array<number>(units * 3).fill(0);

    for (let u = 0; u < units * 3; u += 1) {
      let sumX = bIn[u] ?? 0;
      for (let i = 0; i < inputDim; i += 1) {
        sumX += (frame[i] ?? 0) * (kernel[i]?.[u] ?? 0);
      }
      xProj[u] = sumX;

      let sumH = bRec[u] ?? 0;
      for (let j = 0; j < units; j += 1) {
        sumH += hidden[j] * (recurrentKernel[j]?.[u] ?? 0);
      }
      hProj[u] = sumH;
    }

    const nextH = new Array<number>(units).fill(0);
    for (let j = 0; j < units; j += 1) {
      const zGate = sigmoid(xProj[j] + hProj[j]);
      const rGate = sigmoid(xProj[units + j] + hProj[units + j]);
      const candidate = Math.tanh(xProj[units * 2 + j] + rGate * hProj[units * 2 + j]);
      nextH[j] = zGate * hidden[j] + (1 - zGate) * candidate;
    }
    hidden = nextH;
    if (returnSequences) outputs.push([...hidden]);
  }

  return returnSequences ? outputs : [hidden];
}

function runDenseLayer(
  input: number[],
  kernel: number[][],
  bias: number[],
  activation: string
): number[] {
  const outUnits = bias.length;
  const logits = new Array<number>(outUnits).fill(0);
  for (let j = 0; j < outUnits; j += 1) {
    let acc = bias[j] ?? 0;
    for (let i = 0; i < input.length; i += 1) {
      acc += (input[i] ?? 0) * (kernel[i]?.[j] ?? 0);
    }
    logits[j] = activation === 'relu' ? Math.max(0, acc) : acc;
  }
  return activation === 'softmax' ? softmax(logits) : logits;
}

/**
 * Deterministic browser runtime matching Keras GRU(64) -> GRU(32) -> Dense(64, relu) -> Dense(C, softmax).
 */
export class GruSequentialClassifier {
  constructor(
    private readonly metadata: DeployedModelMetadata,
    private readonly weightsPayload: SerializedGruWeightsPayload
  ) {}

  predictTopK(sequence: LandmarkFrame[], topK = 5): ClassificationCandidate[] {
    let activations2D: number[][] = sequence.map((f) => [...f]);
    let vector1D: number[] = [];

    for (const layer of this.weightsPayload.layers) {
      if (layer.class_name === 'GRU') {
        const units = Number(layer.config.units ?? 0);
        const returnSeq = Boolean(layer.config.return_sequences);
        const [kernel, recurrentKernel, bias] = layer.weights as [
          number[][],
          number[][],
          number[] | number[][],
        ];
        activations2D = runGruLayer(activations2D, kernel, recurrentKernel, bias, units, returnSeq);
        if (!returnSeq) {
          vector1D = activations2D[0] ?? [];
        }
      } else if (layer.class_name === 'Dense') {
        const [kernel, bias] = layer.weights as [number[][], number[]];
        const act = String(layer.config.activation ?? 'linear');
        const inputVec = vector1D.length > 0 ? vector1D : (activations2D[0] ?? []);
        vector1D = runDenseLayer(inputVec, kernel, bias, act);
      }
    }

    const probs = vector1D.length > 0 ? vector1D : [];
    const { high, verify, low } = this.metadata.thresholds;
    return this.metadata.labels
      .map((gloss, idx) => {
        const score = Number((probs[idx] ?? 0).toFixed(4));
        const band: ClassificationCandidate['band'] =
          score >= high ? 'high' : score >= verify ? 'verify' : score >= low ? 'low' : 'unknown';
        return { gloss, score, band };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

export async function loadBrowserSignClassifier(
  basePath = '/models/signova-gru'
): Promise<{
  available: boolean;
  classifier: GruSequentialClassifier | null;
  metadata: DeployedModelMetadata | null;
  reason?: string;
}> {
  if (typeof fetch === 'undefined') {
    return { available: false, classifier: null, metadata: null, reason: 'server_environment' };
  }

  try {
    const metaRes = await fetch(`${basePath}/model_metadata.json`, { cache: 'no-store' });
    if (!metaRes.ok) {
      return { available: false, classifier: null, metadata: null, reason: 'metadata_not_deployed' };
    }
    const metadata = (await metaRes.json()) as DeployedModelMetadata;

    const weightsRes = await fetch(`${basePath}/signova_gru_weights.json`, { cache: 'no-store' });
    if (!weightsRes.ok) {
      return { available: false, classifier: null, metadata, reason: 'weights_not_deployed' };
    }
    const weights = (await weightsRes.json()) as SerializedGruWeightsPayload;
    return {
      available: true,
      classifier: new GruSequentialClassifier(metadata, weights),
      metadata,
    };
  } catch {
    return { available: false, classifier: null, metadata: null, reason: 'fetch_error' };
  }
}
