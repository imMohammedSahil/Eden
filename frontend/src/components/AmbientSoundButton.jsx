import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { VolumeX } from "lucide-react";

const AmbientSoundContext = createContext(null);

export function useAmbientSound() {
  return useContext(AmbientSoundContext);
}

const YT_VIDEO_ID = "dIwwjy4slI8";
const START_SECONDS = 38;
const DEFAULT_VOLUME = 34;
const FADE_IN_MS = 1600;

let ytApiPromise = null;

function loadYouTubeIframeAPI() {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timeoutId = setTimeout(() => {
      ytApiPromise = null;
      reject(new Error("YouTube IFrame API load timeout"));
    }, 10000);

    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeoutId);
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };

    if (!document.getElementById("eden-yt-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "eden-yt-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => {
        clearTimeout(timeoutId);
        ytApiPromise = null;
        reject(new Error("Failed to load YouTube IFrame API"));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function AmbientSoundProvider({ children }) {
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const mountedRef = useRef(true);
  const fadeRafRef = useRef(null);
  const hasStartedOnceRef = useRef(false);

  // Cursor auto-pill refs & state
  const cursorPillRef = useRef(null);
  const cursorPosRef = useRef({ x: -9999, y: -9999 });
  const cursorTargetRef = useRef({ x: -9999, y: -9999 });
  const cursorAnimRef = useRef(null);
  const [cursorMoved, setCursorMoved] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [pillHidden, setPillHidden] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeInVolume = useCallback(
    (player) => {
      cancelFade();
      try {
        player.setVolume(0);
      } catch {
        return;
      }
      const startTime = performance.now();
      const step = (now) => {
        if (!mountedRef.current) return;
        const t = Math.min(1, (now - startTime) / FADE_IN_MS);
        const eased = t * (2 - t); // ease-out quad
        try {
          player.setVolume(Math.round(eased * DEFAULT_VOLUME));
        } catch {
          return;
        }
        if (t < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
        }
      };
      fadeRafRef.current = requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const startPlayback = useCallback(() => {
    const player = playerRef.current;
    setHasError(false);
    if (!player || !readyRef.current) {
      pendingPlayRef.current = true;
      setIsPlaying(true);
      return;
    }
    try {
      setIsPlaying(true);
      if (typeof player.unMute === "function") {
        player.unMute();
      }
      if (!hasStartedOnceRef.current) {
        hasStartedOnceRef.current = true;
      }
      player.playVideo();
      fadeInVolume(player);
    } catch {
      setIsPlaying(false);
    }
  }, [fadeInVolume]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !playerContainerRef.current) return;
        playerRef.current = new YT.Player(playerContainerRef.current, {
          height: "1",
          width: "1",
          videoId: YT_VIDEO_ID,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            start: START_SECONDS,
            loop: 1,
            playlist: YT_VIDEO_ID,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: (e) => {
              readyRef.current = true;
              e.target.setVolume(0);
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                hasStartedOnceRef.current = true;
                if (typeof e.target.unMute === "function") {
                  e.target.unMute();
                }
                e.target.playVideo();
                fadeInVolume(e.target);
                setIsPlaying(true);
              }
            },
            onStateChange: (e) => {
              if (!mountedRef.current) return;
              const state = e.data;
              if (state === YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                setIsBuffering(false);
                setHasError(false);
              } else if (state === YT.PlayerState.PAUSED) {
                setIsPlaying(false);
                setIsBuffering(false);
              } else if (state === YT.PlayerState.ENDED) {
                e.target.seekTo(START_SECONDS, true);
                e.target.playVideo();
                fadeInVolume(e.target);
              }
            },
            onError: () => {
              if (!mountedRef.current) return;
              pendingPlayRef.current = false;
              cancelFade();
              setIsPlaying(false);
              setIsBuffering(false);
              setHasError(true);
            },
          },
        });
      })
      .catch(() => {
        if (!mountedRef.current) return;
        pendingPlayRef.current = false;
        setIsPlaying(false);
        setIsBuffering(false);
        setHasError(true);
      });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      cancelFade();
      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [cancelFade, fadeInVolume]);

  // Watchdog: never leave the pill stuck on "Loading…" if YouTube stalls or autoplay is blocked
  useEffect(() => {
    if (!isBuffering || isPlaying) return;
    const timer = setTimeout(() => {
      pendingPlayRef.current = false;
      setIsBuffering(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isBuffering, isPlaying]);

  // Floating cursor prompt ("CLICK — TO ENABLE MUSIC") until first page click
  useEffect(() => {
    if (hasInteracted) return;

    let initialized = false;

    const updatePosition = () => {
      if (initialized) {
        cursorPosRef.current.x += (cursorTargetRef.current.x - cursorPosRef.current.x) * 0.18;
        cursorPosRef.current.y += (cursorTargetRef.current.y - cursorPosRef.current.y) * 0.18;
        if (cursorPillRef.current) {
          cursorPillRef.current.style.transform = `translate3d(${cursorPosRef.current.x + 18}px, ${cursorPosRef.current.y + 18}px, 0)`;
        }
      }
      cursorAnimRef.current = requestAnimationFrame(updatePosition);
    };

    cursorAnimRef.current = requestAnimationFrame(updatePosition);

    const handleMouseMove = (e) => {
      if (!initialized) {
        initialized = true;
        cursorPosRef.current.x = e.clientX;
        cursorPosRef.current.y = e.clientY;
        setCursorMoved(true);
      }
      cursorTargetRef.current.x = e.clientX;
      cursorTargetRef.current.y = e.clientY;
    };

    const handleGlobalClick = (e) => {
      setHasInteracted(true);
      // If user clicked the Sound pill itself, toggleSound handles it
      if (e.target && e.target.closest && e.target.closest("[data-eden-sound-toggle]")) {
        return;
      }
      startPlayback();
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("click", handleGlobalClick, { once: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleGlobalClick);
      if (cursorAnimRef.current) {
        cancelAnimationFrame(cursorAnimRef.current);
      }
    };
  }, [hasInteracted, startPlayback]);

  const toggleSound = useCallback(() => {
    setHasInteracted(true);
    const player = playerRef.current;
    if (!player || !readyRef.current) {
      const next = !isPlaying;
      pendingPlayRef.current = next;
      setIsPlaying(next);
      return;
    }

    if (isPlaying) {
      pendingPlayRef.current = false;
      cancelFade();
      try {
        player.pauseVideo();
      } catch {
        // ignore
      }
      setIsPlaying(false);
      setIsBuffering(false);
    } else {
      startPlayback();
    }
  }, [cancelFade, isPlaying, startPlayback]);

  return (
    <AmbientSoundContext.Provider
      value={{
        isPlaying,
        isBuffering,
        hasError,
        pillHidden,
        setPillHidden,
        toggleSound,
      }}
    >
      {children}

      {/* Hidden YouTube audio-only IFrame host (kept in-viewport at 2x2 so browsers don't throttle it) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          right: 0,
          bottom: 0,
          width: 2,
          height: 2,
          opacity: 0.001,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        <div ref={playerContainerRef} />
      </div>

      {/* Floating Cursor Auto-Pill (before first click) */}
      {!hasInteracted && (
        <div
          ref={cursorPillRef}
          aria-hidden="true"
          className={`eden-audio-cursor-pill ${cursorMoved ? "is-visible" : ""}`}
        >
          <span className="eden-audio-cursor-dot" />
          <span className="eden-audio-cursor-text">CLICK — TO ENABLE MUSIC</span>
        </div>
      )}

      <style>{`
        .eden-audio-cursor-pill {
          position: fixed;
          top: 0;
          left: 0;
          z-index: 999999;
          pointer-events: none;
          user-select: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 15px;
          background: #111111;
          color: #F4F3EE;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.32);
          opacity: 0;
          transform: translate3d(-9999px, -9999px, 0);
          transition: opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform, opacity;
        }
        .eden-audio-cursor-pill.is-visible {
          opacity: 1;
        }
        .eden-audio-cursor-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #FF5A26;
          flex-shrink: 0;
          animation: edenCursorPulse 1.4s infinite ease-in-out;
        }
        @keyframes edenCursorPulse {
          0%, 100% {
            transform: scale(0.85);
            opacity: 0.65;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
        }
        .eden-audio-cursor-text {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          line-height: 1;
          white-space: nowrap;
          color: #F4F3EE;
        }
        @media (max-width: 768px) {
          .eden-audio-cursor-pill {
            display: none;
          }
        }
      `}</style>
    </AmbientSoundContext.Provider>
  );
}

export function AmbientSoundPill({ variant = "floating", placement = "top-right" }) {
  const ctx = useAmbientSound();
  if (!ctx || ctx.pillHidden) return null;

  const { isPlaying, hasError, toggleSound } = ctx;
  const isNavbar = variant === "navbar";

  const positionClass = isNavbar
    ? "relative shrink-0"
    : placement === "beside-landing-nav"
    ? "fixed top-5 right-[124px] md:right-[148px] z-[80]"
    : placement === "beside-app-nav"
    ? "fixed top-5 right-[214px] md:right-[244px] z-[80]"
    : "fixed top-5 right-6 md:right-12 z-[80]";

  return (
    <div
      className={`${positionClass} flex items-center ${
        isNavbar ? "" : "h-9"
      } rounded-full transition-colors duration-200`}
      style={{
        background: isPlaying ? "#FF5A26" : "#111111",
        border: isPlaying ? "1px solid #FF5A26" : "1px solid #262624",
        boxShadow: isNavbar ? "none" : "0 8px 24px rgba(0, 0, 0, 0.22)",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <button
        type="button"
        data-eden-sound-toggle="true"
        onClick={toggleSound}
        aria-label={
          hasError
            ? 'Ambient audio blocked or unavailable — click to retry'
            : isPlaying
            ? 'Pause ambient music — Nils Frahm "Says"'
            : 'Play ambient music — Nils Frahm "Says"'
        }
        className={`flex items-center gap-2 ${
          isNavbar ? "px-3 py-1.5 text-[12px]" : "h-full px-3.5 text-[12.5px] leading-none"
        } font-semibold tracking-[-0.01em] text-white transition-colors bg-transparent border-0 cursor-pointer`}
      >
        {isPlaying ? (
          <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
            <span
              className="w-[2px] rounded-full bg-white animate-pulse"
              style={{ height: "65%", animationDuration: "0.9s" }}
            />
            <span
              className="w-[2px] rounded-full bg-white animate-pulse"
              style={{ height: "100%", animationDuration: "0.65s" }}
            />
            <span
              className="w-[2px] rounded-full bg-white animate-pulse"
              style={{ height: "50%", animationDuration: "1.1s" }}
            />
          </span>
        ) : (
          <VolumeX size={isNavbar ? 13 : 14} className="text-white/85" />
        )}

        <span>{isPlaying ? "Says · On" : "Sound"}</span>
      </button>
    </div>
  );
}

export default AmbientSoundPill;
