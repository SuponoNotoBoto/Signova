import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

interface QualityAuditRequest {
  contribution_id: string;
  width?: number;
  height?: number;
  fps?: number;
  duration_sec?: number;
  mean_brightness?: number;
  laplacian_sharpness?: number;
  frozen_frame_ratio?: number;
  missing_landmark_ratio?: number;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

function evaluateMetrics(payload: QualityAuditRequest) {
  const flags: string[] = [];
  if (typeof payload.height === "number" && payload.height > 0 && payload.height < 480) {
    flags.push("low_resolution");
  }
  if (typeof payload.fps === "number" && payload.fps > 0 && payload.fps < 15) {
    flags.push("low_fps");
  }
  if (typeof payload.duration_sec === "number") {
    if (payload.duration_sec < 0.8) flags.push("too_short");
    else if (payload.duration_sec > 8.0) flags.push("too_long_for_isolated_sign");
  }
  if (typeof payload.mean_brightness === "number") {
    if (payload.mean_brightness < 45) flags.push("too_dark");
    else if (payload.mean_brightness > 235) flags.push("overexposed");
  }
  if (typeof payload.laplacian_sharpness === "number" && payload.laplacian_sharpness < 35) {
    flags.push("motion_or_focus_blur");
  }
  if (typeof payload.frozen_frame_ratio === "number" && payload.frozen_frame_ratio > 0.35) {
    flags.push("frame_discontinuity_or_frozen");
  }
  if (typeof payload.missing_landmark_ratio === "number" && payload.missing_landmark_ratio > 0.4) {
    flags.push("high_missing_hand_landmarks");
  }

  return {
    flags,
    recommendation: flags.length === 0 ? "Lolos Pemeriksaan Teknis" : "Perlu Ditinjau",
    human_review_required: true,
    note: "Pemeriksaan ini hanya membantu tinjauan mutu teknis dan tidak menilai keabsahan variasi bahasa daerah.",
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: CORS_HEADERS,
    });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
      status: 401,
      headers: CORS_HEADERS,
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) {
    return new Response(JSON.stringify({ error: "Supabase environment not configured" }), {
      status: 500,
      headers: CORS_HEADERS,
    });
  }

  let body: QualityAuditRequest;
  try {
    body = (await req.json()) as QualityAuditRequest;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  if (!body.contribution_id) {
    return new Response(JSON.stringify({ error: "contribution_id is required" }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const evaluation = evaluateMetrics(body);
  const summaryNote =
    evaluation.flags.length === 0
      ? "Seluruh parameter teknis awal memenuhi ambang rekomendasi."
      : `Temuan teknis perlu tinjauan validator: ${evaluation.flags.join(", ")}.`;

  const { data: reportRow, error: reportError } = await supabase
    .from("contribution_quality_reports")
    .insert({
      contribution_id: body.contribution_id,
      recommendation: evaluation.recommendation,
      summary_note: summaryNote,
      resolution_label: body.width && body.height ? `${body.width}x${body.height}` : null,
      duration_sec: body.duration_sec ?? null,
      fps: body.fps ?? null,
      missing_landmark_ratio: body.missing_landmark_ratio ?? null,
    })
    .select("id")
    .single();

  if (reportError) {
    return new Response(
      JSON.stringify({ error: "Failed to persist quality report", details: reportError.message }),
      { status: 403, headers: CORS_HEADERS }
    );
  }

  const checkRows = [
    {
      contribution_id: body.contribution_id,
      metric_name: "resolution",
      measured_value: body.width && body.height ? `${body.width}x${body.height}` : "unknown",
      status: evaluation.flags.includes("low_resolution") ? "Perlu Perhatian" : "Layak",
      detail: "Minimal 480p untuk keterbacaan posisi jari dan wajah.",
    },
    {
      contribution_id: body.contribution_id,
      metric_name: "lighting_brightness",
      measured_value: body.mean_brightness !== undefined ? String(body.mean_brightness) : "unknown",
      status:
        evaluation.flags.includes("too_dark") || evaluation.flags.includes("overexposed")
          ? "Perlu Perhatian"
          : "Layak",
      detail: "Rentang kecerahan target 45 hingga 235 skala keabuan.",
    },
    {
      contribution_id: body.contribution_id,
      metric_name: "hand_tracking_coverage",
      measured_value:
        body.missing_landmark_ratio !== undefined
          ? `${Math.round((1 - body.missing_landmark_ratio) * 100)}%`
          : "unknown",
      status: evaluation.flags.includes("high_missing_hand_landmarks") ? "Perlu Perhatian" : "Layak",
      detail: "Keberadaan landmark tangan untuk tinjauan teknis (tidak menolak variasi daerah).",
    },
  ];

  await supabase.from("contribution_quality_checks").insert(checkRows);

  return new Response(
    JSON.stringify({
      ok: true,
      report_id: reportRow?.id ?? null,
      ...evaluation,
    }),
    { status: 200, headers: CORS_HEADERS }
  );
});
