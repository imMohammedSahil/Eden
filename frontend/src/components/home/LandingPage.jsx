import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { attachHeavyGsapScroll } from '../../utils/heavyGsapScroll';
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
    </div>
  );
}
