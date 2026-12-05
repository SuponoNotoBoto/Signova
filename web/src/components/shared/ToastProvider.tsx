'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';

export type ToastType = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  durationMs: number;
  createdAt: number;
}

export interface ToastUpdatePayload {
  type: ToastType;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastApi {
  loading: (title: string, description?: string) => string;
  success: (title: string, description?: string, durationMs?: number) => string;
  error: (title: string, description?: string, durationMs?: number) => string;
  info: (title: string, description?: string, durationMs?: number) => string;
  update: (id: string, next: ToastUpdatePayload) => void;
  dismiss: (id: string) => void;
}

const DEFAULT_DURATIONS: Record<ToastType, number> = {
  loading: 0,
  success: 3600,
  error: 5000,
  info: 3600,
};

const MAX_VISIBLE_TOASTS = 4;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useSignova();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const counterRef = useRef(0);

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer]
  );

  const scheduleDismiss = useCallback(
    (id: string, durationMs: number) => {
      clearTimer(id);
      if (durationMs <= 0 || typeof window === 'undefined') return;
      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
      timersRef.current.set(id, timerId);
    },
    [clearTimer]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const pushToast = useCallback(
    (type: ToastType, title: string, description?: string, durationMs?: number) => {
      counterRef.current += 1;
      const id = `snv-toast-${counterRef.current}-${Date.now()}`;
      const resolvedDuration = durationMs ?? DEFAULT_DURATIONS[type];

      const nextItem: ToastItem = {
        id,
        type,
        title,
        description,
        durationMs: resolvedDuration,
        createdAt: Date.now(),
      };

      setToasts((prev) => {
        const next = [...prev, nextItem];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const evicted = next.slice(0, next.length - MAX_VISIBLE_TOASTS);
          evicted.forEach((t) => clearTimer(t.id));
          return next.slice(-MAX_VISIBLE_TOASTS);
        }
        return next;
      });

      if (type !== 'loading' && resolvedDuration > 0) {
        scheduleDismiss(id, resolvedDuration);
      }

      return id;
    },
    [clearTimer, scheduleDismiss]
  );

  const update = useCallback(
    (id: string, next: ToastUpdatePayload) => {
      const resolvedDuration = next.durationMs ?? DEFAULT_DURATIONS[next.type];

      setToasts((prev) => {
        const exists = prev.some((item) => item.id === id);
        if (!exists) {
          return [
            ...prev.slice(-(MAX_VISIBLE_TOASTS - 1)),
            {
              id,
              type: next.type,
              title: next.title,
              description: next.description,
              durationMs: resolvedDuration,
              createdAt: Date.now(),
            },
          ];
        }
        return prev.map((item) =>
          item.id === id
            ? {
                ...item,
                type: next.type,
                title: next.title,
                description: next.description,
                durationMs: resolvedDuration,
                createdAt: Date.now(),
              }
            : item
        );
      });

      if (next.type !== 'loading' && resolvedDuration > 0) {
        scheduleDismiss(id, resolvedDuration);
      } else {
        clearTimer(id);
      }
    },
    [clearTimer, scheduleDismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      loading: (title, description) => pushToast('loading', title, description, 0),
      success: (title, description, durationMs) => pushToast('success', title, description, durationMs),
      error: (title, description, durationMs) => pushToast('error', title, description, durationMs),
      info: (title, description, durationMs) => pushToast('info', title, description, durationMs),
      update,
      dismiss,
    }),
    [dismiss, pushToast, update]
  );

  const isReduced =
    user.reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  return (
    <ToastContext.Provider value={api}>
      {children}

      <MotionConfig reducedMotion={user.reducedMotion ? 'always' : 'user'}>
        <div
          aria-label="Notifikasi Signova"
          className="fixed top-4 left-4 right-4 sm:top-5 sm:right-5 sm:left-auto sm:w-[370px] z-[60] pointer-events-none flex flex-col gap-2.5"
        >
          <AnimatePresence initial={false}>
            {toasts.map((item) => {
              const isError = item.type === 'error';
              const topAccentClass =
                item.type === 'success'
                  ? 'bg-[#16805B]'
                  : item.type === 'error'
                  ? 'bg-[#B91C1C]'
                  : item.type === 'info'
                  ? 'bg-[#DCD3F4]'
                  : 'bg-[#141414]';

              const badgeClass =
                item.type === 'success'
                  ? 'bg-[#16805B]/12 text-[#16805B]'
                  : item.type === 'error'
                  ? 'bg-[#B91C1C]/10 text-[#B91C1C]'
                  : item.type === 'info'
                  ? 'bg-[#DCD3F4]/60 text-[#141414]'
                  : 'bg-[#E5EAAE]/75 text-[#141414]';

              const progressClass =
                item.type === 'success'
                  ? 'bg-[#16805B]'
                  : item.type === 'error'
                  ? 'bg-[#B91C1C]'
                  : item.type === 'info'
                  ? 'bg-[#858580]'
                  : 'bg-[#141414]';

              return (
                <motion.div
                  key={item.id}
                  layout={!isReduced}
                  role={isError ? 'alert' : 'status'}
                  aria-live={isError ? 'assertive' : 'polite'}
                  initial={isReduced ? { opacity: 1 } : { opacity: 0, y: -16, scale: 0.96 }}
                  animate={
                    isReduced
                      ? { opacity: 1 }
                      : isError
                      ? { opacity: 1, y: 0, scale: 1, x: [0, -5, 5, -3, 3, 0] }
                      : { opacity: 1, y: 0, scale: 1, x: 0 }
                  }
                  exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="pointer-events-auto relative overflow-hidden rounded-2xl bg-white border border-[#E7E5E0] shadow-[0_12px_32px_rgba(20,20,20,0.10)] font-sans text-[#141414]"
                >
                  <div className={`h-[2px] w-full ${topAccentClass}`} aria-hidden="true" />

                  <div className="p-3.5 pr-3 flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${badgeClass}`}
                      aria-hidden="true"
                    >
                      {item.type === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                      {item.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
                      {item.type === 'error' && <AlertCircle className="w-4 h-4" />}
                      {item.type === 'info' && <Info className="w-4 h-4" />}
                    </div>

                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="text-[13.5px] font-semibold leading-snug text-[#141414]">
                        {item.title}
                      </div>
                      {item.description && (
                        <p className="text-xs text-[#595955] mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => dismiss(item.id)}
                      aria-label="Tutup notifikasi"
                      className="p-1 rounded-lg text-[#595955] hover:text-[#141414] hover:bg-[#F8F7F4] transition shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {item.type === 'loading' ? (
                    <div className="h-[2px] w-full bg-[#E7E5E0] overflow-hidden" aria-hidden="true">
                      <div className="signova-toast-sweep h-full w-2/5 bg-[#141414]" />
                    </div>
                  ) : (
                    item.durationMs > 0 &&
                    !isReduced && (
                      <div className="h-[2px] w-full bg-[#E7E5E0]/70 overflow-hidden" aria-hidden="true">
                        <motion.div
                          key={`${item.id}-${item.type}-${item.createdAt}`}
                          initial={{ scaleX: 1 }}
                          animate={{ scaleX: 0 }}
                          transition={{ duration: item.durationMs / 1000, ease: 'linear' }}
                          style={{ transformOrigin: 'left' }}
                          className={`h-full w-full ${progressClass}`}
                        />
                      </div>
                    )
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus digunakan di dalam ToastProvider');
  }
  return ctx;
}
