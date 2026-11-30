import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Eye,
  Loader2,
  Play,
  RefreshCw,
  ShieldCheck,
  Square,
} from 'lucide-react';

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
}

export const CameraWorkspace: React.FC<CameraWorkspaceProps> = ({
  moduleAccent = 'lime',
  captureLabel = 'Mulai Pengenalan',
  stopCaptureLabel = 'Hentikan Pengenalan',
  isCapturing,
  onToggleCapture,
  systemState,
  onSystemStateChange,
  helperHint = 'Posisikan wajah, bahu, dan kedua tangan di dalam bingkai panduan dengan cahaya depan merata.',
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [demoCameraMode, setDemoCameraMode] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [showLandmarkGuide, setShowLandmarkGuide] = useState(false);
  const [cameraErrorMsg, setCameraErrorMsg] = useState<string | null>(null);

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
  };

  useEffect(() => {
    return () => {
      stopMediaStream();
    };
  }, []);

  const activateRealCamera = async (deviceIdOverride?: string) => {
    setCameraErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraErrorMsg(
        'Peramban ini tidak menyediakan akses WebRTC kamera langsung. Anda dapat menggunakan Mode Pratinjau Prototipe atau input teks manual.'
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
      setCameraActive(true);
      setDemoCameraMode(false);
      if (systemState === 'permission_denied' || systemState === 'camera_unavailable') {
        onSystemStateChange?.('ready');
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
          'Izin kamera ditolak oleh peramban. Berikan izin kamera pada bilah alamat atau gunakan Mode Simulasi Kamera Prototipe.'
        );
        onSystemStateChange?.('permission_denied');
      } else {
        setCameraErrorMsg(
          'Perangkat kamera tidak ditemukan atau sedang digunakan aplikasi lain. Anda dapat mengaktifkan Pratinjau Kamera Simulasi.'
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
    onSystemStateChange?.('ready');
  };

  const deactivateCamera = () => {
    stopMediaStream();
    setCameraActive(false);
    setDemoCameraMode(false);
    if (isCapturing) {
      onToggleCapture(false);
    }
  };

  const renderStatusPill = () => {
    if (!cameraActive) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#262624] text-[#E7E5E0] border border-[#3A3A36]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#747470]" />
          Kamera Nonaktif
        </span>
      );
    }
    switch (systemState) {
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#16805B]/20 text-[#A7F3D0] border border-[#16805B]/50">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {demoCameraMode ? 'Pelacakan Siap (Simulasi)' : 'Kamera Aktif — Siap Menangkap'}
          </span>
        );
      case 'no_hand':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#A16207]/25 text-[#FDE68A] border border-[#A16207]/50">
            <AlertCircle className="w-3.5 h-3.5" />
            Tidak Ada Tangan Terdeteksi
          </span>
        );
      case 'model_loading':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#262624] text-[#F8F7F4] border border-[#4A4A45]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Memuat Model Pengenalan...
          </span>
        );
      case 'model_unavailable':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/25 text-[#FECACA] border border-[#B91C1C]/60">
            <AlertCircle className="w-3.5 h-3.5" />
            Model AI Tidak Tersedia
          </span>
        );
      case 'camera_unavailable':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/25 text-[#FECACA] border border-[#B91C1C]/60">
            <AlertCircle className="w-3.5 h-3.5" />
            Kamera Tidak Tersedia
          </span>
        );
      case 'permission_denied':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/25 text-[#FECACA] border border-[#B91C1C]/60">
            <AlertCircle className="w-3.5 h-3.5" />
            Izin Kamera Ditolak
          </span>
        );
    }
  };

  return (
    <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden flex flex-col">
      {/* Header kontrol perangkat kamera */}
      <div className="px-4 py-3 border-b border-[#E7E5E0] flex flex-wrap items-center justify-between gap-2 bg-[#FAFAF8]">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${accentBadgeClass}`}>
            Input Visual Alami
          </span>
          <span className="text-xs text-[#747470] font-mono hidden sm:inline">
            1 capture = 1 isyarat terisolasi
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="camera-device-select" className="sr-only">
            Pilih perangkat kamera
          </label>
          <select
            id="camera-device-select"
            value={selectedDeviceId}
            onChange={(e) => {
              setSelectedDeviceId(e.target.value);
              if (cameraActive && !demoCameraMode) {
                activateRealCamera(e.target.value);
              }
            }}
            className="text-xs bg-white border border-[#E7E5E0] rounded-lg px-2.5 py-1.5 text-[#343432]"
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
            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition ${
              showLandmarkGuide && cameraActive
                ? 'bg-[#141414] text-white border-[#141414]'
                : 'bg-white text-[#343432] border-[#E7E5E0] disabled:opacity-45'
            }`}
            title="Tampilkan bingkai & panduan landmark simulasi"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Panduan Landmark</span>
          </button>
        </div>
      </div>

      {/* Permukaan Video Kamera (Tetap warna natural saat aktif, gelap tenang saat nonaktif) */}
      <div
        className={`relative bg-[#141414] w-full ${
          compact ? 'aspect-[16/10]' : 'aspect-[16/10] min-h-[280px]'
        } flex items-center justify-center overflow-hidden`}
      >
        {/* Elemen video WebRTC asli tanpa filter monokrom */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${
            cameraActive && !demoCameraMode ? 'block' : 'hidden'
          }`}
        />

        {/* Mode Simulasi Kamera Prototipe (warna natural ruang kerja tenang untuk evaluasi tanpa webcam fisik) */}
        {cameraActive && demoCameraMode && (
          <div className="w-full h-full bg-gradient-to-b from-[#25282A] to-[#1A1C1E] flex flex-col items-center justify-center p-6 text-center relative">
            <div className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono text-[#E5EAAE] mb-3">
              MODE SIMULASI KAMERA PROTOTIPE (TANpa WEBCAM FISIK)
            </div>
            <p className="text-sm text-[#F8F7F4] max-w-md font-medium">
              Umpan simulasi aktif untuk pengujian alur pengenalan, konfirmasi kandidat, dan penyusun kalimat.
            </p>
            <p className="text-xs text-[#A6A49E] mt-1.5 max-w-sm">
              Pada penggunaan nyata, area ini menampilkan video kamera warna asli secara langsung di peramban.
            </p>
          </div>
        )}

        {/* Status bar mengambang di bagian atas permukaan video */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          {renderStatusPill()}
          {isCapturing && cameraActive && systemState === 'ready' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-[#E5EAAE] text-[#141414] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#16805B] animate-pulse" />
              MENANGKAP ISYARAT
            </span>
          )}
        </div>

        {/* Panduan Posisi Tubuh & Landmark Overlay Opsional (Jujur tidak meniru AI aktif jika model mati) */}
        {cameraActive && (
          <div className="absolute inset-6 border border-dashed border-white/25 rounded-xl pointer-events-none flex flex-col justify-between p-3">
            <div className="flex justify-between text-[10px] font-mono text-white/60">
              <span>AREA PANDUAN BAHU & TANGAN</span>
              <span>JARAK IDEAL 60–90 CM</span>
            </div>

            {showLandmarkGuide && systemState === 'ready' && (
              <svg
                viewBox="0 0 300 160"
                className="w-56 h-32 mx-auto opacity-80"
                aria-label="Ilustrasi kerangka panduan posisi tangan prototipe"
              >
                {/* Garis panduan bahu & pergelangan simulasi terlabeli */}
                <line x1="95" y1="75" x2="205" y2="75" stroke="#E5EAAE" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="150" cy="42" r="14" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
                <line x1="95" y1="75" x2="72" y2="120" stroke="#E5EAAE" strokeWidth="1.8" />
                <line x1="205" y1="75" x2="225" y2="102" stroke="#E5EAAE" strokeWidth="1.8" />
                <circle cx="72" cy="120" r="4" fill="#E5EAAE" />
                <circle cx="225" cy="102" r="4" fill="#E5EAAE" />
                <circle cx="235" cy="88" r="3" fill="#DCD3F4" />
                <circle cx="242" cy="95" r="3" fill="#DCD3F4" />
              </svg>
            )}

            <div className="text-[11px] text-white/75 text-center bg-black/35 backdrop-blur-xs rounded-lg py-1 px-2.5 self-center">
              {showLandmarkGuide
                ? 'Overlay panduan posisi aktif (bukan pelacakan MediaPipe produksi)'
                : helperHint}
            </div>
          </div>
        )}

        {/* State Nonaktif yang Tenang & Editorial */}
        {!cameraActive && (
          <div className="px-6 py-8 text-center max-w-md flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#222220] border border-[#343432] flex items-center justify-center text-[#F8F7F4] mb-4">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="text-[#F8F7F4] font-medium text-base">
              Kamera belum diaktifkan
            </h3>
            <p className="text-[#A6A49E] text-xs leading-relaxed mt-1.5">
              Aktifkan kamera peramban untuk mulai memperagakan isyarat terisolasi, atau gunakan pratinjau simulasi untuk menguji alur prototipe.
            </p>

            {cameraErrorMsg && (
              <div className="mt-3 p-3 rounded-xl bg-[#B91C1C]/20 border border-[#B91C1C]/50 text-left text-xs text-[#FECACA]">
                {cameraErrorMsg}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => activateRealCamera()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F8F7F4] text-[#141414] text-xs font-semibold hover:bg-white transition"
              >
                <Camera className="w-3.5 h-3.5" />
                Aktifkan Kamera
              </button>
              <button
                type="button"
                onClick={activateDemoCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#242422] text-[#F8F7F4] border border-[#3E3E3A] text-xs font-medium hover:bg-[#2E2E2B] transition"
              >
                Gunakan Simulasi Prototipe
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bilah Aksi Bawah & Kontrol Privasi */}
      <div className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {cameraActive ? (
            <>
              <button
                type="button"
                disabled={systemState !== 'ready' && systemState !== 'no_hand'}
                onClick={() => onToggleCapture(!isCapturing)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition disabled:opacity-45 ${
                  isCapturing
                    ? 'bg-[#B91C1C] text-white'
                    : 'bg-[#141414] text-white hover:bg-[#2A2A28]'
                }`}
              >
                {isCapturing ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    {stopCaptureLabel}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {captureLabel}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={deactivateCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#343432] hover:bg-[#F8F7F4] transition"
              >
                <CameraOff className="w-3.5 h-3.5" />
                Nonaktifkan
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#747470]">
              <ShieldCheck className="w-4 h-4 text-[#16805B]" />
              Tanpa perekaman default & tanpa identifikasi wajah.
            </span>
          )}
        </div>

        {/* Penguji Status Kepercayaan / Perangkat (Transparan untuk Evaluasi Prototipe) */}
        {onSystemStateChange && (
          <div className="flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3 text-[#747470]" />
            <label htmlFor="sim-state-select" className="text-[11px] text-[#747470]">
              Uji Status:
            </label>
            <select
              id="sim-state-select"
              value={systemState}
              onChange={(e) => onSystemStateChange(e.target.value as CameraSystemState)}
              className="text-[11px] bg-[#F8F7F4] border border-[#E7E5E0] rounded-md px-2 py-1 text-[#343432]"
            >
              <option value="ready">Tangan Terdeteksi (Normal)</option>
              <option value="no_hand">Tidak Ada Tangan</option>
              <option value="model_loading">Model Memuat</option>
              <option value="model_unavailable">Model Tidak Tersedia</option>
              <option value="camera_unavailable">Kamera Tidak Tersedia</option>
              <option value="permission_denied">Izin Kamera Ditolak</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};
