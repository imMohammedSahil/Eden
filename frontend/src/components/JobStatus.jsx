/**
 * JobStatus.jsx — Eden Intelligence Platform
 * Cold Intelligence / Forensic Terminal aesthetic
 * All polling logic, state, and error parsing preserved exactly.
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Lock,
  Wifi,
  WifiOff,
  Cookie,
  ShieldOff,
  EyeOff,
  Search,
  RotateCcw,
  Loader2,
  Radio,
  Zap,
} from "lucide-react";
import PipelineStepper from "./PipelineStepper";
import { getJobStatus } from "../services/api"; // Patched: adjusted import path

/* ─── Font injection (idempotent) ─────────────────────────────── */
(function injectFonts() {
  if (typeof document === "undefined") return;
  const id = "eden-jobstatus-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=IBM+Plex+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap";
  document.head.appendChild(link);
  const style = document.createElement("style");
  style.textContent = `
    @keyframes js-spin      { to { transform: rotate(360deg); } }
    @keyframes js-blink     { 0%,100% { opacity:1; } 50% { opacity:0; } }
    @keyframes js-shake     {
      0%,100% { transform: translateX(0); }
      10%,50%,90% { transform: translateX(-5px); }
      30%,70%     { transform: translateX(5px);  }
    }
    @keyframes js-redpulse  {
      0%,100% { box-shadow: 0 0 0 0 rgba(255,59,92,0); }
      50%     { box-shadow: 0 0 0 12px rgba(255,59,92,0); }
    }
    @keyframes js-scanline  {
      0%   { transform: translateY(-8px); opacity: 0; }
      10%  { opacity: 1; }
      90%  { opacity: 1; }
      100% { transform: translateY(100%); opacity: 0; }
    }
    @keyframes js-flicker   {
      0%,100% { opacity:1; }
      91% { opacity:1; } 92% { opacity:0.6; } 93% { opacity:1; }
      96% { opacity:0.8; } 97% { opacity:1; }
    }
    @keyframes js-pulse-ring {
      0%   { transform: scale(1);   opacity: 0.8; }
      100% { transform: scale(2.4); opacity: 0;   }
    }
    @keyframes js-grid-scroll {
      from { background-position: 0 0; }
      to   { background-position: 0 44px; }
    }
  `;
  document.head.appendChild(style);
})();

/* ─── Error config ────────────────────────────────────────────── */

const ERROR_TYPES = {
  COOKIES_REQUIRED: {
    icon: Cookie,
    code: "ERR-401-COOKIE",
    title: "AUTHENTICATION REQUIRED",
    subtitle: "Cookie Credentials Missing",
    body: "The target endpoint requires authenticated session cookies. Platform access restricted — provide valid session credentials to proceed.",
    hint: "Configure platform cookies in settings and re-submit the operation.",
    color: "#e8c84a",
  },
  RATE_LIMIT_OR_LOGIN: {
    icon: Lock,
    code: "ERR-429-RATELIMIT",
    title: "ACCESS GATE TRIGGERED",
    subtitle: "Rate Limit / Login Wall Detected",
    body: "The target has rate-limited or blocked the analysis agent. The platform requires a logged-in session or has detected automated access.",
    hint: "Wait before retrying, or supply authenticated credentials for this platform.",
    color: "#e8c84a",
  },
  PRIVATE_CONTENT: {
    icon: EyeOff,
    code: "ERR-403-PRIVATE",
    title: "CONTENT ACCESS DENIED",
    subtitle: "Private or Restricted Content",
    body: "The target content is gated behind a private account or restricted audience setting. The agent cannot access non-public intelligence.",
    hint: "Verify that the target content is publicly accessible, or provide session credentials.",
    color: "#ff3b5c",
  },
  CONTENT_NOT_FOUND: {
    icon: Search,
    code: "ERR-404-NOTFOUND",
    title: "TARGET NOT FOUND",
    subtitle: "Content Removed or Invalid",
    body: "The specified target URL returned no content. The post may have been deleted, the URL is invalid, or the content has been taken down.",
    hint: "Verify the target URL is correct and the content is still live.",
    color: "#ff3b5c",
  },
  UNKNOWN: {
    icon: ShieldOff,
    code: "ERR-500-UNKNOWN",
    title: "SYSTEM FAILURE",
    subtitle: "Unclassified Error",
    body: "An unclassified error occurred during intelligence processing. The pipeline encountered an unexpected failure state.",
    hint: "Review the error trace and retry. If the issue persists, contact system administration.",
    color: "#ff3b5c",
  },
};

function parseErrorType(errorMessage) {
  if (!errorMessage) return "UNKNOWN";
  if (errorMessage.includes("COOKIES_REQUIRED")) return "COOKIES_REQUIRED";
  if (errorMessage.includes("RATE_LIMIT_OR_LOGIN")) return "RATE_LIMIT_OR_LOGIN";
  if (errorMessage.includes("PRIVATE_CONTENT")) return "PRIVATE_CONTENT";
  if (errorMessage.includes("CONTENT_NOT_FOUND")) return "CONTENT_NOT_FOUND";
  return "UNKNOWN";
}

/* ─── Visual atoms ────────────────────────────────────────────── */

function ScanlineOverlay({ opacity = 0.022, color = "74,184,232" }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(${color},${opacity}) 2px,rgba(${color},${opacity}) 4px)`,
        zIndex: 0,
      }}
    />
  );
}

function RedScanningLine() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        height: 2,
        background:
          "linear-gradient(90deg,transparent 0%,rgba(255,59,92,0.6) 40%,rgba(255,59,92,0.9) 50%,rgba(255,59,92,0.6) 60%,transparent 100%)",
        animation: "js-scanline 3s ease-in-out infinite",
        zIndex: 2,
        pointerEvents: "none",
        boxShadow: "0 0 12px rgba(255,59,92,0.5)",
      }}
    />
  );
}

function GridBg({ animated = false }) {
  return (
