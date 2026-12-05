'use client';

import Link from 'next/link';
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Globe,
  HelpCircle,
  Loader2,
  MessageSquare,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';
import { UI_COPY } from '@/lib/i18n';

export const DashboardFeature: React.FC = () => {
  const { user, isLoadingData, dataError, vocabulary, bookmarks } = useSignova();
  const rootRef = useRef<HTMLDivElement>(null);

  const lang = user.language ?? 'id';
  const copy = UI_COPY[lang].dashboard;
  const bookmarkedEntries = vocabulary.filter((v) => bookmarks.includes(v.id));

  const greetingName = user.isAuthenticated
    ? user.isGuest
      ? copy.guestName
      : user.name.split(' ')[0]
    : copy.visitorName;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;
    if (isLoadingData) return;
    if (user.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1) Hero floating module chips: converge on entrance + drift/spread on scroll
      const chips = gsap.utils.toArray<HTMLElement>('[data-dash-chip]', root);
      if (chips.length > 0) {
        gsap.fromTo(
          chips,
          { y: -18, scale: 0.88, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );

        chips.forEach((chip, idx) => {
          const xSpread = idx === 0 ? -18 : idx === 2 ? 18 : 0;
          const yDrift = idx === 1 ? -14 : -8;
          gsap.to(chip, {
            x: xSpread,
            y: yDrift,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-dash-hero]',
              start: 'top top+=80',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        });
      }

      // 2) Bento 3-card action grid staggered scale-in
      const bentoCards = gsap.utils.toArray<HTMLElement>('[data-dash-bento]', root);
      if (bentoCards.length > 0) {
        gsap.fromTo(
          bentoCards,
          { y: 36, scale: 0.92, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.68,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-dash-bento-grid]',
              start: 'top 90%',
              once: true,
            },
          }
        );
      }

      // 3) Saved vocabulary card reveal
      const savedCard = root.querySelector<HTMLElement>('[data-dash-saved]');
      if (savedCard) {
        gsap.fromTo(
          savedCard,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: savedCard,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      // 4) Alternating split-panel cross-slide
      gsap.utils.toArray<HTMLElement>('[data-dash-split]', root).forEach((panel) => {
        const left = panel.querySelector<HTMLElement>('[data-split-left]');
        const right = panel.querySelector<HTMLElement>('[data-split-right]');
        if (left) {
          gsap.fromTo(
            left,
            { x: -44, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.72,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: panel,
                start: 'top 85%',
                once: true,
              },
            }
          );
        }
        if (right) {
          gsap.fromTo(
            right,
            { x: 44, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.72,
              delay: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: panel,
                start: 'top 85%',
                once: true,
              },
            }
          );
        }
      });

      // 5) Scroll-drawn accent ribbon & fan-out shortcuts in dark footer card
      const footerCard = root.querySelector<HTMLElement>('[data-dash-footer]');
      const ribbonPath = root.querySelector<SVGPathElement>('[data-dash-ribbon]');
      const fanItems = gsap.utils.toArray<HTMLElement>('[data-dash-fan]', root);

      if (ribbonPath && footerCard) {
        const length = ribbonPath.getTotalLength();
        gsap.set(ribbonPath, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(ribbonPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: footerCard,
            start: 'top 90%',
            end: 'center 60%',
            scrub: 0.8,
          },
        });
      }

      if (fanItems.length > 0 && footerCard) {
        gsap.fromTo(
          fanItems,
          { y: 24, scale: 0.92, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: footerCard,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [isLoadingData, user.reducedMotion]);

  return (
    <div ref={rootRef} data-no-motion className="space-y-8">
      <div
        data-dash-hero
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E7E5E0]"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              data-dash-chip
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EAAE] text-[#141414] text-[11px] font-semibold"
            >
              <MessageSquare className="w-3 h-3" aria-hidden="true" />
              {copy.chipLive}
            </span>
            <span
              data-dash-chip
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCD3F4] text-[#141414] text-[11px] font-semibold"
            >
              <BookOpen className="w-3 h-3" aria-hidden="true" />
              {copy.chipVisual}
            </span>
            <span
              data-dash-chip
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F6D8BE] text-[#141414] text-[11px] font-semibold"
            >
              <Globe className="w-3 h-3" aria-hidden="true" />
              {copy.chipBisindo}
            </span>
          </div>

          <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
            {copy.eyebrow} : {user.regionalPreference}
          </span>
          <h1 className="font-serif text-[34px] sm:text-[44px] leading-[1.06] text-[#141414] mt-1">
            {copy.greetingPrefix} <span className="italic">{greetingName}.</span>
          </h1>
          <p className="text-sm text-[#595955] mt-1.5">
            {copy.focusPrefix} {user.purpose}. {copy.focusSuffix}
          </p>
        </div>

        <Link
          href="/communicate"
          className="signova-btn-luminous inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-xs sm:text-sm font-medium self-start md:self-auto"
        >
          {copy.primaryCta}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {dataError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#8A5205]/10 border border-[#8A5205]/35 text-xs text-[#8A5205]"
        >
          {dataError}
        </div>
      )}

      {isLoadingData ? (
        <div className="p-6 rounded-2xl bg-white border border-[#E7E5E0] flex items-center gap-2.5 text-sm text-[#595955]">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          {copy.loading}
        </div>
      ) : (
        <>
          <div data-dash-bento-grid className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Link
              data-dash-bento
              href="/communicate"
              className="signova-app-card text-left p-5 rounded-2xl bg-[#E5EAAE]/70 border border-[#D4DBA0] hover:bg-[#E5EAAE] flex flex-col justify-between min-h-[140px]"
            >
              <MessageSquare className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">{copy.cardCommunicateTitle}</div>
                <div className="text-xs text-[#343432] mt-1">{copy.cardCommunicateDesc}</div>
              </div>
            </Link>

            <Link
              data-dash-bento
              href="/communicate?tab=room"
              className="signova-app-card text-left p-5 rounded-2xl bg-white border border-[#E7E5E0] hover:bg-[#FAFAF8] flex flex-col justify-between min-h-[140px]"
            >
              <Users className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">{copy.cardRoomTitle}</div>
                <div className="text-xs text-[#595955] mt-1">{copy.cardRoomDesc}</div>
              </div>
            </Link>

            <Link
              data-dash-bento
              href="/lens?tab=visual-search"
              className="signova-app-card text-left p-5 rounded-2xl bg-[#DCD3F4]/55 border border-[#CCC0EB] hover:bg-[#DCD3F4]/80 flex flex-col justify-between min-h-[140px]"
            >
              <Search className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">{copy.cardLensTitle}</div>
                <div className="text-xs text-[#343432] mt-1">{copy.cardLensDesc}</div>
              </div>
            </Link>
          </div>

          <section data-dash-saved className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#141414]" aria-hidden="true" />
                <h2 className="text-base font-semibold">{copy.savedTitle}</h2>
              </div>
              <Link href="/lens" className="text-xs font-medium text-[#141414] underline">
                {copy.openDictionary}
              </Link>
            </div>

            {bookmarkedEntries.length === 0 ? (
              <div className="p-5 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center">
                <BookOpen className="w-5 h-5 mx-auto text-[#595955] mb-2" aria-hidden="true" />
                <p className="text-xs font-medium text-[#141414]">{copy.emptySavedTitle}</p>
                <p className="text-[11px] text-[#595955] mt-1">{copy.emptySavedDesc}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {bookmarkedEntries.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/lens/${entry.id}`}
                    className="w-full text-left p-3 rounded-xl bg-[#F8F7F4] hover:bg-[#DCD3F4]/40 border border-[#E7E5E0] transition flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#141414]">{entry.title}</div>
                      <div className="text-[11px] text-[#595955]">
                        {entry.categoryLabel} : {entry.region}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#595955]" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Alternating split-panel cross-slide workflow section */}
          <section className="space-y-4 overflow-hidden">
            <div className="pt-2">
              <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#595955]">
                {copy.workflowEyebrow}
              </span>
              <h2 className="font-serif text-[28px] sm:text-[34px] leading-[1.08] text-[#141414] mt-1">
                {copy.workflowTitleA} <span className="italic">{copy.workflowTitleB}</span>
              </h2>
            </div>

            <div
              data-dash-split
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
            >
              <div
                data-split-left
                className="lg:col-span-7 bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex px-2.5 py-1 rounded-full bg-[#E5EAAE] text-[#141414] text-[11px] font-semibold font-mono">
                    {copy.workflowStep1Tag}
                  </span>
                  <h3 className="font-serif text-[26px] leading-[1.12] text-[#141414] mt-3">
                    {copy.workflowStep1Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#595955] leading-relaxed mt-2">
                    {copy.workflowStep1Desc}
                  </p>
                </div>
                <div className="mt-5">
                  <Link
                    href="/communicate"
                    className="signova-btn-luminous inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#141414] text-white text-xs font-medium"
                  >
                    {copy.workflowStep1Cta}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div
                data-split-right
                className="lg:col-span-5 bg-[#E5EAAE]/45 border border-[#D4DBA0] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#343432]">
                  <span>TOKEN &rarr; KALIMAT</span>
                  <span>BISINDO</span>
                </div>
                <div className="my-4 flex flex-wrap gap-2">
                  {['SAYA', 'INGIN', 'BELAJAR'].map((token) => (
                    <span
                      key={token}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E7E5E0] font-mono text-xs font-semibold text-[#141414]"
                    >
                      {token}
                    </span>
                  ))}
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E7E5E0] text-xs font-medium text-[#141414]">
                  &ldquo;Saya ingin belajar.&rdquo;
                </div>
              </div>
            </div>

            <div
              data-dash-split
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
            >
              <div
                data-split-left
                className="lg:col-span-5 order-2 lg:order-1 bg-[#DCD3F4]/45 border border-[#CCC0EB] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-[#343432]">
                  <span>TOP-K PENCARIAN</span>
                  <span>LINTAS WILAYAH</span>
                </div>
                <div className="my-4 space-y-2">
                  {['TERIMA KASIH', 'SELAMAT PAGI', 'MAAF'].map((gloss, idx) => (
                    <div
                      key={gloss}
                      className="px-3 py-2 rounded-xl bg-white border border-[#E7E5E0] flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-[#141414]">{gloss}</span>
                      <span className="font-mono text-[11px] text-[#595955]">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                data-split-right
                className="lg:col-span-7 order-1 lg:order-2 bg-white border border-[#E7E5E0] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex px-2.5 py-1 rounded-full bg-[#DCD3F4] text-[#141414] text-[11px] font-semibold font-mono">
                    {copy.workflowStep2Tag}
                  </span>
                  <h3 className="font-serif text-[26px] leading-[1.12] text-[#141414] mt-3">
                    {copy.workflowStep2Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#595955] leading-relaxed mt-2">
                    {copy.workflowStep2Desc}
                  </p>
                </div>
                <div className="mt-5">
                  <Link
                    href="/lens"
                    className="signova-btn-luminous inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#141414] text-white text-xs font-medium"
                  >
                    {copy.workflowStep2Cta}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Scroll-drawn ribbon & fan-out quick module shortcuts */}
          <section
            data-dash-footer
            className="relative overflow-hidden rounded-2xl bg-[#141414] text-[#F8F7F4] p-6 sm:p-8"
          >
            <svg
              viewBox="0 0 900 220"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
              preserveAspectRatio="none"
            >
              <path
                data-dash-ribbon
                d="M -30 185 C 140 30, 290 210, 470 95 C 620 0, 740 190, 930 45"
                stroke="#E5EAAE"
                strokeOpacity="0.32"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-lg">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#E5EAAE]">
                  {copy.shortcutsEyebrow}
                </span>
                <h2 className="font-serif text-[28px] sm:text-[34px] leading-[1.08] mt-2">
                  {copy.shortcutsTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#C5C2B8] mt-2 leading-relaxed">
                  {copy.shortcutsDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  data-dash-fan
                  href="/pengaturan"
                  className="signova-btn-luminous-light inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#F8F7F4] text-[#141414] text-xs font-semibold"
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                  {copy.shortcutSettings}
                </Link>
                <Link
                  data-dash-fan
                  href="/bantuan"
                  className="signova-btn-luminous inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full border border-[#595955] text-[#F8F7F4] text-xs font-medium hover:bg-[#222220]"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {copy.shortcutHelp}
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
