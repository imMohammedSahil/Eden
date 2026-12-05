import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const WORD_BEFORE = 'BEYOND';
const WORD_AFTER = 'THE';
const LINE_TWO = 'HEADLINE';

const STATEMENT_TOKENS = [
  { text: 'Eden', font: 'sans', start: 0.44, end: 0.5 },
  { text: 'uncovers', font: 'sans', start: 0.47, end: 0.53 },
  { text: 'hidden', font: 'sans', start: 0.5, end: 0.56, breakAfter: true },
  { text: 'connections', font: 'sans', start: 0.53, end: 0.59 },
  { text: 'in', font: 'sans', start: 0.56, end: 0.62 },
  { text: 'Public Records', font: 'display', start: 0.59, end: 0.68, breakAfter: true },
  { text: 'and', font: 'sans', start: 0.65, end: 0.71 },
  { text: 'turns', font: 'sans', start: 0.68, end: 0.74 },
  { text: 'scattered', font: 'sans', start: 0.71, end: 0.77 },
  { text: 'files', font: 'sans', start: 0.74, end: 0.8, breakAfter: true },
  { text: 'into', font: 'sans', start: 0.77, end: 0.83 },
  { text: 'verified', font: 'sans', start: 0.8, end: 0.86, star: true },
  { text: 'clarity.', font: 'sans', start: 0.83, end: 0.9 },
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

function HeroLockup({ textColor, starColor, isZoomed, slotRef }) {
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
      {/* Line 1: BEYOND [small blue box slot] THE */}
      <div className="overflow-hidden leading-[0.95] pb-[0.06em]">
        <div
          className="inline-flex items-center whitespace-nowrap justify-center tracking-[-0.03em] font-black uppercase"
          style={{
            fontFamily: "'Unbounded', 'Plus Jakarta Sans', sans-serif",
            fontSize: 'clamp(3.6rem, 8.2vw, 7.6rem)',
            color: textColor,
          }}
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

          {/* Inline slot that opens between BEYOND and THE for the small blue box */}
          <motion.span
            ref={slotRef}
            initial={false}
            animate={{
              width: isZoomed ? '1.08em' : '0.32em',
              marginLeft: isZoomed ? '0.16em' : '0em',
              marginRight: isZoomed ? '0.16em' : '0em',
            }}
            transition={{
              duration: 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block h-[0.76em] shrink-0"
            aria-hidden="true"
          />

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
        </div>
      </div>

      {/* Line 2: HEADLINE + starburst */}
      <div className="overflow-hidden leading-[0.92] pt-[0.04em] pb-[0.08em]">
        <div
          className="inline-flex items-baseline justify-center tracking-[0.01em] uppercase"
          style={{
            fontFamily: "'Spicy Rice', serif",
            fontSize: 'clamp(4.4rem, 9.8vw, 9.2rem)',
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
      </div>
    </motion.div>
  );
}

function StatementToken({ token, scrollYProgress }) {
  const opacity = useTransform(
    scrollYProgress,
    [token.start, token.end],
    [0.16, 1]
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
  const [slotMetrics, setSlotMetrics] = useState({
    x: 68,
    y: -62,
    width: 112,
    height: 80,
  });

  const scrollRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const heroSlotRef = useRef(null);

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

  // Measure the exact position & size of the inline gap between BEYOND and THE
  useLayoutEffect(() => {
    if (!isHero) return;

    const updateMetrics = () => {
      if (!stageRef.current || !heroSlotRef.current) return;
      const stageRect = stageRef.current.getBoundingClientRect();
      const slotRect = heroSlotRef.current.getBoundingClientRect();
      if (!slotRect.width || !stageRect.width) return;

      const stageCx = stageRect.left + stageRect.width / 2;
      const stageCy = stageRect.top + stageRect.height / 2;
      const slotCx = slotRect.left + slotRect.width / 2;
      const slotCy = slotRect.top + slotRect.height / 2;

      setSlotMetrics({
        x: slotCx - stageCx,
        y: slotCy - stageCy,
        width: slotRect.width,
        height: slotRect.height,
      });
    };

    const raf1 = requestAnimationFrame(updateMetrics);
    const settleTimer = setTimeout(updateMetrics, 950);
    const settleTimer2 = setTimeout(updateMetrics, 1400);

    window.addEventListener('resize', updateMetrics);
    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(settleTimer);
      clearTimeout(settleTimer2);
      window.removeEventListener('resize', updateMetrics);
    };
  }, [isHero]);

  const { scrollYProgress } = useScroll({
    container: scrollRef,
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Small blue box moves from between BEYOND & THE to center and scales into full-screen bg
  const boxX = useTransform(scrollYProgress, [0, 0.36], [slotMetrics.x, 0]);
  const boxY = useTransform(scrollYProgress, [0, 0.36], [slotMetrics.y, 0]);
  const boxScale = useTransform(scrollYProgress, [0, 0.48], [1, 32]);
  const boxRotate = useTransform(scrollYProgress, [0, 0.34], [-4, 0]);
  const boxRadius = useTransform(scrollYProgress, [0, 0.46], [16, 0]);

  // Hero text gently scales & fades out as the small box becomes the background
  const heroOpacity = useTransform(scrollYProgress, [0.12, 0.32], [1, 0]);
  const heroScrollScale = useTransform(scrollYProgress, [0, 0.32], [1, 1.1]);

  // Statement container enters cleanly once the blue bg fills the screen
  const statementOpacity = useTransform(scrollYProgress, [0.38, 0.48], [0, 1]);
  const statementY = useTransform(scrollYProgress, [0.38, 0.52], [32, 0]);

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

      {/* Scroll-driven hero + small blue box expansion track */}
      <div ref={trackRef} className="relative z-10 h-[280vh] w-full">
        <motion.div
          ref={stageRef}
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
          {/* Hero headline (BEYOND [gap] THE / HEADLINE) */}
          <motion.div
            style={{
              opacity: heroOpacity,
              scale: heroScrollScale,
            }}
            className="relative z-10 flex items-center justify-center will-change-transform"
          >
            <HeroLockup
              textColor="#FFFFFF"
              starColor="#FF5A26"
              isZoomed={isHero}
              slotRef={heroSlotRef}
            />
          </motion.div>

          {/* Small blue box between BEYOND and THE -> enlarges on scroll into full-screen bg */}
          <motion.div
            initial={{ opacity: 0, scale: 0.35 }}
            animate={{
              opacity: isHero ? 1 : 0,
              scale: isHero ? 1 : 0.35,
            }}
            transition={{
              duration: 0.8,
              delay: isHero ? 0.35 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              style={{
                x: boxX,
                y: boxY,
                scale: boxScale,
                rotate: boxRotate,
                borderRadius: boxRadius,
                width: slotMetrics.width,
                height: slotMetrics.height,
              }}
              className="relative will-change-transform"
            >
              {/* Layered colorful edge accents */}
              <div
                className="absolute -inset-[2px] rounded-[inherit] opacity-90"
                style={{
                  background:
                    'linear-gradient(135deg, #FF5A26 0%, #FACC15 28%, #4ADE80 56%, #38BDF8 80%, #C4B5FD 100%)',
                  transform: 'translate(2px, 2px)',
                }}
              />
              {/* Main blue box -> expands into full-screen background */}
              <div
                className="relative w-full h-full rounded-[inherit] overflow-hidden"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, #3B82F6 0%, #1D4ED8 52%, #0F2A6B 100%)',
                }}
              >
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    background:
                      'radial-gradient(circle at 75% 78%, rgba(56, 189, 248, 0.55) 0%, transparent 55%)',
                  }}
                />
              </div>
            </motion.div>
          </motion.div>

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
