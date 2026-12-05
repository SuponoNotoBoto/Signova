'use client';

import { usePathname } from 'next/navigation';
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useSignova } from '@/context/SignovaContext';

const CARD_SELECTOR =
  '[class*="rounded-2xl"][class*="border"], [class*="rounded-xl"][class*="border"][class*="bg-white"]';
const BIG_HEADING_CLASS = /(text-\[28px\]|text-2xl|text-xl|text-lg|font-serif)/;

/**
 * Brings the landing-page motion language into the authenticated workspace:
 * Lenis smooth scroll, GSAP ScrollTrigger word-by-word headings and card reveals,
 * card hover lift, and luminous hover/press feedback on secondary buttons.
 * All of it is applied by scanning the page DOM so individual features stay untouched.
 */
export const WorkspaceMotion: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useSignova();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = user.reducedMotion;

  // Lenis smooth scrolling (synced with GSAP ticker / ScrollTrigger)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const prevBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.documentElement.style.scrollBehavior = prevBehavior;
    };
  }, [reduced]);

  // Scroll reveals, word headings, hover/press enhancements
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {}, root);

    const splitHeading = (el: HTMLElement): HTMLElement[] | null => {
      if (el.dataset.motionSplit) return null;
      if (el.childNodes.length !== 1 || el.firstChild?.nodeType !== Node.TEXT_NODE) return null;
      const text = el.textContent?.trim() ?? '';
      if (!text || text.length > 140) return null;
      el.dataset.motionSplit = '1';
      el.setAttribute('aria-label', text);
      el.textContent = '';
      const words = text.split(/\s+/);
      const inner: HTMLElement[] = [];
      words.forEach((word, idx) => {
        const outer = document.createElement('span');
        outer.className = 'inline-block overflow-hidden align-bottom';
        outer.style.paddingBottom = '0.14em';
        outer.style.marginBottom = '-0.14em';
        outer.setAttribute('aria-hidden', 'true');
        const span = document.createElement('span');
        span.className = 'signova-word inline-block will-change-transform';
        span.textContent = word;
        outer.appendChild(span);
        el.appendChild(outer);
        if (idx < words.length - 1) el.appendChild(document.createTextNode(' '));
        inner.push(span);
      });
      return inner;
    };

    const inViewport = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.94;
    };

    const scan = () => {
      // 1) Headings: word-by-word reveal
      root.querySelectorAll<HTMLElement>('h1, h2').forEach((heading) => {
        const isBig = heading.tagName === 'H1' || BIG_HEADING_CLASS.test(heading.className);
        if (!isBig) return;
        const words = splitHeading(heading);
        if (!words) return;
        gsap.set(words, { yPercent: 115, opacity: 0 });
        const animate = () =>
          gsap.to(words, {
            yPercent: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform',
          });
        if (inViewport(heading)) {
          animate();
        } else {
          ScrollTrigger.create({ trigger: heading, start: 'top 90%', once: true, onEnter: animate });
        }
      });

      // 2) Cards: staggered reveal + hover lift
      const pending: HTMLElement[] = [];
      root.querySelectorAll<HTMLElement>(CARD_SELECTOR).forEach((card) => {
        if (card.dataset.motion) return;
        if (card.parentElement?.closest('[data-motion="card"]')) return;
        if (card.closest('[role="dialog"], [data-no-motion]')) return;
        const style = window.getComputedStyle(card);
        if (style.position === 'fixed' || style.position === 'absolute') return;
        card.dataset.motion = 'card';
        pending.push(card);
      });

      const visible = pending.filter(inViewport);
      const later = pending.filter((c) => !visible.includes(c));

      const reveal = (targets: HTMLElement[]) => {
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          onComplete: () => {
            targets.forEach((card) => {
              const rect = card.getBoundingClientRect();
              const interactive = card.querySelector('input, textarea, select, video, canvas');
              if (!interactive && rect.width < 560 && rect.height < 380) {
                card.classList.add('signova-app-card');
              }
            });
          },
        });
      };

      if (pending.length > 0) gsap.set(pending, { opacity: 0, y: 30, scale: 0.985 });
      if (visible.length > 0) reveal(visible);
      if (later.length > 0) {
        ScrollTrigger.batch(later, {
          start: 'top 94%',
          once: true,
          onEnter: (batch) => reveal(batch as HTMLElement[]),
        });
      }

      // 3) Luminous hover/press on secondary pill buttons
      root.querySelectorAll<HTMLElement>('button, a').forEach((el) => {
        if (
          el.classList.contains('signova-btn-luminous') ||
          el.classList.contains('signova-btn-luminous-light')
        ) {
          return;
        }
        const cls = typeof el.className === 'string' ? el.className : '';
        if (!cls.includes('rounded-full') || !/px-/.test(cls)) return;
        if (/\b(absolute|fixed|sticky)\b/.test(cls)) return;
        if (cls.includes('border-[#858580]') || cls.includes('bg-white')) {
          el.classList.add('signova-btn-luminous-light');
        }
      });

      // 4) Keep Lenis from hijacking nested scroll areas
      root
        .querySelectorAll<HTMLElement>(
          '[class*="overflow-y-auto"], [class*="overflow-auto"], [class*="overflow-x-auto"]'
        )
        .forEach((el) => el.setAttribute('data-lenis-prevent', ''));
    };

    ctx.add(scan);
    scan();

    let timer: number | undefined;
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ctx.add(scan), 120);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      ctx.revert();
    };
  }, [pathname, reduced]);

  return <div ref={rootRef}>{children}</div>;
};
