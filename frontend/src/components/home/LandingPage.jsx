import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { attachHeavyGsapScroll } from '../../utils/heavyGsapScroll';
import { useAmbientSound } from '../AmbientSoundButton';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

import heroCard4 from '../../assets/landing/hero-card-4.jpg';
import heroKeyboard from '../../assets/landing/hero-keyboard.png';
import heroKeyhole from '../../assets/landing/hero-keyhole.png';
import heroCrowd from '../../assets/landing/hero-crowd.png';
import capabilityIngestion from '../../assets/landing/capability-ingestion.jpg';
import capabilityExtraction from '../../assets/landing/capability-extraction.jpg';
import capabilityAnalysis from '../../assets/landing/capability-analysis.jpg';
import capabilityDossiers from '../../assets/landing/capability-dossiers.jpg';

const WORD_BEFORE = 'BEYOND';
const WORD_AFTER = 'THE';
const LINE_TWO = 'HEADLINE';

const HERO_CARDS = [
  { src: heroCard4, alt: 'Investigator monitoring encrypted records', rim: '#38BDF8' },
  { src: heroKeyboard, alt: 'Control key uncovering hidden access', rim: '#FF5A26' },
  { src: heroKeyhole, alt: 'Peering behind the curtain of secrecy', rim: '#FDE047' },
  { src: heroCrowd, alt: 'Spotting the signal in the crowd', rim: '#4ADE80' },
];

const STATEMENT_TOKENS = [
  { text: 'Eden', font: 'sans', start: 0.55, end: 0.59 },
  { text: 'investigates', font: 'sans', start: 0.57, end: 0.62 },
  { text: "what's", font: 'sans', start: 0.6, end: 0.65 },
  { text: 'unseen', font: 'sans', start: 0.63, end: 0.68, breakAfter: true },
  { text: 'across', font: 'sans', start: 0.66, end: 0.71 },
  { text: 'Public Data', font: 'display', start: 0.69, end: 0.75, breakAfter: true },
  { text: 'and', font: 'sans', start: 0.73, end: 0.78 },
  { text: 'turns', font: 'sans', start: 0.76, end: 0.81 },
  { text: 'scattered', font: 'sans', start: 0.79, end: 0.84 },
  { text: 'evidence', font: 'sans', start: 0.82, end: 0.87, breakAfter: true },
  { text: 'into', font: 'sans', start: 0.85, end: 0.9 },
  { text: 'one', font: 'sans', start: 0.88, end: 0.93 },
  { text: 'clear', font: 'sans', start: 0.9, end: 0.95 },
  { text: 'story.', font: 'sans', start: 0.92, end: 0.97 },
];

function Starburst({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 0L18.9 9.4L27.3 4.7L22.6 13.1L32 16L22.6 18.9L27.3 27.3L18.9 22.6L16 32L13.1 22.6L4.7 27.3L9.4 18.9L0 16L9.4 13.1L4.7 4.7L13.1 9.4L16 0Z" />
    </svg>
  );
}

