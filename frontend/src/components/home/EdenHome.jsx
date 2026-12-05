import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Upload,
  Link2,
  ScanLine,
  FileAudio,
  GitBranch,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Minus,
  Film,
} from "lucide-react";
import { createJob, uploadMedia } from "../../services/api";
import { calcRiskScore } from "../../services/riskScoring";
import JobStatus from "../JobStatus";
import LiquidTabSwitch from "./LiquidTabSwitch";

const MODE_OPTIONS = [
  { id: "text", label: "Visual OCR" },
  { id: "audio", label: "Audio & Speech" },
];

/* ─── Constants ─────────────────────────────────────────────────── */

const ACCEPTED_EXTS = [".mp4", ".mov", ".avi", ".mkv", ".webm", ".jpg", ".jpeg", ".png", ".webp"];
const ACCEPTED_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
  "video/webm",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const MAX_BYTES = 500 * 1024 * 1024;

const PLACEHOLDERS = [
  "https://instagram.com/reel/C8xK2p9L...",
  "https://instagram.com/p/DYGPiYyRyvG/...",
];

const CAPABILITIES = [
  {
    id: "ocr",
    title: "Visual & Frame OCR",
    badgeColor: "#C8E636",
    shape: "burst",
    items: ["Frame-by-frame text extraction", "On-screen caption parsing", "Overlay & chyron detection", "Visual context indexing"],
    cta: "Inspect visual claims in real time",
    previewTag: "VISUAL INTEL",
    previewTitle: "Frame-Level Text Extraction",
    previewMetric: "98.2% OCR CONFIDENCE",
    previewDesc: "Samples keyframes across reels and images to isolate burned-in captions, headlines, and manipulated overlays.",
    previewAccent: "#C8E636",
  },
  {
    id: "audio",
    title: "Audio & Speech Intel",
    badgeColor: "#F5B7C6",
    shape: "flower",
    items: ["Speech-to-text transcription", "Speaker diarization", "Tonal & sentiment mapping", "Claim timestamping"],
    cta: "Decode spoken assertions accurately",
    previewTag: "SIGNAL PROCESSING",
    previewTitle: "Diarized Speech Pipeline",
    previewMetric: "3.1% WORD ERROR RATE",
    previewDesc: "Separates overlapping speakers and maps every spoken statement to exact millisecond intervals for verification.",
    previewAccent: "#F5B7C6",
  },
  {
    id: "claims",
    title: "Claim Corroboration",
    badgeColor: "#8CE08A",
    shape: "clover",
    items: ["Atomic claim decomposition", "Live web cross-referencing", "Primary source retrieval", "Contradiction detection"],
    cta: "Verify assertions against live sources",
    previewTag: "VERIFICATION",
    previewTitle: "Real-Time Source Graph",
    previewMetric: "12.4K+ VERIFIED SOURCES",
    previewDesc: "Breaks complex narratives into atomic factual claims and corroborates each against authoritative intelligence.",
    previewAccent: "#8CE08A",
  },
  {
    id: "verdict",
    title: "Risk & Verdict Scoring",
    badgeColor: "#C3B1E1",
    shape: "spark",
    items: ["Composite credibility index", "Evidence-backed verdicts", "Exportable forensic dossiers", "Audit trail persistence"],
    cta: "Generate structured intelligence reports",
    previewTag: "RISK ENGINE",
    previewTitle: "Traceable Credibility Score",
    previewMetric: "100% CITATION LINKED",
    previewDesc: "Synthesizes visual, audio, and textual signals into an explainable risk verdict with linked source citations.",
    previewAccent: "#C3B1E1",
  },
];

const PIPELINE_STAGES = [
  {
    name: "Ingest",
    headline: "Accepts any link or local media.",
    desc: "Submit an Instagram reel, post URL, or upload raw video and image files up to 500 MB with automatic format normalization.",
  },
  {
    name: "Extract",
    headline: "Isolates every visual and spoken signal.",
    desc: "Dual-track processing runs frame-level OCR alongside high-accuracy speech transcription so no embedded claim is missed.",
  },
  {
    name: "Corroborate",
    headline: "Cross-references against primary evidence.",
    desc: "Each extracted assertion is queried against live web intelligence and authoritative databases to surface supporting or refuting proof.",
  },
  {
    name: "Verdict",
    headline: "Delivers a traceable forensic report.",
    desc: "Receive a structured credibility score, claim-by-claim breakdown, and exportable intelligence dossier in seconds.",
  },
];

