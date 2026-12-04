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
  Command,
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

export default function EdenHome({ addOperation, operations = [], onOpenPalette }) {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const heroPinRef = useRef(null);
  const recentSectionRef = useRef(null);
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

  const placeholder = useTypingPlaceholder(PLACEHOLDERS);
  const activeCap = CAPABILITIES.find((c) => c.id === activeCapId) || CAPABILITIES[0];

  const { scrollYProgress: recentProgress } = useScroll({
    target: recentSectionRef,
    container: scrollContainerRef,
    offset: ["start end", "end start"],
  });
  const smoothRecentProgress = useSpring(recentProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const recentTrackX = useTransform(smoothRecentProgress, [0.08, 0.72], ["-320px", "0px"]);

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

  return (
    <div
      ref={scrollContainerRef}
      style={{
        height: "100dvh",
        overflowY: "auto",
        overflowX: "hidden",
        background: "#111111",
        color: "#F4F4F0",
        fontFamily: "'Plus Jakarta Sans', 'Geist', sans-serif",
      }}
    >
      {/* ── Radial White Flood Overlay (Bottom Center -> Outward) ── */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 bg-white pointer-events-none z-0"
        style={{ clipPath: whiteFloodClip }}
      />
      {/* ── Top Navigation Bar ────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-40 w-full mix-blend-difference text-white">
        <div className="w-full px-6 md:px-12 pt-6 pb-4 flex items-center justify-between">
          {/* Top-Left Brand Wordmark (Bitwip style) */}
          <button
            onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-baseline gap-0.5 font-extrabold tracking-[-0.04em] text-xl md:text-2xl leading-none cursor-pointer bg-transparent border-0 p-0 uppercase text-white"
            style={{ fontFamily: "'Unbounded', sans-serif" }}
          >
            <span>EDEN</span>
            <Starburst size={11} color="#FF551A" className="translate-y-[1px]" />
          </button>

          {/* Right Nav Links */}
          <nav className="flex items-center gap-5 md:gap-8 text-[13px] font-medium text-white/85">
            <button
              onClick={scrollToTerminal}
              className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer text-inherit p-0"
            >
              Truth Desk
            </button>
            <button
              onClick={() => navigate("/operations")}
              className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer text-inherit p-0"
            >
              Archive
            </button>
            <button
              onClick={() => navigate("/library")}
              className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer text-inherit p-0"
            >
              Research
            </button>
            <button
              onClick={onOpenPalette}
              title="Command Palette (Ctrl+K)"
              className="flex items-center gap-1 text-white/70 hover:text-white transition-colors rounded-full px-2.5 py-1 text-[11px] font-mono cursor-pointer border border-white/20 bg-transparent"
            >
              <Command size={11} />
              <span>K</span>
            </button>
          </nav>
        </div>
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
        className="relative z-20 min-h-[85dvh] w-full flex flex-col items-center justify-center py-24 px-6 md:px-12 bg-white rounded-b-[36px] md:rounded-b-[56px]"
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
              Drop a link or media file to verify.
            </h2>
          </div>

          <div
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
                className={`relative rounded-[22px] border border-dashed px-5 py-3.5 min-h-[76px] flex items-center justify-center transition-all cursor-pointer ${
                  isDragging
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
          </div>

          {/* Live JobStatus Panel when active */}
          <AnimatePresence>
            {activeJobId && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mt-6 rounded-3xl overflow-hidden border border-black/10 bg-[#111111] p-4 md:p-6 text-left shadow-2xl"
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
        className="relative z-10 -mt-14 pt-32 pb-20 md:pt-40 md:pb-28 px-6 md:px-12 bg-[#111111] text-white overflow-hidden"
      >
        <div className="w-full">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#FF551A] mb-2">
                {recentOps.length > 0 ? "RECENT ANALYSES" : "ENGINE HIGHLIGHTS"}
              </p>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
                {recentOps.length > 0 ? "Latest verified dossiers." : "Engineered for signal clarity."}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate("/operations")}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/70 hover:text-white border border-white/15 rounded-full px-4 py-2 bg-transparent cursor-pointer transition-colors"
            >
              <span>Open Archive</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {recentOps.length > 0 ? (
            <motion.div
              style={{ x: recentTrackX }}
              className="flex flex-nowrap gap-6 overflow-x-auto pb-4 no-scrollbar"
            >
              {recentOps.map((op) => (
                <div
                  key={op.id}
                  onClick={() => navigate(`/operation/${op.id}`)}
                  className="group shrink-0 w-[300px] sm:w-[340px] rounded-2xl p-6 border border-white/10 bg-white/[0.04] hover:border-[#FF551A]/50 transition-all cursor-pointer flex flex-col justify-between min-h-[220px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-white/75">
                      {op.riskLevel || "COMPLETED"}
                    </span>
                    {op.riskScore !== null && op.riskScore !== undefined && (
                      <span className="text-lg font-mono font-bold text-[#FF551A]">{op.riskScore}%</span>
                    )}
                  </div>
                  <div className="my-6">
                    <h3 className="text-lg font-semibold text-white truncate">{op.label}</h3>
                    <p className="text-xs font-mono text-white/45 mt-1">
                      {new Date(op.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-white/70 group-hover:text-white">
                    <span>View report</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    className="group rounded-2xl p-7 border border-white/10 bg-white/[0.04] hover:border-white/25 transition-all cursor-pointer flex flex-col justify-between min-h-[240px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-white/50">
                        {card.tag}
                      </span>
                      <card.icon size={18} className="text-[#FF551A]" />
                    </div>
                    <div className="my-6">
                      <h3 className="text-xl font-semibold text-white mb-2">{card.title}</h3>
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
      </section>

      {/* ── SECTION 7: Compact Wordmark Footer ───────────────────── */}
      <footer className="relative z-10 pt-14 pb-10 px-6 md:px-12 bg-[#111111] border-t border-white/10">
        <div className="w-full">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-10 pb-12">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-4">PLATFORM</p>
              <ul className="space-y-2.5 text-sm text-white/80 list-none p-0 m-0">
                <li>
                  <button onClick={scrollToTerminal} className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer">
                    Truth Desk
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/operations")} className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer">
                    Operations Archive
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/library")} className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer">
                    Research Library
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/preview")} className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer">
                    Pipeline Architecture
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-4">MODALITIES</p>
              <ul className="space-y-2.5 text-sm text-white/65 list-none p-0 m-0 font-mono text-xs">
                <li>Instagram Reels & Posts</li>
                <li>MP4 / MOV / WEBM Video</li>
                <li>JPG / PNG / WEBP Image</li>
                <li>Speech & OCR Fusion</li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-4">SYSTEM</p>
              <ul className="space-y-2.5 text-sm text-white/80 list-none p-0 m-0">
                <li className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <CheckCircle2 size={13} />
                  <span>PIPELINE ONLINE</span>
                </li>
                <li>
                  <button
                    onClick={onOpenPalette}
                    className="bg-transparent border-0 p-0 text-white/70 hover:text-white cursor-pointer text-xs font-mono"
                  >
                    Command Palette (Ctrl+K)
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Giant Wordmark */}
          <div className="flex items-end justify-between select-none py-6 overflow-hidden">
            <span className="text-[clamp(5rem,22vw,16rem)] font-black leading-[0.8] tracking-[-0.05em] text-[#F4F4F0]">
              EDEN
            </span>
            <Starburst size={72} color="#FF551A" className="mb-2 md:mb-6 shrink-0" />
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/40">
            <span>© 2026 Eden Intelligence.</span>
            <span className="font-mono">MULTIMODAL MISINFORMATION ENGINE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
