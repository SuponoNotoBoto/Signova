'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion } from 'motion/react';
import { useSignova } from '@/context/SignovaContext';

type TransitionPhase = 'idle' | 'emblem' | 'wordmark' | 'holding' | 'revealing';

interface AuthTransitionContextValue {
  startAuthTransition: (destination: string) => void;
}

const AuthTransitionContext = createContext<AuthTransitionContextValue>({
  startAuthTransition: () => {},
});

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AuthTransitionPathWatcher: React.FC<{
  active: boolean;
  onRouteChanged: (pathname: string) => void;
}> = ({ active, onRouteChanged }) => {
  const pathname = usePathname();

  useEffect(() => {
    if (active) {
      onRouteChanged(pathname);
    }
  }, [active, onRouteChanged, pathname]);

  return null;
};

export const AuthTransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const { user } = useSignova();

  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const targetPathRef = useRef<string | null>(null);
  const arrivedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startAuthTransition = useCallback(
    (destination: string) => {
      const prefersReduced =
        user.reducedMotion ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (prefersReduced || typeof window === 'undefined') {
        router.push(destination);
        return;
      }

      clearTimers();
      targetPathRef.current = destination;
      arrivedRef.current = false;
      setPhase('emblem');

      // Step 1 -> Step 2: Expand "signova" wordmark & navigate underneath
      const tWordmark = window.setTimeout(() => {
        setPhase('wordmark');
        router.push(destination);
      }, 380);

      // Step 3: Hold briefly until route settles, or fail-safe reveal
      const tHolding = window.setTimeout(() => {
        if (arrivedRef.current) {
          setPhase('revealing');
        } else {
          setPhase('holding');
          const tFailSafe = window.setTimeout(() => {
            setPhase((curr) => (curr === 'holding' ? 'revealing' : curr));
          }, 1200);
          timersRef.current.push(tFailSafe);
        }
      }, 920);

      timersRef.current.push(tWordmark, tHolding);
    },
    [clearTimers, router, user.reducedMotion]
  );

  const handleRouteChanged = useCallback(
    (pathname: string) => {
      const target = targetPathRef.current;
      const arrived =
        (target && pathname === target) ||
        (pathname !== '/masuk' && pathname !== '/daftar' && pathname !== '/lupa-kata-sandi');

      if (!arrived) return;
      arrivedRef.current = true;

      if (phase === 'holding') {
        clearTimers();
        const tReveal = window.setTimeout(() => {
          setPhase('revealing');
        }, 120);
        timersRef.current.push(tReveal);
      }
    },
    [clearTimers, phase]
  );

  const showWordmark = phase === 'wordmark' || phase === 'holding' || phase === 'revealing';
  const isRevealing = phase === 'revealing';

  return (
    <AuthTransitionContext.Provider value={{ startAuthTransition }}>
      <Suspense fallback={null}>
        <AuthTransitionPathWatcher
          active={phase === 'wordmark' || phase === 'holding'}
          onRouteChanged={handleRouteChanged}
        />
      </Suspense>

      {children}

      {phase !== 'idle' && (
        <motion.div
          key="root-auth-curtain"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: isRevealing ? 0 : 1 }}
          transition={{ duration: isRevealing ? 0.52 : 0.28, ease: EASE_OUT }}
          onAnimationComplete={() => {
            if (isRevealing) {
              targetPathRef.current = null;
              arrivedRef.current = false;
              setPhase('idle');
            }
          }}
          className="fixed inset-0 z-50 bg-[#141414] flex items-center justify-center pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 45%, rgba(229, 234, 174, 0.12), transparent 62%)',
          }}
        >
          <motion.div
            initial={{ y: 0, scale: 1, opacity: 1 }}
            animate={
              isRevealing
                ? { y: '-34vh', scale: 0.78, opacity: 0 }
                : { y: 0, scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.48, ease: EASE_OUT }}
            className="inline-flex items-center gap-3.5 select-none"
          >
            <motion.span
              initial={{ scale: 0.72, opacity: 0, filter: 'blur(6px)' }}
              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.36, ease: EASE_OUT }}
              className="inline-flex shrink-0"
            >
              <img
                src="/images/logo-signova.png"
                alt=""
                width={26}
                height={48}
                className="h-12 w-auto object-contain brightness-0 invert block"
              />
            </motion.span>

            <motion.span
              initial={{ width: 0, opacity: 0, x: -10, filter: 'blur(5px)' }}
              animate={
                showWordmark
                  ? { width: 'auto', opacity: 1, x: 0, filter: 'blur(0px)' }
                  : { width: 0, opacity: 0, x: -10, filter: 'blur(5px)' }
              }
              transition={{ duration: 0.44, ease: EASE_OUT }}
              className="overflow-hidden inline-block font-sans font-semibold tracking-[-0.035em] lowercase text-[30px] leading-none text-[#F8F7F4] whitespace-nowrap"
            >
              signova
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AuthTransitionContext.Provider>
  );
};

export function useAuthTransition() {
  return useContext(AuthTransitionContext);
}