/* ─── Geometric SVG Marks (Zero Emojis) ─────────────────────────── */

function Starburst({ size = 16, color = "#FF551A", className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 1L14.6 6.2L20.2 4.3L18.3 9.9L23.5 12.5L18.3 15.1L20.2 20.7L14.6 18.8L12 24L9.4 18.8L3.8 20.7L5.7 15.1L0.5 12.5L5.7 9.9L3.8 4.3L9.4 6.2L12 1Z"
        fill={color}
      />
    </svg>
  );
}

function CapabilityShape({ shape, color, size = 18 }) {
  if (shape === "burst") return <Starburst size={size} color={color} />;
  if (shape === "flower") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="6" r="4" fill={color} />
        <circle cx="17.5" cy="9.5" r="4" fill={color} />
        <circle cx="15.5" cy="16" r="4" fill={color} />
        <circle cx="8.5" cy="16" r="4" fill={color} />
        <circle cx="6.5" cy="9.5" r="4" fill={color} />
        <circle cx="12" cy="12" r="3" fill="#111111" />
      </svg>
    );
  }
  if (shape === "clover") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="4.5" fill={color} />
        <circle cx="15.5" cy="8.5" r="4.5" fill={color} />
        <circle cx="8.5" cy="15.5" r="4.5" fill={color} />
        <circle cx="15.5" cy="15.5" r="4.5" fill={color} />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14 9.5L21.5 12L14 14.5L12 22L10 14.5L2.5 12L10 9.5L12 2Z"
        fill={color}
      />
    </svg>
  );
}

/* ─── Hooks & Helpers ──────────────────────────────────────────── */

function useTypingPlaceholder(strings, speed = 55, pause = 2200) {
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const target = strings[idx % strings.length];
    if (!deleting) {
      if (charIdx < target.length) {
        const t = setTimeout(() => {
          setText(target.slice(0, charIdx + 1));
          setCharIdx((c) => c + 1);
        }, speed);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(t);
    }
    if (charIdx > 0) {
      const t = setTimeout(() => {
        setText(target.slice(0, charIdx - 1));
        setCharIdx((c) => c - 1);
      }, speed / 2.5);
      return () => clearTimeout(t);
    }
    setDeleting(false);
    setIdx((i) => (i + 1) % strings.length);
  }, [charIdx, deleting, idx, strings, speed, pause]);

  return text;
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ─── Main Component ───────────────────────────────────────────── */

