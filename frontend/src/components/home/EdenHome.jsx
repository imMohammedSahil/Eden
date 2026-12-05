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
