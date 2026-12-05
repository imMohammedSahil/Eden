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