function HomeScrollbar({ scrollContainerRef }) {
  const [thumb, setThumb] = useState({ top: 0, height: 18, visible: false });

  useEffect(() => {
    const el = scrollContainerRef?.current;
    if (!el) return;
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
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [scrollContainerRef]);

  if (!thumb.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed right-2.5 top-3 bottom-3 w-1.5 z-50 pointer-events-none mix-blend-difference"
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

export default function EdenHome({ addOperation, operations = [], onOpenPalette }) {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const heroPinRef = useRef(null);
  const recentSectionRef = useRef(null);
  const recentViewportRef = useRef(null);
  const recentTrackRef = useRef(null);
  const inputSectionRef = useRef(null);
  const urlInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Analysis state
  const [inputTab, setInputTab] = useState("url"); // 'url' | 'upload'
  const [url, setUrl] = useState("");
  const [selectedMode, setSelectedMode] = useState("text"); // 'text' | 'audio'
  const [activeJobId, setActiveJobId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Upload state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  // Interactive sections state
  const [activeCapId, setActiveCapId] = useState("ocr");
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [recentMaxScroll, setRecentMaxScroll] = useState(0);
  const [recentViewportWidth, setRecentViewportWidth] = useState(960);

  const placeholder = useTypingPlaceholder(PLACEHOLDERS);
  const activeCap = CAPABILITIES.find((c) => c.id === activeCapId) || CAPABILITIES[0];

  const { scrollYProgress: recentProgress } = useScroll({
    target: recentSectionRef,
    container: scrollContainerRef,
    offset: ["start start", "end end"],
  });
  const smoothRecentProgress = useSpring(recentProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const recentOverflowX = useTransform(smoothRecentProgress, [0, 1], [0, -recentMaxScroll]);

  const { scrollYProgress: recentPassProgress } = useScroll({
    target: recentSectionRef,
    container: scrollContainerRef,
    offset: ["start end", "end start"],
  });
  const smoothRecentPass = useSpring(recentPassProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const recentDriftX = useTransform(smoothRecentPass, [0.08, 0.48], [recentViewportWidth, 0]);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroPinRef,
    container: scrollContainerRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(heroProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const whiteFloodClip = useTransform(
    smoothProgress,
    [0, 0.92],
    ["circle(0% at 50% 100%)", "circle(100% at 50% 100%)"]
  );

  // Hero 3D gyroscope tilt & depth parallax
  const gyroX = useMotionValue(0);
  const gyroY = useMotionValue(0);
  const smoothGyroX = useSpring(gyroX, { stiffness: 130, damping: 18, mass: 0.55 });
  const smoothGyroY = useSpring(gyroY, { stiffness: 130, damping: 18, mass: 0.55 });
  const gyroRotateX = useTransform(smoothGyroY, [-0.5, 0.5], [15, -15]);
  const gyroRotateY = useTransform(smoothGyroX, [-0.5, 0.5], [-18, 18]);
  const topLayerX = useTransform(smoothGyroX, [-0.5, 0.5], [-10, 10]);
  const topLayerY = useTransform(smoothGyroY, [-0.5, 0.5], [-6, 6]);
  const bottomLayerX = useTransform(smoothGyroX, [-0.5, 0.5], [-18, 18]);
  const bottomLayerY = useTransform(smoothGyroY, [-0.5, 0.5], [-11, 11]);
  const starRotate = useTransform(smoothGyroX, [-0.5, 0.5], [-24, 24]);

  const handleHeroMouseMove = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      gyroX.set(nx);
      gyroY.set(ny);
    },
    [gyroX, gyroY]
  );

  const handleHeroMouseLeave = useCallback(() => {
    gyroX.set(0);
    gyroY.set(0);
  }, [gyroX, gyroY]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    try {
      if (localStorage.getItem("eden:landingCompleted") === "1") {
        localStorage.setItem("eden:homeUnlocked", "1");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onOrientation = (e) => {
      if (typeof e.gamma !== "number" || typeof e.beta !== "number") return;
      const nx = Math.max(-0.5, Math.min(0.5, e.gamma / 45));
      const ny = Math.max(-0.5, Math.min(0.5, (e.beta - 35) / 45));
      gyroX.set(nx);
      gyroY.set(ny);
    };
    window.addEventListener("deviceorientation", onOrientation);
    return () => window.removeEventListener("deviceorientation", onOrientation);
  }, [gyroX, gyroY]);

  const scrollToTerminal = useCallback(() => {
    inputSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => urlInputRef.current?.focus(), 450);
  }, []);

  const scrollToId = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!url.trim() || !selectedMode || isSubmitting) return;
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const job = await createJob(url.trim(), selectedMode);
      if (job.error) {
        setErrorMsg(job.error);
      } else {
        const label = url.trim().replace(/^https?:\/\//, "").slice(0, 40) || "Pending Target";
        addOperation({
          id: job.id,
          url: url.trim(),
          label,
          riskLevel: "pending",
          riskScore: null,
          timestamp: Date.now(),
        });
        setActiveJobId(job.id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to submit URL for analysis. Please verify the link and backend connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileProcess = async (file) => {
    if (!file) return;
    setErrorMsg(null);
    const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
    if (!ACCEPTED_TYPES.includes(file.type) && !ACCEPTED_EXTS.includes(ext)) {
      setErrorMsg("Unsupported file format. Please upload MP4, MOV, AVI, MKV, WEBM, JPG, PNG, or WEBP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg("File exceeds 500 MB limit.");
      return;
    }

    setSelectedFile(file);
    setUploadProgress(0);
    try {
      const job = await uploadMedia(file, selectedMode, (pct) => setUploadProgress(pct));
      if (job?.error) {
        setErrorMsg(job.error);
        setUploadProgress(null);
      } else {
        addOperation({
          id: job.id,
          url: null,
          label: job?.original_filename || file.name,
          riskLevel: "pending",
          riskScore: null,
          timestamp: Date.now(),
        });
        setUploadProgress(null);
        setActiveJobId(job.id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "Upload failed. Please try again.");
      setUploadProgress(null);
    }
  };

  const handleJobComplete = useCallback(
    (jobId, jobData) => {
      const claims = jobData?.claims?.length ? jobData.claims : jobData?.report?.report_data?.claims || [];
      const rawScore = jobData?.report?.report_data?.overall_risk_score ?? jobData?.risk_score ?? jobData?.riskScore ?? null;
      const { score, level } = calcRiskScore(claims, rawScore);
      const targetUrl = jobData?.instagram_url || url || null;
      const label = targetUrl
        ? targetUrl.replace(/^https?:\/\//, "").slice(0, 40)
        : jobData?.original_filename || selectedFile?.name || "Local Upload";

      addOperation({
        id: jobId,
        url: targetUrl,
        label,
        riskLevel: level,
        riskScore: score,
        timestamp: Date.now(),
      });
      navigate(`/operation/${jobId}`);
    },
    [navigate, url, selectedFile, addOperation]
  );

  const handleReset = useCallback(() => {
    setUrl("");
    setSelectedFile(null);
    setUploadProgress(null);
    setActiveJobId(null);
    setErrorMsg(null);
  }, []);

  const recentOps = operations.filter((o) => o.riskLevel !== "pending");

  useEffect(() => {
    const measure = () => {
      const vp = recentViewportRef.current;
      const track = recentTrackRef.current;
      if (!vp || !track) {
        setRecentMaxScroll(0);
        return;
      }
      setRecentViewportWidth(vp.clientWidth);
      setRecentMaxScroll(Math.max(0, track.scrollWidth - vp.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (recentViewportRef.current) ro.observe(recentViewportRef.current);
    if (recentTrackRef.current) ro.observe(recentTrackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [recentOps.length]);

  return (
    <div
      ref={scrollContainerRef}
      className="scrollbar-hide"
      style={{
        position: "relative",
        isolation: "isolate",
        height: "100dvh",
        overflowY: "auto",
        overflowX: "hidden",
        overscrollBehavior: "none",
        background: "#111111",
        color: "#F4F4F0",
        fontFamily: "'Plus Jakarta Sans', 'Geist', sans-serif",
      }}
    >
      <HomeScrollbar scrollContainerRef={scrollContainerRef} />
      {/* ── Radial White Flood Overlay (Bottom Center -> Outward) ── */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 bg-white pointer-events-none z-0"
        style={{ clipPath: whiteFloodClip }}
      />
      {/* ── Top Navigation Bar ────────────────────────────────────── */}
      <header className="contents">
        {/* Top-Left Brand Wordmark (Bitwip style) */}
        <button
          onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed top-6 left-6 md:left-12 z-40 inline-flex items-baseline gap-0.5 font-extrabold tracking-[-0.04em] text-xl md:text-2xl leading-none cursor-pointer bg-transparent border-0 p-0 uppercase mix-blend-difference text-white"
          style={{ fontFamily: "'Unbounded', sans-serif" }}
        >
          <span>EDEN</span>
          <Starburst size={11} color="#FF551A" className="translate-y-[1px]" />
        </button>

        {/* Right Nav Pill (Glassmorphism matching results navbar) */}
        <nav
          className="fixed top-5 right-6 md:right-12 z-40 flex h-9 items-center gap-2.5 md:gap-3 px-4 rounded-full"
          style={{
            background: "rgba(72, 72, 70, 0.78)",
            backdropFilter: "blur(20px) saturate(160%)",
            WebkitBackdropFilter: "blur(20px) saturate(160%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            boxShadow: "0 8px 28px rgba(0, 0, 0, 0.14)",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <button
            onClick={() => navigate("/")}
            className="px-1 py-0 text-[12.5px] leading-none font-semibold tracking-[-0.01em] text-white/80 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
          >
            Landing
          </button>
          <span aria-hidden="true" className="w-px h-3.5 bg-white/20" />
          <button
            onClick={scrollToTerminal}
            className="px-1 py-0 text-[12.5px] leading-none font-semibold tracking-[-0.01em] text-white/92 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
          >
            Truth Desk
          </button>
        </nav>
      </header>

      {/* ── SECTION 1: Pinned Hero Fill Sequence ─────────────────── */}
      <div ref={heroPinRef} className="relative z-10 h-[165dvh] w-full mix-blend-difference">
        <section
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="sticky top-0 h-[100dvh] w-full flex flex-col items-center justify-center py-8 px-6 md:px-12"
        >
          <div
            className="w-full flex flex-col items-center justify-center text-center"
            style={{ perspective: "1100px" }}
          >
            {/* Giant Editorial Headline (3D Gyroscope) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              style={{
                rotateX: gyroRotateX,
                rotateY: gyroRotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative flex flex-col items-center select-none will-change-transform"
            >
              <motion.div
                style={{
                  x: topLayerX,
                  y: topLayerY,
                  transform: "translateZ(24px)",
                }}
                className="flex flex-wrap items-center justify-center gap-4 md:gap-10"
              >
                <span
                  className="text-[clamp(3.2rem,9.5vw,8.5rem)] font-extrabold leading-[0.9] tracking-[-0.03em] text-white"
                  style={{ fontFamily: "'Unbounded', sans-serif" }}
                >
                  TRUTH
                </span>

                <span
                  className="text-[clamp(3.2rem,9.5vw,8.5rem)] font-extrabold leading-[0.9] tracking-[-0.03em] text-white"
                  style={{ fontFamily: "'Unbounded', sans-serif" }}
                >
                  MEETS
                </span>
              </motion.div>

              <motion.div
                style={{
                  x: bottomLayerX,
                  y: bottomLayerY,
                  transform: "translateZ(52px)",
                }}
                className="flex items-center justify-center gap-4 mt-2"
              >
                <span
                  className="text-[clamp(3.8rem,11.5vw,10rem)] font-normal leading-[0.95] tracking-[0.01em] text-white"
                  style={{ fontFamily: "'Spicy Rice', 'Fraunces', serif" }}
                >
                  CLARITY
                </span>
                <motion.span
                  style={{ rotate: starRotate, transform: "translateZ(20px)" }}
                  className="inline-flex mt-4 md:mt-8"
                >
                  <Starburst size={36} color="#FF551A" />
                </motion.span>
              </motion.div>
            </motion.div>

            {/* Subtle Scroll Cue */}
            <motion.button
              type="button"
              onClick={scrollToTerminal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-14 inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/45 hover:text-white transition-colors bg-transparent border-0 cursor-pointer"
            >
              <span>Scroll to analyze</span>
              <ArrowRight size={13} className="rotate-90 text-[#FF551A]" />
            </motion.button>
          </div>
        </section>
      </div>

      {/* ── SECTION 2: Input Console (Cinematic White Reveal) ──── */}
      <section
        ref={inputSectionRef}
        className="relative z-20 min-h-[94dvh] w-full flex flex-col items-center justify-center py-24 px-6 md:px-12 bg-white rounded-b-[36px] md:rounded-b-[56px]"
      >
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="w-full max-w-4xl mx-auto"
        >
          <div className="text-center mb-10">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#FF551A] mb-3">
              TRUTH DESK
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111111]">
              {activeJobId ? "Running verification pipeline." : "Drop a link or media file to verify."}
            </h2>
          </div>

          <AnimatePresence mode="wait">
            {!activeJobId ? (
              <motion.div
                key="truth-desk-input"
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[32px] p-5 md:p-6 border border-white/80 text-left transition-all bg-gradient-to-b from-[#FFFFFF] to-[#F3F3EE]"
                style={{
                  boxShadow:
                    "0 28px 60px -14px rgba(0, 0, 0, 0.16), 0 10px 24px -8px rgba(0, 0, 0, 0.08), inset 0 4px 10px rgba(255, 255, 255, 0.95), inset 0 -6px 14px rgba(0, 0, 0, 0.06)",
                }}
              >
            {/* Top Bar: Source Tabs + Mode Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-black/10">
              {/* Input Type Switcher */}
              <LiquidTabSwitch
                activeTab={inputTab}
                onChange={(nextTab) => {
                  setInputTab(nextTab);
                  setErrorMsg(null);
                }}
              />

              {/* Modality Selector */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-black/40 hidden sm:inline">
                  Mode:
                </span>
                <LiquidTabSwitch
                  options={MODE_OPTIONS}
                  activeTab={selectedMode}
                  onChange={setSelectedMode}
                  size="sm"
                  accent="orange"
                />
              </div>
            </div>

            {/* Input Area (Fixed height across tabs) */}
            <div className="min-h-[76px] flex flex-col justify-center">
              {inputTab === "url" ? (
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      ref={urlInputRef}
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder={placeholder || "https://instagram.com/reel/..."}
                      disabled={isSubmitting || !!activeJobId}
                      className="w-full bg-[#ECECE7] text-[#111111] placeholder:text-black/35 text-sm md:text-base px-5 py-4 rounded-[22px] border border-black/[0.06] focus:border-[#FF551A]/60 focus:bg-[#F6F6F2] focus:ring-2 focus:ring-[#FF551A]/15 focus:outline-none transition-all font-mono"
                      style={{
                        boxShadow:
                          "inset 0 3px 7px rgba(0, 0, 0, 0.08), inset 0 -2px 5px rgba(255, 255, 255, 0.9), 0 1px 0 rgba(255, 255, 255, 0.9)",
                      }}
                    />
                    {url && !activeJobId && (
                      <button
                        type="button"
                        onClick={() => setUrl("")}
                        aria-label="Clear URL"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/40 hover:text-[#111111] bg-transparent border-0 cursor-pointer p-1"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!url.trim() || isSubmitting || !!activeJobId}
                    className="group flex items-center justify-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full text-sm font-semibold text-white border-0 cursor-pointer transition-all active:translate-y-[1px] disabled:opacity-45 disabled:cursor-not-allowed shrink-0 bg-gradient-to-b from-[#FF6E3B] to-[#EE4409]"
                    style={{
                      boxShadow:
                        "0 10px 22px -4px rgba(255, 85, 26, 0.45), 0 4px 8px rgba(0, 0, 0, 0.12), inset 0 3px 5px rgba(255, 255, 255, 0.42), inset 0 -4px 7px rgba(155, 35, 0, 0.38)",
                    }}
                  >
                    <span>{isSubmitting ? "Dispatching..." : "Run Analysis"}</span>
                    <span
                      className="w-9 h-9 rounded-full bg-gradient-to-b from-[#2A2A2E] to-[#0D0D0F] flex items-center justify-center transition-transform group-hover:translate-x-0.5"
                      style={{
                        boxShadow:
                          "inset 0 1px 1px rgba(255, 255, 255, 0.2), 0 2px 4px rgba(0, 0, 0, 0.35)",
                      }}
                    >
                      {isSubmitting ? (
                        <Loader2 size={15} className="animate-spin text-white" />
                      ) : (
                        <ArrowRight size={15} className="text-white" />
                      )}
                    </span>
                  </button>
                </form>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer?.files?.[0];
                    if (file) handleFileProcess(file);
                  }}
                  onClick={() => !uploadProgress && !activeJobId && fileInputRef.current?.click()}
                  className={`relative rounded-[22px] border border-dashed px-5 py-3.5 min-h-[76px] flex items-center justify-center transition-all cursor-pointer ${isDragging
                      ? "border-[#FF551A] bg-[#FF551A]/10"
                      : "border-black/15 bg-[#ECECE7] hover:border-black/35"
                    }`}
                  style={{
                    boxShadow:
                      "inset 0 3px 7px rgba(0, 0, 0, 0.08), inset 0 -2px 5px rgba(255, 255, 255, 0.9), 0 1px 0 rgba(255, 255, 255, 0.9)",
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_EXTS.join(",")}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileProcess(file);
                      e.target.value = "";
                    }}
                  />

                  {uploadProgress !== null ? (
                    <div className="space-y-2 w-full max-w-md mx-auto">
                      <div className="flex items-center justify-between text-xs font-mono text-black/80">
                        <span className="truncate max-w-[220px]">{selectedFile?.name}</span>
                        <span className="text-[#FF551A]">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-black/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{ width: `${uploadProgress}%`, background: "#FF551A" }}
                        />
                      </div>
                      <p className="text-[11px] font-mono text-black/50 text-center">
                        Uploading {selectedFile ? formatBytes(selectedFile.size) : ""} to forensic pipeline...
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3.5 text-left">
                      <div className="w-10 h-10 rounded-full bg-black/5 border border-black/10 flex items-center justify-center shrink-0">
                        <Film size={17} className="text-[#FF551A]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#111111]">
                          Drop video or image here, or <span className="text-[#FF551A] underline underline-offset-4">browse files</span>
                        </p>
                        <p className="text-xs font-mono text-black/45">
                          MP4, MOV, AVI, MKV, WEBM, JPG, PNG, WEBP · Max 500 MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Error Banner */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 text-xs font-mono"
                >
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="truth-desk-pipeline"
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="border-t border-black/10 pt-5 text-left"
              >
                <JobStatus jobId={activeJobId} onComplete={handleJobComplete} onReset={handleReset} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ── SECTION 3: Recent Operations / Showcase (Dark Transition) ── */}
      <section
        ref={recentSectionRef}
        className="relative z-10 -mt-10 bg-[#111111] text-white overflow-x-clip"
        style={
          recentOps.length > 0 && recentMaxScroll > 0
            ? { height: `calc(100dvh + ${recentMaxScroll}px)` }
            : undefined
        }
      >
        <div
          className={
            recentOps.length > 0 && recentMaxScroll > 0
              ? "sticky top-0 min-h-[100dvh] w-full flex items-center pt-20 pb-16 md:pt-24 md:pb-20 px-6 md:px-12"
              : "w-full min-h-[calc(100dvh-28px)] flex items-center pt-20 pb-16 md:pt-24 md:pb-20 px-6 md:px-12"
          }
        >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Headline (Bitwip "We've got guts, just like you" typography) */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <p className="text-sm md:text-base font-mono font-semibold uppercase tracking-[0.2em] text-[#FF551A] mb-5">
              {recentOps.length > 0 ? "BEYOND THE FRAME" : "ENGINE HIGHLIGHTS"}
            </p>
            <h2
              className="m-0 text-white"
              style={{
                fontFamily: "'Unbounded', sans-serif",
                fontSize: "clamp(2.25rem, 4.1vw, 3.65rem)",
                fontWeight: 500,
                lineHeight: 1.06,
                letterSpacing: "-0.03em",
              }}
            >
              {recentOps.length > 0 ? (
                <>
                  Narratives{" "}
                  <span style={{ fontFamily: "'Spicy Rice', serif", fontWeight: 400, letterSpacing: "0.01em" }}>
                    under
                  </span>
                  <br />
                  the lens.
                  <Starburst size={20} color="#FF551A" className="inline-block ml-2.5 align-baseline" />
                </>
              ) : (
                <>
                  Engineered for{" "}
                  <span style={{ fontFamily: "'Spicy Rice', serif", fontWeight: 400, letterSpacing: "0.01em" }}>
                    signal
                  </span>{" "}
                  clarity.
                  <Starburst size={20} color="#FF551A" className="inline-block ml-2.5 align-baseline" />
                </>
              )}
            </h2>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              onClick={() => navigate("/operations")}
              className="group mt-7 sm:mt-8 w-full sm:w-auto justify-between sm:justify-start inline-flex items-center gap-3 rounded-full px-5 py-3 sm:py-2.5 bg-[#FF551A] text-[#111111] font-semibold text-sm border-0 cursor-pointer"
            >
              <span>Open Archive</span>
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white inline-flex items-center justify-center shrink-0">
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </span>
            </motion.button>
          </div>

          {/* Right Side: Horizontal Scrollable Dossier Cards with Media Previews */}
          <div ref={recentViewportRef} className="lg:col-span-8 min-w-0 overflow-hidden pt-2 pb-4">
            {recentOps.length > 0 ? (
              <motion.div
                ref={recentTrackRef}
                style={{ x: recentMaxScroll > 0 ? recentOverflowX : recentDriftX }}
                className="flex flex-nowrap gap-5 w-max"
              >
                {recentOps.map((op) => {
                  const riskUpper = String(op.riskLevel || "COMPLETED").toUpperCase();
                  const scoreBadgeClass =
                    riskUpper === "HIGH"
                      ? "bg-[#FF551A] text-[#111111]"
                      : riskUpper === "MEDIUM"
                      ? "bg-amber-400 text-[#111111]"
                      : "bg-white/90 text-[#111111]";
                  const dotClass =
                    riskUpper === "HIGH"
                      ? "bg-[#FF551A]"
                      : riskUpper === "MEDIUM"
                      ? "bg-amber-400"
                      : "bg-emerald-400";

                  return (
                    <motion.div
                      key={op.id}
                      onClick={() => navigate(`/operation/${op.id}`)}
                      whileHover={{ y: -6, scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className="group shrink-0 w-[265px] sm:w-[285px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#1A1A1A] to-[#131313] shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_22px_48px_rgba(0,0,0,0.55)] cursor-pointer flex flex-col"
                    >
                      {/* Media Preview */}
                      <div className="relative w-full h-[225px] bg-[#0B0B0B] overflow-hidden flex items-center justify-center">
                        {op.thumbnailUrl ? (
                          <img
                            src={op.thumbnailUrl}
                            alt={op.label}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : op.videoUrl ? (
                          <video
                            src={op.videoUrl}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1C1C1C] to-[#0B0B0B] text-white/25">
                            <ScanLine size={28} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/40 pointer-events-none" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-white/95 border border-white/10">
                            <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                            {riskUpper}
                          </span>
                          {op.riskScore !== null && op.riskScore !== undefined && (
                            <span className={`text-[11px] font-mono font-bold tabular-nums px-2.5 py-1 rounded-full shadow-sm ${scoreBadgeClass}`}>
                              {op.riskScore}%
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Body & Visual Hierarchy */}
                      <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                        <div className="space-y-3">
                          {op.leadClaim && (
                            <div>
                              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#FF551A]/90 mb-1.5 mt-0">
                                Lead Claim
                              </p>
                              <p className="text-[13.5px] font-semibold text-white/95 leading-[1.45] tracking-[-0.01em] m-0 break-words">
                                “{op.leadClaim}”
                              </p>
                            </div>
                          )}
                          <div className={op.leadClaim ? "pt-2.5 border-t border-white/[0.07]" : ""}>
                            <p className="text-[11.5px] font-mono text-white/55 leading-snug m-0 break-all">
                              {op.label}
                            </p>
                            <p className="text-[11px] font-mono text-white/35 mt-1 mb-0">
                              {new Date(op.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                          <span className="text-xs font-semibold tracking-wide text-white/80 group-hover:text-[#FF551A] transition-colors">
                            View report
                          </span>
                          <span className="w-7 h-7 rounded-full bg-white/[0.06] group-hover:bg-[#FF551A] text-white/80 group-hover:text-[#111111] inline-flex items-center justify-center transition-all">
                            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    tag: "VISUAL FORENSICS",
                    title: "Frame & Overlay OCR",
                    desc: "Detects manipulated chyrons, synthetic captions, and out-of-context screenshots.",
                    icon: ScanLine,
                  },
                  {
                    tag: "SPEECH INTELLIGENCE",
                    title: "Diarized Audio Claims",
                    desc: "Transcribes multi-speaker reels and isolates verifiable factual assertions.",
                    icon: FileAudio,
                  },
                  {
                    tag: "KNOWLEDGE GRAPH",
                    title: "Source Corroboration",
                    desc: "Cross-checks extracted claims against live primary evidence with citations.",
                    icon: GitBranch,
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    onClick={scrollToTerminal}
                    className="group rounded-2xl p-6 border border-white/10 bg-white/[0.04] hover:border-white/25 transition-all cursor-pointer flex flex-col justify-between min-h-[220px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-white/50">
                        {card.tag}
                      </span>
                      <card.icon size={18} className="text-[#FF551A]" />
                    </div>
                    <div className="my-5">
                      <h3 className="text-lg font-semibold text-white mb-2">{card.title}</h3>
                      <p className="text-sm text-white/60 leading-relaxed">{card.desc}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-white/75 group-hover:text-[#FF551A] transition-colors">
                      <span>Verify now</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
