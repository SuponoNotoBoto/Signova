"""Evaluate DTW temporal similarity and Cosine retrieval metrics for Coach and Lens.

Aligned with Signova PRD Sections 18.6 (Similarity Engine), 21.4 (Coach), and 21.5 (Lens).
Computes Top-1 Accuracy, Recall@3, Recall@5, Mean Reciprocal Rank (MRR), and Unknown-Query Rejection.
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any


def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return 0.0 if na == 0.0 or nb == 0.0 else round(dot / (na * nb), 4)


def _euclidean(a: list[float], b: list[float]) -> float:
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def dtw_distance(
    seq_a: list[list[float]],
    seq_b: list[list[float]],
    band_radius: int = 6,
) -> float:
    """Compute Sakoe-Chiba banded DTW normalized by warping path steps."""
    n, m = len(seq_a), len(seq_b)
    if n == 0 or m == 0:
        return float("inf")

    radius = max(band_radius, abs(n - m))
    dp = [[float("inf")] * (m + 1) for _ in range(n + 1)]
    steps = [[0] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0.0

    for i in range(1, n + 1):
        j_start = max(1, i - radius)
        j_end = min(m, i + radius)
        for j in range(j_start, j_end + 1):
            cost = _euclidean(seq_a[i - 1], seq_b[j - 1])
            best_prev = dp[i - 1][j - 1]
            best_steps = steps[i - 1][j - 1]
            if dp[i - 1][j] < best_prev:
                best_prev = dp[i - 1][j]
                best_steps = steps[i - 1][j]
            if dp[i][j - 1] < best_prev:
                best_prev = dp[i][j - 1]
                best_steps = steps[i][j - 1]
            dp[i][j] = cost + best_prev
            steps[i][j] = best_steps + 1

    path_len = max(1, steps[n][m])
    return round(dp[n][m] / path_len, 4)


def evaluate_retrieval_queries(
    queries: list[dict[str, Any]],
    unknown_label: str = "UNKNOWN",
    min_score_threshold: float = 0.35,
) -> dict[str, Any]:
    """Evaluate Lens Top-1, Recall@3, Recall@5, MRR, and Unknown-Query Rejection."""
    known_queries = [q for q in queries if q.get("expected") != unknown_label]
    unknown_queries = [q for q in queries if q.get("expected") == unknown_label]

    top1_hits = 0
    recall3_hits = 0
    recall5_hits = 0
    reciprocal_ranks: list[float] = []

    for q in known_queries:
        expected = q["expected"]
        ranked = [c["label"] for c in q.get("candidates", [])]
        if ranked[:1] == [expected]:
            top1_hits += 1
        if expected in ranked[:3]:
            recall3_hits += 1
        if expected in ranked[:5]:
            recall5_hits += 1
        if expected in ranked:
            reciprocal_ranks.append(1.0 / (ranked.index(expected) + 1))
        else:
            reciprocal_ranks.append(0.0)

    rejected_unknown = 0
    for q in unknown_queries:
        top_score = float(q["candidates"][0]["score"]) if q.get("candidates") else 0.0
        if top_score < min_score_threshold:
            rejected_unknown += 1

    k_count = len(known_queries)
    u_count = len(unknown_queries)
    return {
        "known_queries": k_count,
        "unknown_queries": u_count,
        "top1_accuracy": round(top1_hits / k_count, 4) if k_count else 0.0,
        "recall_at_3": round(recall3_hits / k_count, 4) if k_count else 0.0,
        "recall_at_5": round(recall5_hits / k_count, 4) if k_count else 0.0,
        "mrr": round(sum(reciprocal_ranks) / k_count, 4) if k_count else 0.0,
        "unknown_query_rejection": round(rejected_unknown / u_count, 4) if u_count else None,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate DTW and Cosine retrieval metrics for Coach & Lens.")
    parser.add_argument("--retrieval-json", type=Path, required=False)
    parser.add_argument("--sample-check", action="store_true")
    args = parser.parse_args()

    if args.retrieval_json and args.retrieval_json.exists():
        queries = json.loads(args.retrieval_json.read_text(encoding="utf-8"))
        print(json.dumps(evaluate_retrieval_queries(queries), indent=2))
    elif args.sample_check:
        print(
            json.dumps(
                {
                    "cosine_identity_check": cosine_similarity([1.0, 0.5], [1.0, 0.5]),
                    "dtw_identity_check": dtw_distance([[0.1, 0.2], [0.3, 0.4]], [[0.1, 0.2], [0.3, 0.4]]),
                },
                indent=2,
            )
        )
    else:
        print("Similarity evaluator ready. Provide --retrieval-json or --sample-check.")


if __name__ == "__main__":
    main()