function HeroLockup({
  textColor,
  starColor,
  isZoomed,
  scrollYProgress,
  withCard = false,
}) {
  const fallbackScroll = useMotionValue(0);
  const progress = scrollYProgress || fallbackScroll;

  const [activeCard, setActiveCard] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [heroTextHidden, setHeroTextHidden] = useState(false);

  useMotionValueEvent(progress, 'change', (latest) => {
    const scrolled = latest > 0.03;
    if (scrolled !== hasScrolled) {
      setHasScrolled(scrolled);
    }
    const hidden = latest >= 0.16;
    if (hidden !== heroTextHidden) {
      setHeroTextHidden(hidden);
    }
  });

  useEffect(() => {
    if (!withCard || !isZoomed || hasScrolled) return;
    const interval = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % HERO_CARDS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [withCard, isZoomed, hasScrolled]);

  const textFade = useTransform(progress, (p) => {
    if (p <= 0) return 1;
    if (p >= 0.16) return 0;
    return 1 - p / 0.16;
  });
  const textScale = useTransform(progress, [0, 0.12], [1, 1.06], { clamp: true });

  // Native-size expansion (width/height in vmax, no scale down-rasterization) so image stays 1:1 razor-sharp
  const cardSize = useTransform(progress, [0, 0.42], ['10.5vmax', '128vmax']);
  const cardRotate = useTransform(progress, [0, 0.34], [-5, 0]);
  const cardRadius = useTransform(progress, [0, 0.4], ['22px', '0px']);
  const cardBorder = useTransform(progress, [0, 0.42], ['2.5px', '22px']);
  const cardX = useTransform(progress, [0, 0.4], [0, -110]);
  const cardY = useTransform(progress, [0, 0.4], [0, 65]);
  const bgScrimOpacity = useTransform(progress, [0.28, 0.42], [0, 0.35]);

  return (
    <motion.div
      initial={{ scale: 0.44 }}
      animate={{ scale: isZoomed ? 1 : 0.44 }}
      transition={{
        duration: 1.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="select-none text-center px-4 origin-center will-change-transform"
    >
      {/* Subtle eyebrow subtitle like reference */}
      {withCard ? (
        <motion.div
          style={{ opacity: textFade }}
          className={`relative z-20 mb-8 ${heroTextHidden ? 'invisible pointer-events-none' : ''}`}
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{
              opacity: isZoomed ? 0.88 : 0,
              y: isZoomed ? 0 : 10,
            }}
            transition={{ duration: 0.7, delay: isZoomed ? 0.55 : 0 }}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            className="text-[clamp(0.95rem,1.55vw,1.35rem)] font-medium tracking-[-0.01em] text-white/90"
          >
            The intelligence platform that goes
          </motion.p>
        </motion.div>
      ) : (
        <p
          className="mb-8 text-[clamp(0.95rem,1.55vw,1.35rem)] font-medium opacity-0 pointer-events-none select-none"
          aria-hidden="true"
        >
          The intelligence platform that goes
        </p>
      )}

      {/* Line 1: BEYOND [inline swapping 4-card deck] THE */}
      <div
        className={`relative leading-[0.95] pb-[0.06em] ${isZoomed ? 'overflow-visible' : 'overflow-hidden'
          }`}
      >
        <div
          className="relative inline-flex items-center whitespace-nowrap justify-center tracking-[-0.03em] font-black uppercase"
          style={{
            fontFamily: "'Unbounded', 'Plus Jakarta Sans', sans-serif",
            fontSize: 'clamp(3.3rem, 7.6vw, 7.2rem)',
            color: textColor,
          }}
        >
          {/* BEYOND */}
          <motion.span
            style={withCard ? { opacity: textFade, scale: textScale } : undefined}
            className={`relative z-20 inline-flex ${withCard && heroTextHidden ? 'invisible pointer-events-none' : ''}`}
          >
            {WORD_BEFORE.split('').map((char, idx) => (
              <motion.span
                key={`l1-a-${idx}`}
                initial={{ y: '115%' }}
                animate={{ y: '0%' }}
                transition={{
                  duration: 0.7,
                  delay: 0.08 + idx * 0.025,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block"
              >
                {char}
              </motion.span>
            ))}
          </motion.span>

          {/* Inline 4-card swapping deck slot */}
          <motion.span
            initial={false}
            animate={{
              width: isZoomed ? '1.48em' : '0.32em',
              marginLeft: isZoomed ? '0.16em' : '0em',
              marginRight: isZoomed ? '0.2em' : '0em',
            }}
            transition={{
              duration: 0.95,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 inline-flex items-center justify-center h-[0.92em] shrink-0"
          >
            {withCard && (
              <motion.div
                initial={{ opacity: 0, scale: 0.35 }}
                animate={{
                  opacity: isZoomed ? 1 : 0,
                  scale: isZoomed ? 1 : 0.35,
                }}
                transition={{
                  duration: 0.85,
                  delay: isZoomed ? 0.3 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <motion.div
                  style={{
                    width: cardSize,
                    height: cardSize,
                    rotate: cardRotate,
                    x: cardX,
                    y: cardY,
                  }}
                  className="relative origin-center"
                >
                  {HERO_CARDS.map((card, idx) => {
                    const depth =
                      (idx - activeCard + HERO_CARDS.length) % HERO_CARDS.length;
                    const isTop = depth === 0;

                    return (
                      <motion.div
                        key={card.src}
                        initial={false}
                        animate={{
                          x: depth * 5,
                          y: depth * 5,
                          scale: 1 - depth * 0.015,
                          rotate: depth * 1.4,
                          zIndex: HERO_CARDS.length - depth,
                        }}
                        transition={{
                          duration: 0.65,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          borderColor: '#FFFFFF',
                          borderStyle: 'solid',
                          borderRadius: cardRadius,
                          borderWidth: cardBorder,
                        }}
                        className="absolute inset-0 overflow-hidden shadow-2xl bg-[#111111]"
                      >
                        <img
                          src={card.src}
                          alt={card.alt}
                          className="w-full h-full object-cover object-center"
                          draggable={false}
                        />
                        {/* Subtle readability scrim fades in as card becomes full-screen bg */}
                        {isTop && (
                          <motion.div
                            style={{ opacity: bgScrimOpacity }}
                            className="absolute inset-0 bg-[#080B14]"
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>
            )}
          </motion.span>

          {/* THE */}
          <motion.span
            style={withCard ? { opacity: textFade, scale: textScale } : undefined}
            className={`relative z-20 inline-flex ${withCard && heroTextHidden ? 'invisible pointer-events-none' : ''}`}
          >
            {WORD_AFTER.split('').map((char, idx) => (
              <motion.span
                key={`l1-b-${idx}`}
                initial={{ y: '115%' }}
                animate={{ y: '0%' }}
                transition={{
                  duration: 0.7,
                  delay: 0.08 + (WORD_BEFORE.length + 1 + idx) * 0.025,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block"
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </div>
      </div>

      {/* Line 2: HEADLINE + starburst */}
      <motion.div
        style={withCard ? { opacity: textFade, scale: textScale } : undefined}
        className={`relative z-20 leading-[0.92] pt-[0.04em] pb-[0.08em] ${isZoomed ? 'overflow-visible' : 'overflow-hidden'
          } ${withCard && heroTextHidden ? 'invisible pointer-events-none' : ''}`}
      >
        <div
          className="inline-flex items-baseline justify-center tracking-[0.01em] uppercase"
          style={{
            fontFamily: "'Spicy Rice', serif",
            fontSize: 'clamp(4.2rem, 9.4vw, 8.8rem)',
            color: textColor,
          }}
        >
          {LINE_TWO.split('').map((char, idx) => (
            <motion.span
              key={`l2-${idx}`}
              initial={{ y: '120%' }}
              animate={{ y: '0%' }}
              transition={{
                duration: 0.78,
                delay: 0.36 + idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
          <motion.span
            initial={{ y: '140%', scale: 0.6 }}
            animate={{ y: '0%', scale: 1 }}
            transition={{
              duration: 0.65,
              delay: 0.36 + LINE_TWO.length * 0.04 + 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-flex items-center ml-[0.14em] self-end mb-[0.12em]"
            style={{ color: starColor }}
          >
            <Starburst className="w-[0.26em] h-[0.26em]" />
          </motion.span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatementToken({ token, scrollYProgress }) {
  const previewStart = Math.max(0.45, token.start - 0.1);
  const opacity = useTransform(scrollYProgress, (p) => {
    if (p <= previewStart) return 0;
    if (p < token.start) {
      return ((p - previewStart) / (token.start - previewStart)) * 0.38;
    }
    if (p < token.end) {
      return 0.38 + ((p - token.start) / (token.end - token.start)) * 0.62;
    }
    return 1;
  });

  const y = useTransform(scrollYProgress, (p) => {
    if (p <= previewStart) return '80%';
    if (p < token.start) {
      const t = (p - previewStart) / (token.start - previewStart);
      return `${(1 - t) * 80}%`;
    }
    return '0%';
  });

  const clipPath = useTransform(scrollYProgress, (p) => {
    if (p <= previewStart) return 'inset(0 0 100% 0)';
    if (p < token.start) {
      const t = (p - previewStart) / (token.start - previewStart);
      const yPct = (1 - t) * 80;
      const baselineOffset = t < 0.75 ? 26 : 26 * (1 - (t - 0.75) / 0.25);
      return `inset(0 0 ${yPct + baselineOffset}% 0)`;
    }
    return 'none';
  });

  const isDisplay = token.font === 'display';

  return (
    <>
      <span className="inline-block overflow-hidden align-baseline leading-[1.22] pb-[0.08em] -mb-[0.08em] mr-[0.26em]">
        <motion.span
          style={{
            opacity,
            y,
            clipPath,
            fontFamily: isDisplay
              ? "'Spicy Rice', serif"
              : "'Plus Jakarta Sans', sans-serif",
          }}
          className={`relative inline-block ${isDisplay
            ? 'font-normal tracking-[0.01em] text-[1.06em] align-baseline'
            : 'font-semibold tracking-[-0.025em]'
            }`}
        >
          {token.star && (
            <Starburst className="w-[0.34em] h-[0.34em] text-[#FF5A26] absolute -top-[0.18em] left-[46%] pointer-events-none" />
          )}
          {token.text}
        </motion.span>
      </span>
      {token.breakAfter && <br />}
    </>
  );
}

function CountUpStat({ target, suffix = '', label, className = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.35 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) {
      setDisplayValue(0);
      return undefined;
    }

    const controls = animate(0, target, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [isInView, target]);

  return (
    <div ref={ref} className={className}>
      <div
        className="flex items-baseline leading-none font-light tracking-[-0.04em] text-[#111111]"
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 'clamp(3.25rem, 6vw, 5.25rem)',
        }}
      >
        <span>{displayValue}</span>
        {suffix && (
          <span
            className="text-[#FF5A26] font-normal ml-1"
            style={{ fontSize: '0.45em' }}
          >
            {suffix}
          </span>
        )}
      </div>
      <p
        className="mt-4 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#111111]/75"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        {label}
      </p>
    </div>
  );
}

const CAPABILITIES = [
  {
    id: 'ingestion',
    title: 'Source intake & media prep',
    accent: '#D9F99D',
    items: [
      'Web links & local uploads',
      'Video, audio & still frames',
      'Clean studio-grade audio tracks',
      'Key visual moments isolated',
    ],
    tag: 'CHAPTER 01 · SOURCE INTAKE',
    cardTitle: 'Source Preparation',
    image: capabilityIngestion,
    imageAlt: 'Source intake and media preparation illustration',
  },
  {
    id: 'extraction',
    title: 'Transcripts & on-screen reading',
    accent: '#FBCFE8',
    items: [
      'Spoken word transcripts',
      'Exact second-by-second cues',
      'Frame-by-frame visual reading',
      'Captions & lower-thirds captured',
    ],
    tag: 'CHAPTER 02 · READING THE TAPE',
    cardTitle: 'Word & Frame Reading',
    image: capabilityExtraction,
    imageAlt: 'Transcripts and on-screen reading illustration',
  },
  {
    id: 'analysis',
    title: 'Claim review & cross-checking',
    accent: '#86EFAC',
    items: [
      'Primary editorial reasoning',
      'Built-in backup review engines',
      'Uninterrupted 25s handoff',
      'Clear 0–100 credibility verdicts',
    ],
    tag: 'CHAPTER 03 · FACT & CONTEXT',
    cardTitle: 'Editorial Review',
    image: capabilityAnalysis,
    imageAlt: 'Claim review and cross-checking illustration',
  },
  {
    id: 'dossiers',
    title: 'Published reports & archives',
    accent: '#C4B5FD',
    items: [
      'Interactive source map',
      'Chronological story timeline',
      'Clean JSON & Markdown editions',
      'Print-ready briefings',
    ],
    tag: 'CHAPTER 04 · PUBLICATION',
    cardTitle: 'Editorial Briefings',
    image: capabilityDossiers,
    imageAlt: 'Published reports and editorial briefings illustration',
  },
];

function CapabilitiesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = CAPABILITIES[activeIndex];

  return (
    <section className="relative z-30 -mt-10 md:-mt-14 w-full rounded-t-[36px] md:rounded-t-[52px] bg-[#111111] text-white px-6 sm:px-10 md:px-16 lg:px-24 pt-20 md:pt-28 pb-24 md:pb-32 shadow-[0_-24px_60px_rgba(0,0,0,0.35)]">
      <div className="max-w-[1280px] mx-auto">
        <h2
          className="font-semibold tracking-[-0.03em] leading-[1.08] text-white"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 'clamp(2.25rem, 5vw, 4.5rem)',
          }}
        >
          Core{' '}
          <span
            className="font-normal tracking-[0.01em] text-[1.04em]"
            style={{ fontFamily: "'Spicy Rice', serif" }}
          >
            capabilities
          </span>
          <Starburst className="inline-block w-[0.26em] h-[0.26em] text-[#FF5A26] ml-2 align-baseline" />
        </h2>

        <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left interactive accordion */}
          <div className="lg:col-span-6 border-t border-white/12">
            {CAPABILITIES.map((cap, idx) => {
              const isOpen = idx === activeIndex;
              return (
                <div key={cap.id} className="border-b border-white/12">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isOpen}
                    className="w-full py-6 md:py-7 flex items-center justify-between gap-4 text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-4 md:gap-5 min-w-0">
                      <Starburst
                        className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:rotate-45"
                        style={{ color: cap.accent }}
                      />
                      <span
                        className={`text-xl md:text-2xl font-medium tracking-[-0.02em] transition-colors duration-200 ${
                          isOpen
                            ? 'text-white'
                            : 'text-white/45 group-hover:text-white/80'
                        }`}
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {cap.title}
                      </span>
                    </div>

                    <span
                      className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-colors duration-200 ${
                        isOpen
                          ? 'bg-[#FF5A26] text-white'
                          : 'border border-white/25 text-white/75 group-hover:border-white/60 group-hover:text-white'
                      }`}
                    >
                      {isOpen ? (
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <rect
                            x="3.5"
                            y="8.25"
                            width="13"
                            height="3.5"
                            rx="1.75"
                            fill="currentColor"
                          />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                          <path
                            d="M9 3.75V14.25M3.75 9H14.25"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pl-9 md:pl-10 pb-7 pr-4">
                          <p
                            className="text-base md:text-lg leading-[1.65] text-white/90"
                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                          >
                            {cap.items.map((item, i) => (
                              <span key={item}>
                                {item}
                                {i < cap.items.length - 1 && (
                                  <span className="text-[#FF5A26] mx-2">/</span>
                                )}
                              </span>
                            ))}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right visual preview card */}
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full max-w-[540px] mx-auto lg:ml-auto lg:mr-0 rounded-[28px] overflow-hidden bg-[#1B1B1B] border border-white/10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeItem.image}
                    alt={activeItem.imageAlt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-4">
                <div>
                  <p
                    className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white/75"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {activeItem.tag}
                  </p>
                  <h3
                    className="mt-1.5 text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-white"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {activeItem.cardTitle}
                  </h3>
                </div>

                <Link
                  to="/app"
                  aria-label={`Open ${activeItem.cardTitle} in Eden`}
                  className="w-11 h-11 rounded-full bg-white text-[#111111] flex items-center justify-center shrink-0 hover:bg-[#FF5A26] hover:text-white transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FLOW_STEPS = [
  {
    number: '01',
    chapter: 'INGEST',
    bg: '#D9F99D',
    title: 'Drop a link or raw file',
    description:
      'Bring any public URL, clip, recording, or still frame. Eden isolates clean audio and key visual moments automatically.',
    meta: 'Video · Audio · Image',
  },
  {
    number: '02',
    chapter: 'READ',
    bg: '#FBCFE8',
    title: 'Post images & spoken cues indexed',
    description:
      'Single post images, captions, and spoken audio are read cleanly—turning a pasted link or screenshot into structured text.',
    meta: 'Image OCR · Transcript',
  },
  {
    number: '03',
    chapter: 'CHECK',
    bg: '#FF5A26',
    title: 'Claims tested in context',
    description:
      'Key assertions are extracted, scored on a 0–100 scale, and cross-checked with automatic backup review if a primary engine stalls.',
    meta: '0–100 Scale · 25s Failover',
  },
  {
    number: '04',
    chapter: 'PUBLISH',
    bg: '#C4B5FD',
    title: 'One clear editorial story',
    description:
      'Explore the interactive source map and timeline, then export clean JSON, Markdown, or print-ready briefings.',
    meta: 'Source Map · JSON / MD',
  },
];

function HorizontalFlowSection({ scrollContainerRef, active }) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const [maxShift, setMaxShift] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const shift = Math.max(
        0,
        trackRef.current.scrollWidth - viewportRef.current.clientWidth
      );
      setMaxShift(shift);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const scroller = scrollContainerRef?.current;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!active || !scroller || !section || !track || maxShift <= 0) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          scroller,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.35,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(track, { x: 0 }, { x: -maxShift, ease: 'none' }, 0);
      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none' },
          0
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [scrollContainerRef, active, maxShift]);

  return (
    <section
      ref={sectionRef}
      className="relative z-40 h-[360vh] w-full bg-[#0A0A0A] text-white border-t border-white/10"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between px-6 sm:px-10 md:px-16 lg:px-24 py-12 md:py-16">
        {/* Top header */}
        <div className="max-w-[1280px] w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p
              className="text-xs font-semibold tracking-[0.18em] uppercase text-[#FF5A26]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              The Editorial Flow
            </p>
            <h2
              className="mt-3 font-semibold tracking-[-0.03em] leading-[1.06] text-white"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 'clamp(2rem, 4.5vw, 3.85rem)',
              }}
            >
              From raw clip to{' '}
              <span
                className="font-normal tracking-[0.01em] text-[1.04em]"
                style={{ fontFamily: "'Spicy Rice', serif" }}
              >
                verified record
              </span>
              <Starburst className="inline-block w-[0.26em] h-[0.26em] text-[#FF5A26] ml-2 align-baseline" />
            </h2>
          </div>
        </div>

        {/* Horizontal track viewport */}
        <div ref={viewportRef} className="w-full overflow-visible my-auto py-4">
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 md:gap-8 w-max pr-8 will-change-transform"
          >
            {FLOW_STEPS.map((step) => (
              <article
                key={step.number}
                className="w-[82vw] sm:w-[62vw] md:w-[44vw] lg:w-[36vw] max-w-[480px] shrink-0 rounded-[28px] p-7 sm:p-9 flex flex-col justify-between min-h-[320px] md:min-h-[360px] text-[#111111]"
                style={{ backgroundColor: step.bg }}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="text-xs font-semibold tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-[#111111]/10 border border-[#111111]/15 text-[#111111]"
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {step.chapter}
                    </span>
                    <span
                      className="text-3xl md:text-4xl font-semibold tracking-[-0.04em] text-[#111111]/25 tabular-nums"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {step.number}
                    </span>
                  </div>

                  <h3
                    className="mt-8 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15] text-[#111111]"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {step.title}
                  </h3>

                  <p
                    className="mt-4 text-base md:text-[1.05rem] leading-[1.65] text-[#111111]/80"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {step.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-[#111111]/15 flex items-center justify-between gap-4">
                  <span
                    className="text-xs font-semibold tracking-[0.12em] uppercase text-[#111111]/70"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {step.meta}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom horizontal progress bar */}
        <div className="max-w-[1280px] w-full mx-auto flex items-center gap-6">
          <span
            className="text-xs font-semibold tracking-[0.16em] text-white/50 tabular-nums"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            01
          </span>
          <div className="relative flex-1 h-[2px] bg-white/12 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-[#FF5A26] origin-left scale-x-0 will-change-transform"
            />
          </div>
          <span
            className="text-xs font-semibold tracking-[0.16em] text-white/50 tabular-nums"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            04 ↓
          </span>
        </div>
      </div>
    </section>
  );
}

const BRIEFING_FLOW_STAGES = [
  {
    id: 'step-1-input',
    stepLabel: 'Stage 01 · Post Link & Image Read',
    label: 'Paste the post link or image',
    sourceMeta: 'Single Image Post · One-Pass OCR',
    score: 62,
    verdict: 'Stage 1 of 3',
    verdictBg: '#F3F4F6',
    verdictText: '#111111',
    barColor: '#111111',
    claim: '“City transit ridership dropped 28% year-over-year in Q1.”',
    leftLabel: 'Input Received',
    leftMeta: 'DIRECT URL · 1 FRAME',
    leftBody:
      'User pastes the post link or drops the single image. Eden ingests the static graphic in one pass—no heavy multi-frame video decoding needed.',
    rightLabel: 'On-Screen Text (OCR)',
    rightMeta: 'EXTRACTED RAW TEXT',
    rightBody:
      'HEADLINE: TRANSIT RIDERSHIP DOWN 28% IN Q1 · FOOTNOTE: COMPARED AGAINST Q4 HOLIDAY PEAK.',
    crossCheck:
      'Both the bold headline claim and the smaller chart footnote are captured together so fine-print context is never lost.',
  },
  {
    id: 'step-2-claim',
    stepLabel: 'Stage 02 · Claim Isolation',
    label: 'Isolate the core assertion',
    sourceMeta: 'Structured Claim Parsing',
    score: 62,
    verdict: 'Stage 2 of 3',
    verdictBg: '#FEF3C7',
    verdictText: '#92400E',
    barColor: '#FF5A26',
    claim: '“City transit ridership dropped 28% year-over-year in Q1.”',
    leftLabel: 'Claim Flagged',
    leftMeta: 'TIMEFRAME COMPARISON',
    leftBody:
      'Eden isolates the quantitative claim ("28% drop year-over-year") and pairs it directly with the chart’s actual reference period.',
    rightLabel: 'Baseline Detected',
    rightMeta: 'CONTEXT MISMATCH',
    rightBody:
      'Graphic text cites Q4 holiday peak as the baseline, while the post caption frames the drop as year-over-year.',
    crossCheck:
      'Separating the headline number from its stated baseline immediately exposes whether the comparison matches what the post claims.',
  },
  {
    id: 'step-3-verdict',
    stepLabel: 'Stage 03 · Risk Score & Briefing',
    label: 'Score, verify & export',
    sourceMeta: '0–100 Risk Scale · Final Report',
    score: 62,
    verdict: 'Needs Context',
    verdictBg: '#FEF3C7',
    verdictText: '#92400E',
    barColor: '#D97706',
    claim: '“City transit ridership dropped 28% year-over-year in Q1.”',
    leftLabel: 'Score Breakdown',
    leftMeta: '62 / 100 RISK',
    leftBody:
      'Scored as Needs Context: the underlying -28% quarter-to-quarter number is real, but presenting it as year-over-year misleads readers.',
    rightLabel: 'Verified Baseline',
    rightMeta: 'ACTUAL YOY FIGURE',
    rightBody:
      'Comparing Q1 against Q1 of the prior year shows a -4.2% change—nearly seven times smaller than the headline implies.',
    crossCheck:
      'The finished briefing links the original post, extracted OCR text, risk score, and reasoning—ready to export as JSON, Markdown, or a print brief.',
  },
];

function LiveOutputSection() {
  const [activeId, setActiveId] = useState(BRIEFING_FLOW_STAGES[0].id);
  const activeSample =
    BRIEFING_FLOW_STAGES.find((item) => item.id === activeId) ||
    BRIEFING_FLOW_STAGES[0];

  return (
    <section className="relative z-50 bg-white text-[#111111] rounded-t-[36px] md:rounded-t-[48px] -mt-10 px-6 sm:px-10 md:px-16 lg:px-24 pt-20 md:pt-28 pb-24 md:pb-36 border-t border-[#111111]/10">
      <div className="max-w-[1280px] mx-auto">
        <p
          className="text-xs font-semibold tracking-[0.18em] uppercase text-[#FF5A26] mb-4"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          Inside the briefing
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left column: editorial heading + sample switcher */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2
                className="font-semibold tracking-[-0.03em] leading-[1.06] text-[#111111]"
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                }}
              >
                See what Eden puts{' '}
                <span
                  className="font-normal tracking-[0.01em] text-[1.04em]"
                  style={{ fontFamily: "'Spicy Rice', serif" }}
                >
                  on the desk
                </span>
                <Starburst className="inline-block w-[0.26em] h-[0.26em] text-[#FF5A26] ml-2 align-baseline" />
              </h2>

              <p
                className="mt-5 text-base md:text-lg leading-[1.7] text-[#111111]/70"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Follow one single-image post from pasted link to finished
                briefing—see how Eden reads the graphic, isolates the claim, and
                scores the context.
              </p>
            </div>

            {/* Flow stage selector */}
            <div className="mt-8 space-y-3">
              {BRIEFING_FLOW_STAGES.map((sample) => {
                const isActive = sample.id === activeSample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setActiveId(sample.id)}
                    className={`w-full text-left rounded-2xl px-5 py-4 border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                      isActive
                        ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                        : 'bg-[#F8F7F4] text-[#111111] border-[#111111]/10 hover:border-[#111111]/30'
                    }`}
                  >
                    <div>
                      <div
                        className={`text-xs font-semibold tracking-[0.14em] uppercase ${
                          isActive ? 'text-[#FF5A26]' : 'text-[#111111]/45'
                        }`}
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {sample.stepLabel}
                      </div>
                      <div
                        className="mt-1 text-base md:text-lg font-semibold tracking-[-0.015em]"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {sample.label}
                      </div>
                    </div>

                    <span
                      className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full tabular-nums ${
                        isActive
                          ? 'bg-white/12 text-white'
                          : 'bg-white text-[#111111]/75 border border-[#111111]/10'
                      }`}
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {sample.verdict}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: live briefing card */}
          <div className="lg:col-span-6 flex">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSample.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full flex flex-col justify-between rounded-[24px] bg-[#FAF6F0] border border-[#111111]/12 p-5 sm:p-6 shadow-[0_20px_50px_rgba(17,17,17,0.06)]"
              >
                <div>
                {/* Card top header */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[#111111]/10">
                  <div>
                    <span
                      className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#111111]/50"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {activeSample.label} · {activeSample.sourceMeta}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className="text-[11px] font-semibold tracking-[0.06em] uppercase px-2.5 py-1 rounded-full"
                      style={{
                        backgroundColor: activeSample.verdictBg,
                        color: activeSample.verdictText,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {activeSample.verdict}
                    </span>
                    <span
                      className="text-lg font-bold tracking-[-0.03em] text-[#111111] tabular-nums"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {activeSample.score}
                      <span className="text-xs font-medium text-[#111111]/45">
                        /100 risk
                      </span>
                    </span>
                  </div>
                </div>

                {/* Score bar */}
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#111111]/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${activeSample.score}%` }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: activeSample.barColor }}
                  />
                </div>

                {/* Claim headline */}
                <div className="mt-3.5">
                  <div
                    className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#111111]/45"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Extracted Claim
                  </div>
                  <h3
                    className="mt-1 text-base sm:text-lg font-semibold tracking-[-0.02em] leading-[1.3] text-[#111111]"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {activeSample.claim}
                  </h3>
                </div>

                {/* Evidence columns */}
                <div className="mt-3.5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white border border-[#111111]/10 p-3 sm:p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#FF5A26]"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {activeSample.leftLabel}
                      </span>
                      <span
                        className="text-[10px] font-semibold tracking-[0.06em] text-[#111111]/45 tabular-nums"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {activeSample.leftMeta}
                      </span>
                    </div>
                    <p
                      className="mt-1.5 text-[12.5px] leading-[1.5] text-[#111111]/80 break-words"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {activeSample.leftBody}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-[#111111]/10 p-3 sm:p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#115E3C]"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {activeSample.rightLabel}
                      </span>
                      <span
                        className="text-[10px] font-semibold tracking-[0.06em] text-[#111111]/45"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {activeSample.rightMeta}
                      </span>
                    </div>
                    <p
                      className="mt-1.5 text-[12.5px] font-medium leading-[1.5] text-[#111111]/85 break-words"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      {activeSample.rightBody}
                    </p>
                  </div>
                </div>

                {/* Cross-check verdict */}
                <div className="mt-2.5 rounded-xl bg-white border border-[#111111]/10 p-3 sm:p-3.5">
                  <div
                    className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#111111]/50"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Cross-Check Note
                  </div>
                  <p
                    className="mt-1 text-[12.5px] leading-[1.5] text-[#111111]/85"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {activeSample.crossCheck}
                  </p>
                </div>
                </div>

                {/* Export strip */}
                <div className="mt-3.5 pt-3 border-t border-[#111111]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {['JSON', 'Markdown', 'Print Brief'].map((fmt) => (
                      <span
                        key={fmt}
                        className="text-[11px] font-semibold tracking-[0.08em] uppercase px-2.5 py-1 rounded-md bg-white border border-[#111111]/10 text-[#111111]/65"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                  <span
                    className="text-xs font-medium text-[#111111]/50"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Reproducible evidence bundle
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-8">
          <Link
            to="/app"
            className="inline-flex items-center gap-3 rounded-full bg-[#FF5A26] px-6 py-3.5 text-sm font-semibold tracking-[-0.01em] text-white transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            <span>Try it in the workspace</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function ClosingCtaSection({ onBackToTop }) {
  return (
    <footer className="relative z-[60] -mt-10 rounded-t-[36px] md:rounded-t-[48px] bg-[#111111] text-white px-6 sm:px-10 md:px-16 pt-24 pb-12 md:pt-32 md:pb-16">
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-4xl">
          <p
            className="text-xs font-semibold tracking-[0.18em] uppercase text-[#FF5A26] mb-5"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Open the workspace
          </p>

          <h2
            className="font-semibold tracking-[-0.03em] leading-[1.04] text-white"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 'clamp(2.5rem, 6vw, 5.25rem)',
            }}
          >
            Verify every{' '}
            <span
              className="font-normal tracking-[0.01em] text-[#FF5A26] text-[1.04em]"
              style={{ fontFamily: "'Spicy Rice', serif" }}
            >
              claim
            </span>
            <br />
            before it spreads
            <Starburst className="inline-block w-[0.26em] h-[0.26em] text-[#FF5A26] ml-2.5 align-baseline" />
          </h2>

          <p
            className="mt-6 max-w-xl text-base md:text-lg leading-[1.65] text-white/70"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Paste a post link or drop a single-image graphic into Eden to
            isolate the core assertion, check context, and export a
            reproducible briefing.
          </p>

          <div className="mt-9">
            <Link
              to="/app"
              className="inline-flex items-center gap-3 rounded-full bg-[#FF5A26] px-7 py-4 text-sm md:text-base font-semibold tracking-[-0.01em] text-white transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <span>Launch Eden Workspace</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Minimal editorial footer */}
        <div
          className="mt-20 md:mt-28 pt-8 border-t border-white/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span
              className="text-xl tracking-[0.02em] text-white"
              style={{ fontFamily: "'Spicy Rice', serif" }}
            >
              EDEN
            </span>
            <span className="text-xs uppercase tracking-[0.14em] text-white/45">
              Independent Verification Workspace
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.14em] text-white/60">
            <button
              type="button"
              onClick={onBackToTop}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Back to top ↑
            </button>
            <span className="text-white/35">© {new Date().getFullYear()} Eden</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function LandingScrollbar({ scrollContainerRef, active }) {
  const [thumb, setThumb] = useState({ top: 0, height: 18, visible: false });

  useEffect(() => {
    const el = scrollContainerRef?.current;
    if (!el || !active) {
      setThumb((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight <= clientHeight + 4) {
        setThumb((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const ratio = clientHeight / scrollHeight;
      const heightPct = Math.max(10, ratio * 100);
      const maxTop = 100 - heightPct;
      const scrollRatio = scrollTop / Math.max(1, scrollHeight - clientHeight);
      setThumb({
        top: scrollRatio * maxTop,
        height: heightPct,
        visible: true,
      });
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, [scrollContainerRef, active]);

  if (!thumb.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed right-2.5 top-3 bottom-3 w-1.5 z-[70] pointer-events-none mix-blend-difference"
    >
      <div className="relative w-full h-full">
        <div
          className="absolute left-0 right-0 rounded-full bg-white"
          style={{
            top: `${thumb.top}%`,
            height: `${thumb.height}%`,
          }}
        />
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [phase, setPhase] = useState('reveal'); // 'reveal' -> 'sweep' -> 'hero'
  const scrollRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const sweepTimer = setTimeout(() => {
      setPhase('sweep');
    }, 1250);

    const heroTimer = setTimeout(() => {
      setPhase('hero');
    }, 2050);

    return () => {
      clearTimeout(sweepTimer);
      clearTimeout(heroTimer);
    };
  }, []);

  const isSweepingOrHero = phase === 'sweep' || phase === 'hero';
  const isHero = phase === 'hero';
  const scrollToTopRef = useRef(null);
  const ambientSound = useAmbientSound();
  const setPillHidden = ambientSound?.setPillHidden;

  useEffect(() => {
    setPillHidden?.(!isHero);
    return () => setPillHidden?.(false);
  }, [isHero, setPillHidden]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!isHero || !el) return;

    ScrollTrigger.refresh();
    const controller = attachHeavyGsapScroll(el, {
      onScroll: () => ScrollTrigger.update(),
    });
    scrollToTopRef.current = () => controller.scrollToTop(1.45);

    return () => {
      controller.destroy();
    };
  }, [isHero]);

  const { scrollYProgress } = useScroll({
    container: scrollRef,
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Radial green sweep from bottom-left once photo reaches max zoom
  const greenSweepScale = useTransform(scrollYProgress, [0.4, 0.54], [0, 1], {
    clamp: true,
  });

  // Statement container enters cleanly over the green background
  const statementOpacity = useTransform(scrollYProgress, (p) => {
    if (p <= 0.52) return 0;
    if (p >= 0.59) return 1;
    return (p - 0.52) / (0.59 - 0.52);
  });
  const statementY = useTransform(scrollYProgress, [0.52, 0.61], [28, 0]);

  return (
    <div
      ref={scrollRef}
      className={`eden-landing-scroll relative h-screen w-full overflow-x-hidden bg-[#111111] ${isHero ? 'overflow-y-auto' : 'overflow-y-hidden'
        }`}
    >
      {/* Direct Home shortcut — appears together with Sound pill once intro finishes */}
      {isHero && (
        <div className="fixed top-5 right-6 md:right-12 z-[80]">
          <Link
            to="/app"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-semibold tracking-[-0.01em] text-white border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            style={{
              background: 'rgba(17, 17, 17, 0.86)',
              backdropFilter: 'blur(16px) saturate(150%)',
              WebkitBackdropFilter: 'blur(16px) saturate(150%)',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            <span>Home</span>
            <span aria-hidden="true" className="text-[#FF5A26]">→</span>
          </Link>
        </div>
      )}
      {/* Intro base layer (pinkish-cream bg + dark ink text) */}
      {!isHero && (
        <div className="pointer-events-none fixed inset-0 z-0 bg-[#F5EAE4] flex items-center justify-center">
          <HeroLockup
            textColor="#111111"
            starColor="#FF5A26"
            isZoomed={isHero}
          />
        </div>
      )}

      {/* Scroll-driven hero + inline 4-card swapping deck expansion track */}
      <div ref={trackRef} className="relative z-10 h-[300vh] w-full">
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{
            clipPath: isSweepingOrHero
              ? 'inset(0% 0% 0% 0%)'
              : 'inset(0% 0% 100% 0%)',
          }}
          transition={{
            duration: 0.9,
            ease: [0.65, 0, 0.35, 1],
          }}
          className="sticky top-0 h-screen w-full overflow-hidden bg-[#111111] flex items-center justify-center"
        >
          {/* Hero lockup with inline swapping 4-card deck */}
          <div className="relative z-10 flex items-center justify-center">
            <HeroLockup
              textColor="#FFFFFF"
              starColor="#FF5A26"
              isZoomed={isHero}
              scrollYProgress={scrollYProgress}
              withCard
            />
          </div>

          {/* Radial green sweep from bottom-left covering hero & photo */}
          <motion.div
            style={{
              scale: greenSweepScale,
              transformOrigin: 'center center',
            }}
            className="absolute -bottom-[150vmax] -left-[150vmax] w-[300vmax] h-[300vmax] rounded-full z-20 bg-[#115E3C] pointer-events-none"
          />

          {/* First statement text appearing over the green background */}
          <motion.div
            style={{
              opacity: statementOpacity,
              y: statementY,
            }}
            className="absolute inset-0 z-30 flex items-center justify-center px-6 pointer-events-none"
          >
            <p
              className="max-w-[920px] text-center text-white leading-[1.22] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
              style={{
                fontSize: 'clamp(1.85rem, 3.9vw, 3.45rem)',
              }}
            >
              {STATEMENT_TOKENS.map((token, idx) => (
                <StatementToken
                  key={idx}
                  token={token}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Rounded-top light editorial section rising over the green statement */}
      <section className="relative z-20 -mt-12 md:-mt-16 w-full rounded-t-[36px] md:rounded-t-[52px] bg-[#FAF6F0] text-[#111111] px-6 sm:px-10 md:px-16 lg:px-24 pt-20 md:pt-28 pb-24 md:pb-32 shadow-[0_-24px_60px_rgba(0,0,0,0.16)]">
        <div className="max-w-[1280px] mx-auto">
          <h2
            className="font-semibold tracking-[-0.03em] leading-[1.08] text-[#111111]"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 'clamp(2.25rem, 5vw, 4.5rem)',
            }}
          >
            We believe in{' '}
            <span
              className="font-normal tracking-[0.01em] text-[1.04em]"
              style={{ fontFamily: "'Spicy Rice', serif" }}
            >
              transparent
            </span>
            <br />
            investigations
            <Starburst className="inline-block w-[0.26em] h-[0.26em] text-[#FF5A26] ml-2 align-baseline" />
          </h2>

          <div className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            {/* Left narrative copy */}
            <div
              className="lg:col-span-5 flex flex-col justify-between space-y-6 text-[#1E1E1E] text-lg md:text-[1.2rem] leading-[1.68]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <p>
                Built as an independent intelligence workspace, Eden turns raw
                video, audio, and image uploads into structured, verifiable
                dossiers.
              </p>
              <p className="text-[#1E1E1E]/80">
                Each submission runs through automated media decoding, Whisper
                speech transcription, frame-by-frame OCR, and claim-level risk
                scoring—keeping every verdict anchored to primary evidence.
              </p>
              <p className="text-[#1E1E1E]/75">
                With multi-engine AI failover and instant JSON, Markdown, and
                print-ready exports, findings stay reproducible from raw source
                to final report.
              </p>
            </div>

            {/* Right metrics 2x2 grid (truthful to Eden's implemented architecture) */}
            <div className="lg:col-span-7 border-t border-[#111111]/12 pt-8 md:pt-10 grid grid-cols-1 sm:grid-cols-2 gap-y-10 sm:gap-y-0">
              <CountUpStat
                target={85}
                suffix="%"
                label="Keyframe compute & API savings"
                className="sm:pr-8 sm:pb-10"
              />
              <CountUpStat
                target={16}
                suffix="kHz"
                label="Whisper mono audio sampling"
                className="sm:border-l sm:border-[#111111]/12 sm:pl-10 sm:pb-10"
              />
              <CountUpStat
                target={25}
                suffix="s"
                label="AI engine failover timeout"
                className="border-t border-[#111111]/12 pt-8 sm:pt-10 sm:pr-8"
              />
              <CountUpStat
                target={100}
                suffix="pt"
                label="Claim risk scoring scale"
                className="border-t border-[#111111]/12 pt-8 sm:pt-10 sm:border-l sm:border-[#111111]/12 sm:pl-10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dark interactive capabilities accordion */}
      <CapabilitiesSection />

      {/* Black horizontal scroll-driven flow (scroll down -> move right -> continue down) */}
      <HorizontalFlowSection scrollContainerRef={scrollRef} active={isHero} />

      {/* White interactive live output / briefing preview */}
      <LiveOutputSection />

      {/* Dark closing CTA + minimal editorial footer */}
      <ClosingCtaSection
        onBackToTop={() => {
          scrollToTopRef.current?.();
        }}
      />

      {/* Adaptive overlay scrollbar thumb (no track gutter) */}
      <LandingScrollbar scrollContainerRef={scrollRef} active={isHero} />
    </div>
  );
}
