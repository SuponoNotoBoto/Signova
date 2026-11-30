'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  type ClassificationCandidate,
  type DeployedModelMetadata,
  type GruSequentialClassifier,
  loadBrowserSignClassifier,
} from '@/ai/sign-classifier';
import {
  evaluateMotionSimilarity,
  type LandmarkFrame,
  type MotionEvaluationResult,
} from '@/algorithms/dynamic-time-warping';

export interface CoachReferenceRecord {
  label: string;
  variant_code?: string;
  region?: string;
  sequence: LandmarkFrame[];
}

export function useBrowserSignInference(modelArtifactConfigured = false) {
  const [classifier, setClassifier] = useState<GruSequentialClassifier | null>(null);
  const [metadata, setMetadata] = useState<DeployedModelMetadata | null>(null);
  const [coachRefs, setCoachRefs] = useState<CoachReferenceRecord[]>([]);

  const shouldAttemptLoad =
    modelArtifactConfigured || process.env.NEXT_PUBLIC_ENABLE_BROWSER_MODEL === 'true';

  const [fetchCompleted, setFetchCompleted] = useState(false);

  useEffect(() => {
    if (!shouldAttemptLoad) {
      return;
    }

    let active = true;
    const loadRuntime = async () => {
      const res = await loadBrowserSignClassifier('/models/signova-gru');
      if (!active) return;
      if (res.available && res.classifier) {
        setClassifier(res.classifier);
      }
      setMetadata(res.metadata);

      try {
        const refRes = await fetch('/models/signova-gru/coach_references.json', {
          cache: 'no-store',
        });
        if (refRes.ok && active) {
          const parsed = (await refRes.json()) as CoachReferenceRecord[];
          if (Array.isArray(parsed)) setCoachRefs(parsed);
        }
      } catch {
        // Optional coach landmark references not yet published
      }
      if (active) setFetchCompleted(true);
    };

    void loadRuntime();
    return () => {
      active = false;
    };
  }, [shouldAttemptLoad]);

  const classifySequence = useCallback(
    (sequence: LandmarkFrame[], topK = 5): ClassificationCandidate[] => {
      if (!classifier || sequence.length === 0) return [];
      return classifier.predictTopK(sequence, topK);
    },
    [classifier]
  );

  const evaluateCoachSequence = useCallback(
    (
      gloss: string,
      userSequence: LandmarkFrame[],
      missingRatio: number
    ): MotionEvaluationResult | null => {
      const target = coachRefs.find(
        (r) => r.label.trim().toUpperCase() === gloss.trim().toUpperCase()
      );
      if (!target || target.sequence.length === 0) return null;
      const quality = missingRatio > 0.4 ? 'poor' : 'good';
      return evaluateMotionSimilarity(userSequence, target.sequence, quality);
    },
    [coachRefs]
  );

  return {
    isLoaded: !shouldAttemptLoad || fetchCompleted,
    runtimeAvailable: Boolean(classifier && metadata),
    metadata,
    hasCoachReferences: coachRefs.length > 0,
    classifySequence,
    evaluateCoachSequence,
  };
}
