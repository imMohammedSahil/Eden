import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useTransform } from 'framer-motion';

const WORD_BEFORE = 'BEYOND';
const WORD_AFTER = 'THE';
const LINE_TWO = 'HEADLINE';

const STACK_LAYERS = [
  { color: '#D8B4FE', x: 20, y: 20 },
  { color: '#38BDF8', x: 16, y: 16 },
  { color: '#4ADE80', x: 12, y: 12 },
  { color: '#FDE047', x: 8, y: 8 },
  { color: '#FF5A26', x: 4, y: 4 },
];

const STATEMENT_TOKENS = [
  { text: 'Eden', font: 'sans', start: 0.46, end: 0.52 },
  { text: 'uncovers', font: 'sans', start: 0.49, end: 0.55 },
  { text: 'hidden', font: 'sans', start: 0.52, end: 0.58, breakAfter: true },
  { text: 'connections', font: 'sans', start: 0.55, end: 0.61 },
  { text: 'in', font: 'sans', start: 0.58, end: 0.64 },
  { text: 'Public Records', font: 'display', start: 0.61, end: 0.69, breakAfter: true },
  { text: 'and', font: 'sans', start: 0.66, end: 0.72 },
  { text: 'turns', font: 'sans', start: 0.69, end: 0.75 },
  { text: 'scattered', font: 'sans', start: 0.72, end: 0.78 },
  { text: 'files', font: 'sans', start: 0.75, end: 0.81, breakAfter: true },
  { text: 'into', font: 'sans', start: 0.78, end: 0.84 },
  { text: 'verified', font: 'sans', start: 0.81, end: 0.87, star: true },
  { text: 'clarity.', font: 'sans', start: 0.84, end: 0.91 },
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

function CardArtwork() {
  return (
    <svg
      viewBox="0 0 220 220"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="edenCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6EC1FF" />
          <stop offset="55%" stopColor="#3B9EFF" />
          <stop offset="100%" stopColor="#1D6BE8" />
        </linearGradient>
        <radialGradient id="edenGlow" cx="35%" cy="28%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1D6BE8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="220" height="220" fill="url(#edenCardGrad)" />
      <rect width="220" height="220" fill="url(#edenGlow)" />

      {/* Subtle architectural dossier grid */}
      <g stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1">
        <line x1="0" y1="55" x2="220" y2="55" />
        <line x1="0" y1="110" x2="220" y2="110" />
        <line x1="0" y1="165" x2="220" y2="165" />
        <line x1="55" y1="0" x2="55" y2="220" />
        <line x1="110" y1="0" x2="110" y2="220" />
        <line x1="165" y1="0" x2="165" y2="220" />
      </g>

      {/* Radar / investigative rings */}
      <circle cx="110" cy="108" r="66" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="110" cy="108" r="42" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.5" />

      {/* Mini editorial dossier card silhouette */}
      <g transform="translate(50 48) rotate(-4 60 62)">
        <rect x="0" y="0" width="120" height="124" rx="14" fill="#0F2A6B" fillOpacity="0.72" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="14" y="16" width="44" height="8" rx="4" fill="#6EC1FF" />
        <rect x="14" y="34" width="92" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.75" />
        <rect x="14" y="45" width="78" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.55" />
        <rect x="14" y="56" width="64" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.4" />

        {/* Evidence connection graph inside mini dossier */}
        <line x1="30" y1="96" x2="62" y2="78" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.8" />
        <line x1="62" y1="78" x2="92" y2="98" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.8" />
        <circle cx="30" cy="96" r="5.5" fill="#4ADE80" />
        <circle cx="62" cy="78" r="6.5" fill="#FF5A26" />
        <circle cx="92" cy="98" r="5.5" fill="#FDE047" />
      </g>

      {/* Corner pill badge */}
      <rect x="18" y="176" width="76" height="22" rx="11" fill="#111111" fillOpacity="0.72" />
      <circle cx="31" cy="187" r="4" fill="#FF5A26" />
      <rect x="41" y="184.5" width="40" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.9" />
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

  const textFade = useTransform(progress, [0.2, 0.36], [1, 0]);
  const textScale = useTransform(progress, [0, 0.36], [1, 1.08]);

  // Expanding stacked blue card choreography (anchored cleanly between BEYOND and THE)
  const cardScale = useTransform(progress, [0, 0.48], [1, 24]);
  const cardRotate = useTransform(progress, [0, 0.34], [-5, 0]);
  const cardX = useTransform(progress, [0, 0.4], [0, -90]);
  const cardY = useTransform(progress, [0, 0.4], [0, 55]);
  const bgWashOpacity = useTransform(progress, [0.26, 0.46], [0, 1]);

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
          className="relative z-20 mb-5"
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
          className="mb-5 text-[clamp(0.95rem,1.55vw,1.35rem)] font-medium opacity-0 pointer-events-none select-none"
          aria-hidden="true"
        >
          The intelligence platform that goes
        </p>
      )}

      {/* Line 1: BEYOND [inline expanding blue stacked card] THE */}
      <div
        className={`relative leading-[0.95] pb-[0.06em] ${
          isZoomed ? 'overflow-visible' : 'overflow-hidden'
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
            className="relative z-20 inline-flex"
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

          {/* Inline stacked blue card slot (sits behind text z-10 so text stays crisp in front when scaling) */}
          <motion.span
            initial={false}
            animate={{
              width: isZoomed ? '1.46em' : '0.32em',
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
                className="relative flex items-center justify-center"
              >
                <motion.div
                  style={{
                    scale: cardScale,
                    rotate: cardRotate,
                    x: cardX,
                    y: cardY,
                  }}
                  className="relative w-[1.48em] h-[1.48em] origin-center will-change-transform"
                >
                  {/* 5 stepped colorful card layers behind the blue card */}
                  {STACK_LAYERS.map((layer, idx) => (
                    <div
                      key={idx}
                      className="absolute inset-0 rounded-[0.22em]"
                      style={{
                        backgroundColor: layer.color,
                        transform: `translate(${layer.x}px, ${layer.y}px)`,
                      }}
                    />
                  ))}

                  {/* Main rounded blue card -> scales into full-screen background */}
                  <div className="relative w-full h-full rounded-[0.22em] overflow-hidden shadow-2xl">
                    <CardArtwork />

                    {/* Smooth deep cobalt wash that fades in as card becomes full-screen background */}
                    <motion.div
                      style={{ opacity: bgWashOpacity }}
                      className="absolute inset-0 bg-gradient-to-br from-[#1646A8] via-[#113583] to-[#0B235B]"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </motion.span>

          {/* THE */}
          <motion.span
            style={withCard ? { opacity: textFade, scale: textScale } : undefined}
            className="relative z-20 inline-flex"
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
        className={`relative z-20 leading-[0.92] pt-[0.04em] pb-[0.08em] ${
          isZoomed ? 'overflow-visible' : 'overflow-hidden'
        }`}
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
  const opacity = useTransform(
    scrollYProgress,
    [token.start, token.end],
    [0.2, 1]
  );

  const isDisplay = token.font === 'display';

  return (
    <>
      <motion.span
        style={{
          opacity,
          fontFamily: isDisplay
            ? "'Spicy Rice', serif"
            : "'Plus Jakarta Sans', sans-serif",
        }}
        className={`relative inline-block mr-[0.26em] ${
          isDisplay
            ? 'font-normal tracking-[0.01em] text-[1.06em] align-baseline'
            : 'font-medium tracking-[-0.025em]'
        }`}
      >
        {token.star && (
          <Starburst className="w-[0.34em] h-[0.34em] text-[#FF5A26] absolute -top-[0.18em] left-[46%] pointer-events-none" />
        )}
        {token.text}
      </motion.span>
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

  // Statement container enters cleanly as the deep cobalt bg fills the screen
  const statementOpacity = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const statementY = useTransform(scrollYProgress, [0.4, 0.54], [30, 0]);

  return (
    <div
      ref={scrollRef}
      className={`relative h-screen w-full overflow-x-hidden bg-[#111111] ${
        isHero ? 'overflow-y-auto' : 'overflow-y-hidden'
      }`}
    >
      {/* Intro base layer (pinkish-cream bg + dark ink text) */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[#F5EAE4] flex items-center justify-center">
        <HeroLockup
          textColor="#111111"
          starColor="#FF5A26"
          isZoomed={isHero}
        />
      </div>

      {/* Scroll-driven hero + inline stacked blue card expansion track */}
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
          {/* Hero lockup with inline stacked blue card */}
          <div className="relative z-10 flex items-center justify-center">
            <HeroLockup
              textColor="#FFFFFF"
              starColor="#FF5A26"
              isZoomed={isHero}
              scrollYProgress={scrollYProgress}
              withCard
            />
          </div>

          {/* First statement text appearing over the enlarged blue background */}
          <motion.div
            style={{
              opacity: statementOpacity,
              y: statementY,
            }}
            className="absolute inset-0 z-30 flex items-center justify-center px-6 pointer-events-none"
          >
            <p
              className="max-w-[920px] text-center text-white leading-[1.22]"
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
