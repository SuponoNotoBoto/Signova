'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  BrowserHandLandmarkTracker,
  drawHandLandmarksOverlay,
  interpolateMissingLandmarkFrames,
  resampleLandmarkSequence,
} from '@/ai/landmark-extractor';

export type CameraSystemState =
  | 'ready'
  | 'no_hand'
  | 'model_loading'
  | 'model_unavailable'
  | 'camera_unavailable'
  | 'permission_denied';

interface CameraWorkspaceProps {
  moduleAccent?: 'lime' | 'peach' | 'lavender';
  captureLabel?: string;
  stopCaptureLabel?: string;
  isCapturing: boolean;
  onToggleCapture: (nextCapturing: boolean) => void;
  systemState: CameraSystemState;
  onSystemStateChange?: (state: CameraSystemState) => void;
  helperHint?: string;
  compact?: boolean;
  demoModeEnabled?: boolean;
  onToggleDemoMode?: (enabled: boolean) => void;
  onCapturedLandmarks?: (
    sequence: number[][],
    stats: { frameCount: number; missingRatio: number; timestampMs?: number }
  ) => void;
  onLiveSlidingWindow?: (
    sequence: number[][],
    stats: { frameCount: number; missingRatio: number; timestampMs?: number }
  ) => void;
  onHandPresenceChange?: (handsCount: number) => void;
  detectedOverlay?: {
    gloss: string;
    confidence?: number;
    subtitle?: string;
  } | null;
}

