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

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };

    if (!document.getElementById("eden-yt-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "eden-yt-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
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
    if (!player || !readyRef.current) {
      pendingPlayRef.current = true;
      setIsBuffering(true);
      return;
    }
    try {
      if (!hasStartedOnceRef.current) {
        hasStartedOnceRef.current = true;
