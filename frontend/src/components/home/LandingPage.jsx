import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const LINE_ONE = 'BEYOND THE';
const LINE_TWO = 'HEADLINE';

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

function HeroLockup({ textColor, starColor, isZoomed }) {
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
      {/* Line 1: rises up from center cutoff */}
      <div className="overflow-hidden leading-[0.95] pb-[0.06em]">
        <div
          className="inline-flex whitespace-nowrap justify-center tracking-[-0.03em] font-black uppercase"
          style={{
            fontFamily: "'Unbounded', 'Plus Jakarta Sans', sans-serif",
            fontSize: 'clamp(3.6rem, 8.2vw, 7.6rem)',
            color: textColor,
          }}
        >
          {LINE_ONE.split('').map((char, idx) => (
            <motion.span
              key={`l1-${idx}`}
              initial={{ y: '115%' }}
              animate={{ y: '0%' }}
              transition={{
                duration: 0.7,
                delay: 0.08 + idx * 0.025,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
              style={{ whiteSpace: char === ' ' ? 'pre' : 'normal' }}
            >
              {char}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Line 2: rises up from center cutoff */}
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

export default function LandingPage() {
  const [phase, setPhase] = useState('reveal'); // 'reveal' -> 'sweep' -> 'hero'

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

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F5EAE4]">
      {/* Base layer (pinkish-cream bg + dark ink text) */}
      <div className="fixed inset-0 flex items-center justify-center">
        <HeroLockup
          textColor="#111111"
          starColor="#FF5A26"
          isZoomed={isHero}
        />
      </div>

      {/* Black curtain sweeping top-to-bottom (black bg + crisp white text) */}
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
        className="fixed inset-0 z-10 flex items-center justify-center bg-[#111111] pointer-events-none"
      >
        <HeroLockup
          textColor="#FFFFFF"
          starColor="#FF5A26"
          isZoomed={isHero}
        />
      </motion.div>
    </div>
  );
}
