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