export const CameraWorkspace: React.FC<CameraWorkspaceProps> = ({
  moduleAccent = 'lime',
  isCapturing,
  onToggleCapture,
  systemState,
  onSystemStateChange,
  helperHint = 'Posisikan wajah, bahu, dan kedua tangan di dalam bingkai panduan dengan cahaya depan merata.',
  compact = false,
  demoModeEnabled = false,
  onToggleDemoMode,
  onCapturedLandmarks,
  onLiveSlidingWindow,
  onHandPresenceChange,
  detectedOverlay = null,
}) => {
  const selectDeviceId = useId();
  const selectStateId = useId();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackerRef = useRef<BrowserHandLandmarkTracker | null>(null);
  const capturedBufferRef = useRef<number[][]>([]);
  const detectedCountRef = useRef(0);
  const totalCountRef = useRef(0);

  const [cameraActive, setCameraActive] = useState(false);
  const [demoCameraMode, setDemoCameraMode] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [showLandmarkGuide, setShowLandmarkGuide] = useState(true);
  const [trackerStatus, setTrackerStatus] = useState<'idle' | 'loading' | 'active' | 'error'>('idle');
  const [liveHandsCount, setLiveHandsCount] = useState(0);
  const [capturedFramesCount, setCapturedFramesCount] = useState(0);
  const [cameraErrorMsg, setCameraErrorMsg] = useState<string | null>(null);

  const isCapturingRef = useRef(isCapturing);
  const showLandmarkGuideRef = useRef(showLandmarkGuide);
  const onLiveSlidingWindowRef = useRef(onLiveSlidingWindow);
  const onHandPresenceChangeRef = useRef(onHandPresenceChange);
  const lastReportedHandsRef = useRef(-1);
  const rollingBufferRef = useRef<Array<{ vector: number[]; detected: boolean }>>([]);
  const lastLiveEmitRef = useRef(0);
  useEffect(() => {
    isCapturingRef.current = isCapturing;
  }, [isCapturing]);
  useEffect(() => {
    showLandmarkGuideRef.current = showLandmarkGuide;
  }, [showLandmarkGuide]);
  useEffect(() => {
    onLiveSlidingWindowRef.current = onLiveSlidingWindow;
  }, [onLiveSlidingWindow]);
  useEffect(() => {
    onHandPresenceChangeRef.current = onHandPresenceChange;
  }, [onHandPresenceChange]);

  const accentBadgeClass = {
    lime: 'bg-[#E5EAAE] text-[#141414]',
    peach: 'bg-[#F6D8BE] text-[#141414]',
    lavender: 'bg-[#DCD3F4] text-[#141414]',
  }[moduleAccent];

  const stopMediaStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  useEffect(() => {
    return () => {
      stopMediaStream();
      trackerRef.current?.dispose();
    };
  }, []);

  // Run live MediaPipe HandLandmarker when a real webcam feed is active
  useEffect(() => {
    if (!cameraActive || demoCameraMode) return;

    let cancelled = false;
    let rafId = 0;
    rollingBufferRef.current = [];
    lastLiveEmitRef.current = 0;

    const startTracking = async () => {
      setTrackerStatus('loading');
      if (!trackerRef.current) {
        trackerRef.current = new BrowserHandLandmarkTracker();
      }
      const ready = await trackerRef.current.init();
      if (cancelled) return;
      if (!ready) {
        setTrackerStatus('error');
        return;
      }
      setTrackerStatus('active');

      const loop = () => {
        if (cancelled) return;
        const video = videoRef.current;
        const tracker = trackerRef.current;
        if (video && tracker) {
          const detection = tracker.detectFrame(video, performance.now());
          if (detection) {
            setLiveHandsCount(detection.handsDetected);
            if (detection.handsDetected !== lastReportedHandsRef.current) {
              lastReportedHandsRef.current = detection.handsDetected;
              onHandPresenceChangeRef.current?.(detection.handsDetected);
            }
            if (isCapturingRef.current) {
              capturedBufferRef.current.push(detection.vector);
              totalCountRef.current += 1;
              if (detection.handsDetected > 0) detectedCountRef.current += 1;
              setCapturedFramesCount(totalCountRef.current);
            }
            if (onLiveSlidingWindowRef.current) {
              // Maintain a rolling 30-frame buffer for automatic live sign prediction
              rollingBufferRef.current.push({
                vector: detection.vector,
                detected: detection.handsDetected > 0,
              });
              if (rollingBufferRef.current.length > 30) {
                rollingBufferRef.current.shift();
              }
              const now = performance.now();
              if (now - lastLiveEmitRef.current >= 700 && rollingBufferRef.current.length >= 6) {
                const detectedInWindow = rollingBufferRef.current.filter((f) => f.detected).length;
                if (detectedInWindow >= 2) {
                  lastLiveEmitRef.current = now;
                  const filled = interpolateMissingLandmarkFrames(
                    rollingBufferRef.current.map((f) => f.vector),
                    3
                  );
                  const resampled = resampleLandmarkSequence(filled, 30);
                  const missingRatio = Number(
                    (1 - detectedInWindow / rollingBufferRef.current.length).toFixed(4)
                  );
                  onLiveSlidingWindowRef.current(resampled, {
                    frameCount: rollingBufferRef.current.length,
                    missingRatio,
                    timestampMs: Date.now(),
                  });
                }
              }
            }
            if (canvasRef.current && showLandmarkGuideRef.current) {
              if (
                video.videoWidth > 0 &&
                (canvasRef.current.width !== video.videoWidth ||
                  canvasRef.current.height !== video.videoHeight)
              ) {
                canvasRef.current.width = video.videoWidth;
                canvasRef.current.height = video.videoHeight;
              }
              drawHandLandmarksOverlay(canvasRef.current, detection.hands);
            } else if (canvasRef.current) {
              const ctx = canvasRef.current.getContext('2d');
              ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            }
          }
        }
        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
    };

    void startTracking();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [cameraActive, demoCameraMode]);

  const activateRealCamera = async (deviceIdOverride?: string) => {
    setCameraErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraErrorMsg(
        'Peramban ini tidak menyediakan akses kamera WebRTC langsung. Anda dapat mengaktifkan Mode Demonstrasi atau menggunakan input teks manual.'
      );
      onSystemStateChange?.('camera_unavailable');
      return;
    }

    try {
      stopMediaStream();
      const targetDevice = deviceIdOverride ?? selectedDeviceId;
      const constraints: MediaStreamConstraints = {
        video: targetDevice
          ? { deviceId: { exact: targetDevice }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      capturedBufferRef.current = [];
      rollingBufferRef.current = [];
      detectedCountRef.current = 0;
      totalCountRef.current = 0;
      lastLiveEmitRef.current = 0;
      setCapturedFramesCount(0);
      setCameraActive(true);
      setDemoCameraMode(false);
      onToggleCapture(true);
      if (systemState === 'permission_denied' || systemState === 'camera_unavailable') {
        onSystemStateChange?.(demoModeEnabled ? 'ready' : 'model_unavailable');
      }

      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
      setDevices(videoInputs);
      if (!selectedDeviceId && videoInputs[0]?.deviceId) {
        setSelectedDeviceId(videoInputs[0].deviceId);
      }
    } catch (err: unknown) {
      const errorName = err instanceof DOMException ? err.name : '';
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
        setCameraErrorMsg(
          'Izin kamera ditolak oleh peramban. Berikan izin kamera pada bilah alamat atau gunakan Mode Demonstrasi terlabeli.'
        );
        onSystemStateChange?.('permission_denied');
      } else {
        setCameraErrorMsg(
          'Perangkat kamera tidak ditemukan atau sedang dipakai aplikasi lain. Anda dapat mengaktifkan Mode Demonstrasi atau input teks manual.'
        );
        onSystemStateChange?.('camera_unavailable');
      }
      setCameraActive(false);
    }
  };

  const activateDemoCamera = () => {
    stopMediaStream();
    setCameraErrorMsg(null);
    setCameraActive(true);
    setDemoCameraMode(true);
    onToggleDemoMode?.(true);
    onSystemStateChange?.('ready');
    onToggleCapture(true);
  };

  const deactivateCamera = () => {
    if (cameraActive && !demoCameraMode && onCapturedLandmarks && totalCountRef.current > 0) {
      const total = totalCountRef.current;
      const filled = interpolateMissingLandmarkFrames(capturedBufferRef.current, 3);
      const resampled = resampleLandmarkSequence(filled, 30);
      const missingRatio = Number((1 - detectedCountRef.current / total).toFixed(4));
      onCapturedLandmarks(resampled, { frameCount: total, missingRatio });
    }
    stopMediaStream();
    setCameraActive(false);
    setDemoCameraMode(false);
    setLiveHandsCount(0);
    setCapturedFramesCount(0);
    if (isCapturing) {
      onToggleCapture(false);
    }
  };

  const renderStatusPill = () => {
    if (!cameraActive) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#262624] text-[#F8F7F4] border border-[#4A4A45]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#A6A49E]" aria-hidden="true" />
          Kamera Nonaktif
        </span>
      );
    }
    switch (systemState) {
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#16805B]/25 text-[#ECFDF5] border border-[#16805B]/60">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            {demoCameraMode || demoModeEnabled
              ? 'Mode Demonstrasi: Siap Diuji'
              : 'Kamera Aktif: Siap Menangkap'}
          </span>
        );
      case 'no_hand':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#8A5205]/30 text-[#FEF3C7] border border-[#A16207]/60">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Tidak Ada Tangan Terdeteksi
          </span>
        );
      case 'model_loading':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#262624] text-[#F8F7F4] border border-[#4A4A45]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            Memuat Model Pengenalan...
          </span>
        );
      case 'model_unavailable':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#8A5205]/35 text-[#FEF3C7] border border-[#A16207]/70">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Model AI Belum Tersedia
          </span>
        );
      case 'camera_unavailable':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/35 text-[#FEE2E2] border border-[#B91C1C]/70">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Kamera Tidak Tersedia
          </span>
        );
      case 'permission_denied':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/35 text-[#FEE2E2] border border-[#B91C1C]/70">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Izin Kamera Ditolak
          </span>
        );
    }
  };

  return (
    <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2 bg-[#FAFAF8]">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${accentBadgeClass}`}>
            Input Visual Alami
          </span>
          <span className="text-xs text-[#595955] font-mono hidden sm:inline">
            1 capture = 1 isyarat terisolasi
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={selectDeviceId} className="text-xs text-[#343432] font-medium">
            Kamera:
          </label>
          <select
            id={selectDeviceId}
            value={selectedDeviceId}
            onChange={(e) => {
              setSelectedDeviceId(e.target.value);
              if (cameraActive && !demoCameraMode) {
                void activateRealCamera(e.target.value);
              }
            }}
            className="text-xs bg-white border border-[#858580] rounded-lg px-2.5 py-1.5 text-[#141414] min-h-[36px]"
          >
            {devices.length === 0 ? (
              <option value="">Kamera Default Perangkat</option>
            ) : (
              devices.map((dev, idx) => (
                <option key={dev.deviceId || idx} value={dev.deviceId}>
                  {dev.label || `Kamera ${idx + 1}`}
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={() => setShowLandmarkGuide((v) => !v)}
            disabled={!cameraActive}
            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition min-h-[36px] ${
              showLandmarkGuide && cameraActive
                ? 'bg-[#141414] text-white border-[#141414]'
                : 'bg-white text-[#141414] border-[#858580] disabled:opacity-45'
            }`}
            title="Tampilkan bingkai dan panduan landmark"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Panduan Landmark</span>
          </button>
        </div>
      </div>

      <div
        className={`relative bg-[#141414] w-full ${
          compact ? 'aspect-[16/10]' : 'aspect-[16/10] min-h-[280px]'
        } flex items-center justify-center overflow-hidden`}
      >
        <video
          ref={videoRef}
          width={1280}
          height={800}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${
            cameraActive && !demoCameraMode ? 'block' : 'hidden'
          }`}
        />

        <canvas
          ref={canvasRef}
          width={1280}
          height={800}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
            cameraActive && !demoCameraMode && showLandmarkGuide ? 'block' : 'hidden'
          }`}
        />

        {cameraActive && demoCameraMode && (
          <div className="w-full h-full bg-[#1C1D1F] flex flex-col items-center justify-center p-6 text-center relative">
            <div className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-mono text-[#E5EAAE] mb-3">
              MODE DEMONSTRASI KAMERA (BUKAN INFERENSI AI LANGSUNG)
            </div>
            <p className="text-sm text-[#F8F7F4] max-w-md font-medium">
              Pratinjau simulasi aktif untuk menguji alur konfirmasi kandidat dan penyusun kalimat.
            </p>
            <p className="text-xs text-[#C5C2B8] mt-1.5 max-w-sm">
              Saat kamera fisik aktif, area ini menampilkan video warna asli secara langsung di peramban.
            </p>
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-2">
            {renderStatusPill()}
            {cameraActive && !demoCameraMode && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-black/70 text-[#F8F7F4] border border-white/15">
                {trackerStatus === 'loading'
                  ? 'Pelacak Tangan: Memuat...'
                  : trackerStatus === 'error'
                    ? 'Pelacak Tangan: Gagal Dimuat'
                    : `Pelacak Tangan: ${liveHandsCount} Tangan`}
              </span>
            )}
          </div>
          {isCapturing && cameraActive && systemState === 'ready' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-[#E5EAAE] text-[#141414] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#16805B]" aria-hidden="true" />
              MENANGKAP ISYARAT ({capturedFramesCount} frame)
            </span>
          )}
        </div>

        {cameraActive && (
          <div className="absolute inset-6 border border-dashed border-white/30 rounded-xl pointer-events-none flex flex-col justify-between p-3">
            <div className="flex justify-between text-[10px] font-mono text-white/80">
              <span>AREA PANDUAN BAHU & TANGAN</span>
              <span>JARAK IDEAL 60-90 CM</span>
            </div>

            {showLandmarkGuide && demoCameraMode && (
              <svg
                viewBox="0 0 300 160"
                width={224}
                height={128}
                className="w-56 h-32 mx-auto opacity-85"
                role="img"
                aria-label="Ilustrasi kerangka panduan posisi tangan"
              >
                <line
                  x1="95"
                  y1="75"
                  x2="205"
                  y2="75"
                  stroke="#E5EAAE"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle cx="150" cy="42" r="14" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
                <line x1="95" y1="75" x2="72" y2="120" stroke="#E5EAAE" strokeWidth="1.8" />
                <line x1="205" y1="75" x2="225" y2="102" stroke="#E5EAAE" strokeWidth="1.8" />
                <circle cx="72" cy="120" r="4" fill="#E5EAAE" />
                <circle cx="225" cy="102" r="4" fill="#E5EAAE" />
                <circle cx="235" cy="88" r="3" fill="#DCD3F4" />
                <circle cx="242" cy="95" r="3" fill="#DCD3F4" />
              </svg>
            )}

            {detectedOverlay?.gloss ? (
              <div
                role="status"
                aria-live="polite"
                className={`self-center max-w-[92%] rounded-2xl bg-[#141414]/90 backdrop-blur-md px-5 py-2.5 border-2 shadow-xl text-center ${
                  moduleAccent === 'lavender' ? 'border-[#DCD3F4]' : 'border-[#E5EAAE]'
                }`}
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#C5C2B8]">
                  {detectedOverlay.subtitle || 'Isyarat Terdeteksi'}
                </div>
                <div className="flex items-center justify-center gap-2.5 mt-0.5">
                  <span
                    className={`text-2xl sm:text-3xl font-bold tracking-wide ${
                      moduleAccent === 'lavender' ? 'text-[#DCD3F4]' : 'text-[#E5EAAE]'
                    }`}
                  >
                    {detectedOverlay.gloss}
                  </span>
                  {typeof detectedOverlay.confidence === 'number' && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-xs font-mono font-semibold">
                      {Math.round(detectedOverlay.confidence * 100)}%
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-[11px] text-white text-center bg-black/55 rounded-lg py-1 px-2.5 self-center">
                {showLandmarkGuide
                  ? 'Overlay panduan posisi aktif (panduan visual posisi)'
                  : helperHint}
              </div>
            )}
          </div>
        )}

        {!cameraActive && (
          <div className="px-6 py-8 text-center max-w-md flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#222220] border border-[#343432] flex items-center justify-center text-[#F8F7F4] mb-4">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-[#F8F7F4] font-medium text-base">Kamera belum diaktifkan</h3>
            <p className="text-[#C5C2B8] text-xs leading-relaxed mt-1.5">
              Aktifkan kamera peramban untuk memperagakan isyarat terisolasi, atau aktifkan Mode
              Demonstrasi terlabeli untuk menguji alur antarmuka.
            </p>

            {cameraErrorMsg && (
              <div
                role="alert"
                className="mt-3 p-3 rounded-xl bg-[#B91C1C]/25 border border-[#B91C1C]/60 text-left text-xs text-[#FEE2E2]"
              >
                {cameraErrorMsg}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void activateRealCamera()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#F8F7F4] text-[#141414] text-xs font-semibold hover:bg-white transition"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                Aktifkan Kamera
              </button>
              <button
                type="button"
                onClick={activateDemoCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#242422] text-[#F8F7F4] border border-[#595955] text-xs font-medium hover:bg-[#2E2E2B] transition"
              >
                Mode Demonstrasi
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {cameraActive ? (
            <button
              type="button"
              onClick={deactivateCamera}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full border border-[#858580] text-xs font-semibold text-[#141414] hover:bg-[#F8F7F4] transition"
            >
              <CameraOff className="w-3.5 h-3.5" aria-hidden="true" />
              Nonaktifkan Kamera
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#595955]">
              <ShieldCheck className="w-4 h-4 text-[#16805B]" aria-hidden="true" />
              Tanpa perekaman default dan tanpa identifikasi wajah.
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onToggleDemoMode && (
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432] px-2.5 py-1.5 rounded-lg border border-[#E7E5E0] bg-[#F8F7F4]">
              <input
                type="checkbox"
                checked={demoModeEnabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onToggleDemoMode(checked);
                  if (checked) {
                    onSystemStateChange?.('ready');
                  } else if (!demoCameraMode) {
                    onSystemStateChange?.('model_unavailable');
                  }
                }}
              />
              <span>Mode Demonstrasi</span>
            </label>
          )}

          {onSystemStateChange && (
            <div className="flex items-center gap-1.5">
              <RefreshCw className="w-3 h-3 text-[#595955]" aria-hidden="true" />
              <label htmlFor={selectStateId} className="text-xs text-[#343432]">
                Status Uji:
              </label>
              <select
                id={selectStateId}
                value={systemState}
                onChange={(e) => onSystemStateChange(e.target.value as CameraSystemState)}
                className="text-xs bg-[#F8F7F4] border border-[#858580] rounded-md px-2 py-1 text-[#141414] min-h-[34px]"
              >
                <option value="ready">Siap Menangkap</option>
                <option value="no_hand">Tidak Ada Tangan</option>
                <option value="model_loading">Model Memuat</option>
                <option value="model_unavailable">Model Belum Tersedia</option>
                <option value="camera_unavailable">Kamera Tidak Tersedia</option>
                <option value="permission_denied">Izin Kamera Ditolak</option>
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
