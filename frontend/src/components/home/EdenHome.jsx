import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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

  const recentOps = operations.filter((o) => o.riskLevel !== "pending").slice(0, 3);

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
        scrollBehavior: "smooth",
      }}
    >
      {/* ── Floating Pill Navbar ─────────────────────────────────── */}
      <header className="fixed top-5 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav
          className="pointer-events-auto flex items-center justify-between gap-4 md:gap-8 px-5 py-2.5 rounded-full border border-white/10 shadow-2xl"
          style={{
            background: "rgba(22, 22, 24, 0.82)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          {/* Brand */}
          <button
            onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1.5 text-white font-extrabold tracking-tight text-lg cursor-pointer bg-transparent border-0 p-0"
          >
            <span>EDEN</span>
            <Starburst size={12} color="#FF551A" className="translate-y-0.5" />
          </button>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-7 text-[13px] font-medium text-white/75">
            <button
              onClick={() => scrollToId("capabilities")}
              className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer text-inherit p-0"
            >
              Capabilities
            </button>
            <button
              onClick={() => scrollToId("method")}
              className="hover:text-white transition-colors bg-transparent border-0 cursor-pointer text-inherit p-0"
            >
              Pipeline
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
              className="flex items-center gap-1 text-white/50 hover:text-white transition-colors bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-2.5 py-1 text-[11px] font-mono cursor-pointer"
            >
              <Command size={11} />
              <span>K</span>
            </button>
          </div>

          {/* Right CTA Pill */}
          <button
            onClick={scrollToTerminal}
            className="group flex items-center gap-3 pl-4 pr-1.5 py-1.5 rounded-full text-[13px] font-semibold text-white cursor-pointer border-0 transition-transform active:scale-95"
            style={{ background: "#FF551A" }}
          >
            <span>Analyze</span>
            <span className="w-7 h-7 rounded-full bg-[#111111] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
              <ArrowRight size={14} className="text-white" />
            </span>
          </button>
        </nav>
      </header>

      {/* ── SECTION 1: Cinematic Hero + Input Terminal ───────────── */}
      <section className="relative min-h-screen flex flex-col justify-between pt-32 pb-8 px-6 md:px-12 max-w-[1400px] mx-auto">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-base md:text-xl text-white/80 font-medium tracking-tight mb-6"
          >
            The multimodal intelligence engine where
          </motion.p>

          {/* Giant Editorial Headline + Layered Visual Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="relative flex flex-col items-center select-none mb-10"
          >
            <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
              <span className="text-[clamp(3.2rem,9vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-white">
                TRUTH
              </span>

              {/* Layered Stacked Card (Bitwip signature) */}
              <motion.button
                type="button"
                onClick={() => setHeroExpanded((v) => !v)}
                whileHover={{ scale: 1.06, rotate: -2 }}
                whileTap={{ scale: 0.98 }}
                title="Click to inspect engine"
                className="relative w-20 h-20 md:w-28 md:h-28 rounded-2xl cursor-pointer border-0 p-0 focus:outline-none"
                style={{
                  background: "linear-gradient(135deg, #3B82F6 0%, #0E3B43 100%)",
                  boxShadow:
                    "4px 4px 0 #C8E636, 8px 8px 0 #F5B7C6, 12px 12px 0 #FF551A, 0 20px 40px rgba(0,0,0,0.6)",
                }}
              >
                <div className="w-full h-full rounded-2xl overflow-hidden flex flex-col items-center justify-center p-2 border border-white/20">
                  <ScanLine size={28} className="text-white mb-1" />
                  <span className="font-mono text-[9px] tracking-widest uppercase text-white/90">
                    {heroExpanded ? "ACTIVE" : "EDEN V2"}
                  </span>
                </div>
              </motion.button>

              <span className="text-[clamp(3.2rem,9vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-white">
                MEETS
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 mt-2">
              <span
                className="text-[clamp(3.5rem,10vw,8.2rem)] font-black leading-[0.92] tracking-[-0.03em] text-white"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                CLARITY
              </span>
              <Starburst size={34} color="#FF551A" className="mt-4 md:mt-8" />
            </div>
          </motion.div>

          {/* ── Primary Input Console ─────────────────────────────── */}
          <motion.div
            ref={inputSectionRef}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="w-full max-w-3xl mx-auto"
          >
            <div
              className="rounded-3xl p-4 md:p-6 border border-white/12 shadow-2xl text-left transition-all"
              style={{
                background: "rgba(22, 22, 25, 0.9)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.65)",
              }}
            >
              {/* Top Bar: Source Tabs + Mode Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10">
                {/* Input Type Switcher */}
                <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-full border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setInputTab("url");
                      setErrorMsg(null);
                    }}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border-0 ${
                      inputTab === "url" ? "bg-white text-[#111111]" : "bg-transparent text-white/60 hover:text-white"
                    }`}
                  >
                    <Link2 size={13} />
                    <span>Link Analysis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputTab("upload");
                      setErrorMsg(null);
                    }}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border-0 ${
                      inputTab === "upload" ? "bg-white text-[#111111]" : "bg-transparent text-white/60 hover:text-white"
                    }`}
                  >
                    <Upload size={13} />
                    <span>Media Upload</span>
                  </button>
                </div>

                {/* Modality Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-white/40 hidden sm:inline">
                    Mode:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedMode("text")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      selectedMode === "text"
                        ? "border-[#FF551A] bg-[#FF551A]/15 text-white"
                        : "border-white/10 bg-transparent text-white/60 hover:text-white"
                    }`}
                  >
                    <ScanLine size={12} className={selectedMode === "text" ? "text-[#FF551A]" : ""} />
                    <span>Visual OCR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMode("audio")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                      selectedMode === "audio"
                        ? "border-[#FF551A] bg-[#FF551A]/15 text-white"
                        : "border-white/10 bg-transparent text-white/60 hover:text-white"
                    }`}
                  >
                    <FileAudio size={12} className={selectedMode === "audio" ? "text-[#FF551A]" : ""} />
                    <span>Audio & Speech</span>
                  </button>
                </div>
              </div>

              {/* Input Area */}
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
                      className="w-full bg-black/50 text-white placeholder:text-white/35 text-sm md:text-base px-5 py-4 rounded-2xl border border-white/10 focus:border-[#FF551A] focus:outline-none transition-colors font-mono"
                    />
                    {url && !activeJobId && (
                      <button
                        type="button"
                        onClick={() => setUrl("")}
                        aria-label="Clear URL"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white bg-transparent border-0 cursor-pointer p-1"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!url.trim() || isSubmitting || !!activeJobId}
                    className="group flex items-center justify-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full text-sm font-semibold text-white border-0 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                    style={{ background: "#FF551A" }}
                  >
                    <span>{isSubmitting ? "Dispatching..." : "Run Analysis"}</span>
                    <span className="w-9 h-9 rounded-full bg-[#111111] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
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
                  className={`relative rounded-2xl border border-dashed p-7 text-center transition-all cursor-pointer ${
                    isDragging
                      ? "border-[#FF551A] bg-[#FF551A]/10"
                      : "border-white/15 bg-black/40 hover:border-white/30"
                  }`}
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
                    <div className="space-y-3 max-w-md mx-auto">
                      <div className="flex items-center justify-between text-xs font-mono text-white/80">
                        <span className="truncate max-w-[220px]">{selectedFile?.name}</span>
                        <span className="text-[#FF551A]">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{ width: `${uploadProgress}%`, background: "#FF551A" }}
                        />
                      </div>
                      <p className="text-[11px] font-mono text-white/45">
                        Uploading {selectedFile ? formatBytes(selectedFile.size) : ""} to forensic pipeline...
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-1">
                        <Film size={18} className="text-[#FF551A]" />
                      </div>
                      <p className="text-sm font-medium text-white">
                        Drop video or image here, or <span className="text-[#FF551A] underline underline-offset-4">browse files</span>
                      </p>
                      <p className="text-xs font-mono text-white/40">
                        MP4, MOV, AVI, MKV, WEBM, JPG, PNG, WEBP · Max 500 MB
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Error Banner */}
              <AnimatePresence>
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-mono"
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
                  className="mt-6 rounded-3xl overflow-hidden border border-white/10 bg-[#0A0A0C] p-4 md:p-6 text-left shadow-2xl"
                >
                  <JobStatus jobId={activeJobId} onComplete={handleJobComplete} onReset={handleReset} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Hero Bottom Telemetry Strip (Bitwip city-time bar equivalent) */}
        <div className="mt-12 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono tracking-wider uppercase text-white/70">
          <div className="flex items-center gap-2">
            <span>VISION OCR</span>
            <span className="text-[#FF551A] font-semibold">ACTIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <span>SPEECH DIARIZATION</span>
            <span className="text-[#FF551A] font-semibold">READY</span>
          </div>
          <div className="flex items-center gap-2">
            <span>CLAIM XREF</span>
            <span className="text-[#FF551A] font-semibold">12.4K SRC</span>
          </div>
          <div className="flex items-center gap-2">
            <span>FRAME SAMPLING</span>
            <span className="text-[#FF551A] font-semibold">29.97 FPS</span>
          </div>
          <div className="flex items-center gap-2">
            <span>PIPELINE LATENCY</span>
            <span className="text-[#FF551A] font-semibold">&lt;210MS</span>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: Deep Teal Atmospheric Statement Band ──────── */}
      <section className="py-28 md:py-40 px-6 md:px-12" style={{ background: "#0E3B43" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto text-center"
        >
          <p className="text-2xl sm:text-4xl md:text-[2.85rem] leading-[1.22] tracking-tight text-white font-medium">
            Eden dissects{" "}
            <span style={{ fontFamily: "'Fraunces', serif" }} className="font-extrabold">
              multimodal
            </span>{" "}
            media across{" "}
            <span style={{ fontFamily: "'Fraunces', serif" }} className="font-extrabold">
              video, audio, and text
            </span>{" "}
            — separating{" "}
            <span style={{ fontFamily: "'Fraunces', serif" }} className="font-extrabold text-[#C8E636]">
              verified fact
            </span>{" "}
            from{" "}
            <span style={{ fontFamily: "'Fraunces', serif" }} className="font-extrabold text-white/75">
              fabricated signal.
            </span>
          </p>
        </motion.div>
      </section>

      {/* ── SECTION 3: Warm Cream Editorial & Metrics Band ───────── */}
      <section className="py-24 md:py-36 px-6 md:px-12" style={{ background: "#F5F2EB", color: "#111111" }}>
        <div className="max-w-[1320px] mx-auto">
          {/* Giant Headline */}
          <div className="flex items-end gap-3 mb-14 md:mb-20">
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tight leading-[1.02]">
              Built for{" "}
              <span style={{ fontFamily: "'Fraunces', serif" }} className="font-black">
                forensic
              </span>
              <br />
              precision.
            </h2>
            <Starburst size={22} color="#FF551A" className="mb-2" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <p className="text-lg md:text-xl leading-relaxed text-[#111111]/85 font-medium">
                Every short-form video and social post blends visual overlays, spoken claims, and implicit context.
              </p>
              <p className="text-base leading-relaxed text-[#111111]/65">
                Eden automates the entire verification workflow: ingesting media, extracting multi-track claims, and
                cross-referencing assertions against live primary sources with zero manual guesswork.
              </p>
              <button
                onClick={() => navigate("/preview")}
                className="inline-flex items-center gap-3 text-sm font-semibold text-[#111111] border-0 border-b border-[#111111]/40 pb-1.5 hover:border-[#FF551A] hover:text-[#FF551A] transition-colors bg-transparent cursor-pointer px-0"
              >
                <span>Inspect the architecture</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right 2x2 Metrics Grid */}
            <div className="lg:col-span-7 grid grid-cols-2 border-t border-l border-[#111111]/12">
              {[
                { prefix: "+", value: "3", label: "ANALYSIS MODALITIES" },
                { prefix: "+", value: "12K", label: "CORROBORATION SOURCES" },
                { prefix: "<", value: "2s", label: "CLAIM EXTRACTION" },
                { prefix: "", value: "100%", label: "EVIDENCE TRACEABILITY" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-7 md:p-10 border-r border-b border-[#111111]/12 flex flex-col justify-between"
                >
                  <div className="flex items-baseline gap-1 text-5xl sm:text-6xl md:text-7xl font-light tracking-tighter">
                    {stat.prefix && <span className="text-[#FF551A] font-normal">{stat.prefix}</span>}
                    <span>{stat.value}</span>
                  </div>
                  <span className="mt-4 text-[11px] font-mono tracking-widest uppercase text-[#111111]/60 font-semibold">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: Interactive Capabilities Accordion ────────── */}
      <section id="capabilities" className="py-24 md:py-36 px-6 md:px-12 bg-[#111111]">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex items-center gap-3 mb-14">
            <h2 className="text-4xl sm:text-6xl font-medium tracking-tight text-white">
              Core{" "}
              <span style={{ fontFamily: "'Fraunces', serif" }} className="font-black">
                capabilities
              </span>
            </h2>
            <Starburst size={20} color="#FF551A" className="mt-3" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Accordion */}
            <div className="lg:col-span-6 divide-y divide-white/10 border-t border-b border-white/10">
              {CAPABILITIES.map((cap) => {
                const isOpen = cap.id === activeCapId;
                return (
                  <div key={cap.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setActiveCapId(cap.id)}
                      className="w-full flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer p-0 group"
                    >
                      <div className="flex items-center gap-4">
                        <CapabilityShape shape={cap.shape} color={cap.badgeColor} size={18} />
                        <span
                          className={`text-xl md:text-2xl font-medium transition-colors ${
                            isOpen ? "text-white" : "text-white/45 group-hover:text-white/80"
                          }`}
                        >
                          {cap.title}
                        </span>
                      </div>
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                          isOpen
                            ? "bg-[#FF551A] text-white"
                            : "border border-white/20 text-white/60 group-hover:border-white/50"
                        }`}
                      >
                        {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden pl-9 pr-4"
                        >
                          <p className="mt-4 text-sm md:text-base text-white/75 leading-relaxed">
                            {cap.items.map((item, idx) => (
                              <span key={item}>
                                {item}
                                {idx < cap.items.length - 1 && (
                                  <span className="text-[#FF551A] mx-2">/</span>
                                )}
                              </span>
                            ))}
                          </p>
                          <button
                            type="button"
                            onClick={scrollToTerminal}
                            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white border-0 border-b border-white/40 pb-1 hover:border-[#FF551A] hover:text-[#FF551A] transition-colors bg-transparent cursor-pointer px-0"
                          >
                            <span>{cap.cta}</span>
                            <ArrowRight size={13} />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right Dynamic Preview Card */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCap.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="relative rounded-3xl p-8 md:p-10 min-h-[360px] flex flex-col justify-between border border-white/12 overflow-hidden"
                  style={{
                    background:
                      "radial-gradient(circle at top right, rgba(255,85,26,0.14), transparent 55%), #18181B",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono tracking-widest uppercase px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/75">
                      {activeCap.previewTag}
                    </span>
                    <CapabilityShape shape={activeCap.shape} color={activeCap.badgeColor} size={28} />
                  </div>

                  <div className="my-10">
                    <p className="text-xs font-mono tracking-widest uppercase mb-2" style={{ color: activeCap.previewAccent }}>
                      {activeCap.previewMetric}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
                      {activeCap.previewTitle}
                    </h3>
                    <p className="text-sm md:text-base text-white/65 leading-relaxed max-w-md">
                      {activeCap.previewDesc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-xs font-mono uppercase tracking-wider text-white/50">
                      READY FOR INPUT
                    </span>
                    <button
                      type="button"
                      onClick={scrollToTerminal}
                      aria-label="Run analysis"
                      className="w-11 h-11 rounded-full bg-[#F5F2EB] text-[#111111] flex items-center justify-center border-0 cursor-pointer hover:scale-105 transition-transform"
                    >
                      <ArrowUpRight size={18} />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: One Pipeline, Four Stages ─────────────────── */}
      <section id="method" className="py-24 md:py-32 px-6 md:px-12 bg-[#111111] border-t border-white/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="flex items-center gap-3 mb-14">
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
              One pipeline,{" "}
              <span style={{ fontFamily: "'Fraunces', serif" }} className="font-black">
                four stages
              </span>
            </h2>
            <Starburst size={18} color="#FF551A" className="mt-2" />
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              return (
                <div
                  key={stage.name}
                  onMouseEnter={() => setActiveStageIdx(idx)}
                  onClick={() => setActiveStageIdx(idx)}
                  className="py-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center cursor-pointer transition-colors"
                >
                  <div className="md:col-span-5 flex items-center gap-3">
                    <span
                      className={`text-3xl sm:text-5xl font-semibold tracking-tight transition-colors ${
                        isActive ? "text-white" : "text-white/25"
                      }`}
                    >
                      {stage.name}
                    </span>
                    {isActive && <Starburst size={16} color="#FF551A" />}
                  </div>
                  <div className="md:col-span-7">
                    <h3 className={`text-lg md:text-xl font-semibold mb-1.5 ${isActive ? "text-white" : "text-white/55"}`}>
                      {stage.headline}
                    </h3>
                    <p className={`text-sm leading-relaxed max-w-xl ${isActive ? "text-white/65" : "text-white/35"}`}>
                      {stage.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 6: Recent Operations / Showcase ──────────────── */}
      <section className="py-20 md:py-28 px-6 md:px-12 bg-[#111111]">
        <div className="max-w-[1320px] mx-auto">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentOps.length > 0
              ? recentOps.map((op) => (
                  <div
                    key={op.id}
                    onClick={() => navigate(`/operation/${op.id}`)}
                    className="group rounded-2xl p-6 border border-white/10 bg-[#18181B] hover:border-[#FF551A]/50 transition-all cursor-pointer flex flex-col justify-between min-h-[220px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 text-white/70">
                        {op.riskLevel || "COMPLETED"}
                      </span>
                      {op.riskScore !== null && op.riskScore !== undefined && (
                        <span className="text-lg font-mono font-bold text-[#FF551A]">{op.riskScore}%</span>
                      )}
                    </div>
                    <div className="my-6">
                      <h3 className="text-lg font-semibold text-white truncate">{op.label}</h3>
                      <p className="text-xs font-mono text-white/40 mt-1">
                        {new Date(op.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-white/75 group-hover:text-white">
                      <span>View report</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))
              : [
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
                    className="group rounded-2xl p-7 border border-white/10 bg-[#18181B] hover:border-white/25 transition-all cursor-pointer flex flex-col justify-between min-h-[240px]"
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
                      <span>Test in terminal</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 7: Giant Wordmark Footer ─────────────────────── */}
      <footer className="pt-20 pb-10 px-6 md:px-12 bg-[#111111] border-t border-white/10">
        <div className="max-w-[1320px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-16">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-4">CAPABILITIES</p>
              <ul className="space-y-2.5 text-sm text-white/80 list-none p-0 m-0">
                {CAPABILITIES.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <CapabilityShape shape={c.shape} color={c.badgeColor} size={12} />
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCapId(c.id);
                        scrollToId("capabilities");
                      }}
                      className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer text-left"
                    >
                      {c.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mb-4">PLATFORM</p>
              <ul className="space-y-2.5 text-sm text-white/80 list-none p-0 m-0">
                <li>
                  <button onClick={scrollToTerminal} className="bg-transparent border-0 p-0 text-inherit hover:text-white cursor-pointer">
                    Analysis Terminal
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
