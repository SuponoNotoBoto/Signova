export interface RankedCandidate {
  gloss: string;
  adjustedScore: number;
  contextAssisted: boolean;
  vocabId?: string;
}

export interface BaseCandidate {
  gloss: string;
  baseScore: number;
  vocabId?: string;
}

export class ContextRecognitionGraph {
  private contextWeights: Map<string, Map<string, number>> = new Map();
  private transitionWeights: Map<string, Map<string, number>> = new Map();

  addContextAffinity(contextId: string, gloss: string, boost: number): void {
    const normalizedGloss = gloss.trim().toUpperCase();
    if (!this.contextWeights.has(contextId)) {
      this.contextWeights.set(contextId, new Map());
    }
    this.contextWeights.get(contextId)!.set(normalizedGloss, boost);
  }

  addTokenTransition(fromGloss: string, toGloss: string, boost: number): void {
    const fromKey = fromGloss.trim().toUpperCase();
    const toKey = toGloss.trim().toUpperCase();
    if (!this.transitionWeights.has(fromKey)) {
      this.transitionWeights.set(fromKey, new Map());
    }
    this.transitionWeights.get(fromKey)!.set(toKey, boost);
  }

  getContextBoost(contextId: string, gloss: string): number {
    return this.contextWeights.get(contextId)?.get(gloss.trim().toUpperCase()) ?? 0;
  }

  getTransitionBoost(fromGloss: string | undefined, toGloss: string): number {
    if (!fromGloss) return 0;
    return (
      this.transitionWeights
        .get(fromGloss.trim().toUpperCase())
        ?.get(toGloss.trim().toUpperCase()) ?? 0
    );
  }

  rankCandidates(
    baseCandidates: BaseCandidate[],
    activeContext: string,
    lastConfirmedGloss?: string
  ): RankedCandidate[] {
    return baseCandidates
      .map((cand) => {
        const ctxBoost = this.getContextBoost(activeContext, cand.gloss);
        const transBoost = this.getTransitionBoost(lastConfirmedGloss, cand.gloss);
        const totalBoost = ctxBoost + transBoost;
        const adjustedScore = Math.min(0.96, Number((cand.baseScore + totalBoost).toFixed(2)));
        return {
          gloss: cand.gloss,
          vocabId: cand.vocabId,
          adjustedScore,
          contextAssisted: totalBoost > 0,
        };
      })
      .sort((a, b) => b.adjustedScore - a.adjustedScore);
  }
}
