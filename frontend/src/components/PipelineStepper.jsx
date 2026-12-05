/**
 * PipelineStepper.jsx — Eden Verification Platform
 * Compact Editorial Desk Card designed to fit cleanly inside Truth Desk.
 * All hook logic, state, and prop signatures preserved.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckCircle2, Loader2, Circle, Radio, Terminal } from "lucide-react";

/* ─── Font injection ──────────────────────────────────────────── */
(function injectFonts() {
  if (typeof document === "undefined") return;
  const id = "eden-pipeline-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=IBM+Plex+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap";
  document.head.appendChild(link);
  const style = document.createElement("style");
  style.textContent = `
    @keyframes eden-spin { to { transform: rotate(360deg); } }
    @keyframes eden-pulse-ring {
      0%   { transform: scale(1);   opacity: 0.7; }
      100% { transform: scale(2.2); opacity: 0;   }
    }
    @keyframes eden-scanline {
      0%   { transform: translateY(-100%); }
      100% { transform: translateY(100vh); }
    }
    @keyframes eden-blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
    @keyframes eden-flicker { 0%,100% { opacity:1; } 92% { opacity:1; } 93% { opacity:0.7; } 94% { opacity:1; } 97% { opacity:0.85; } }
    .eden-log-scroll::-webkit-scrollbar { width: 4px; }
    .eden-log-scroll::-webkit-scrollbar-track { background: transparent; }
    .eden-log-scroll::-webkit-scrollbar-thumb { background: #1e2a38; border-radius: 2px; }
  `;
  document.head.appendChild(style);
})();

/* ─── Constants ───────────────────────────────────────────────── */

const STAGES = [
  {
    key: "acquire",
    label: "ACQUIRE",
    sublabel: "Target Retrieval",
    logLines: [
      "Resolving DNS target endpoint...",
      "Establishing secure tunnel [TLS 1.3]",
      "Fetching content manifest...",
      "Validating content signatures...",
      "Asset acquisition complete.",
    ],
  },
  {
    key: "decode",
    label: "DECODE",
    sublabel: "Media Parsing",
    logLines: [
      "Initializing codec detection pipeline...",
      "Demuxing video container...",
      "Extracting keyframes [GOP analysis]",
      "Decoding audio streams...",
      "Frame buffer loaded — ready for analysis.",
    ],
  },
  {
    key: "transcribe",
    label: "TRANSCRIBE",
    sublabel: "Speech Extraction",
    logLines: [
      "Loading acoustic model v4.1...",
      "Speaker diarization: detecting voices...",
      "Running forced alignment pass...",
      "Generating word-level timestamps...",
      "Transcription corpus assembled.",
    ],
  },
  {
    key: "extract",
    label: "EXTRACT",
    sublabel: "Multimodal OCR",
    logLines: [
      "Initializing visual intelligence engine...",
      "Scanning frames for embedded text...",
      "Bounding box detection: active...",
      "OCR confidence threshold: 92.4%",
      "Text extraction finalized.",
    ],
  },
  {
    key: "analyze",
    label: "ANALYZE",
    sublabel: "Claim Corroboration",
    logLines: [
      "Cross-referencing intelligence corpus...",
      "Querying verified source database...",
      "Scoring claim credibility vectors...",
      "Building evidence graph...",
      "Analysis complete — generating report.",
    ],
  },
];

const phaseToStageIndex = (phase) => {
  if (!phase) return 0;
  const p = phase.toLowerCase();
  if (p.includes("acquir") || p.includes("fetch") || p.includes("download") || p.includes("local file received")) return 0;
  if (p.includes("decod") || p.includes("demux") || p.includes("parse") || p.includes("preparing for processing") || p.includes("extracting audio track") || p.includes("extracting frames")) return 1;
  if (p.includes("transcrib") || p.includes("speech") || p.includes("whisper") || p.includes("audio")) return 2;
  if (p.includes("ocr") || p.includes("visual") || p.includes("frame") || p.includes("extract_text")) return 3;
  if (p.includes("analyz") || p.includes("correlat") || p.includes("report") || p.includes("complet") || p.includes("generat")) return 4;
  return 0;
};

/* ─── Custom Hooks (logic preserved exactly) ─────────────────── */

function useElapsed() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return elapsed;
}

function useStageTimers(activeStageIndex) {
  const [timers, setTimers] = useState({});
  const prevIndex = useRef(activeStageIndex);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (activeStageIndex !== prevIndex.current) {
      prevIndex.current = activeStageIndex;
      setTimers((t) => ({ ...t, [activeStageIndex]: 0 }));
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimers((t) => ({
        ...t,
        [activeStageIndex]: (t[activeStageIndex] || 0) + 1,
      }));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [activeStageIndex]);

  return timers;
}

function useSignalLog(activeStageIndex, processingPhase) {
  const [lines, setLines] = useState([]);
  const firedStages = useRef(new Set());
  const phaseRef = useRef(null);

  const pushLine = useCallback((text, type = "info") => {
    const ts = new Date();
    const hh = String(ts.getHours()).padStart(2, "0");
    const mm = String(ts.getMinutes()).padStart(2, "0");
    const ss = String(ts.getSeconds()).padStart(2, "0");
    const ms = String(ts.getMilliseconds()).padStart(3, "0");
    setLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        text,
        type,
        timestamp: `${hh}:${mm}:${ss}.${ms}`,
        addr: `0x${Math.floor(Math.random() * 0xffffff)
          .toString(16)
          .toUpperCase()
          .padStart(6, "0")}`,
      },
    ]);
  }, []);

  useEffect(() => {
    if (firedStages.current.has(activeStageIndex)) return;
    firedStages.current.add(activeStageIndex);
    const stage = STAGES[activeStageIndex];
    if (!stage) return;
    stage.logLines.forEach((line, i) => {
      setTimeout(() => pushLine(line, i === stage.logLines.length - 1 ? "success" : "info"), i * 620 + 180);
    });
  }, [activeStageIndex, pushLine]);

  useEffect(() => {
    if (!processingPhase || processingPhase === phaseRef.current) return;
    phaseRef.current = processingPhase;
    pushLine(`[BACKEND] Phase transition → ${processingPhase}`, "phase");
  }, [processingPhase, pushLine]);

  return lines;
}

/* ─── Visual Atoms ────────────────────────────────────────────── */

function ScanlineOverlay({ opacity = 0.022 }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(74,184,232,${opacity}) 2px,rgba(74,184,232,${opacity}) 4px)`,
        zIndex: 0,
      }}
    />
  );
}

function GridBg() {
  return (
    <svg
      aria-hidden
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.04 }}
    >
      <defs>
        <pattern id="ps-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#4ab8e8" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="ps-fade" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="65%" stopColor="white" stopOpacity="0.3" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="ps-mask">
          <rect width="100%" height="100%" fill="url(#ps-fade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#ps-grid)" mask="url(#ps-mask)" />
    </svg>
  );
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/* ─── Stage Node ──────────────────────────────────────────────── */

function StageNode({ stage, index, status, stageTime }) {
  // status: 'done' | 'active' | 'pending'
  const isActive = status === "active";
  const isDone = status === "done";
  const isPending = status === "pending";

  const nodeBorder = isDone ? "#3cb878" : isActive ? "#4ab8e8" : "rgba(74,184,232,0.25)";
  const nodeBg = isDone ? "rgba(60,184,120,0.14)" : isActive ? "rgba(74,184,232,0.12)" : "#000000";
  const titleColor = isDone ? "#3cb878" : isActive ? "#ffffff" : "rgba(255,255,255,0.45)";
  const sublabelColor = isDone ? "rgba(60,184,120,0.75)" : isActive ? "#4ab8e8" : "rgba(255,255,255,0.3)";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        minWidth: 105,
        position: "relative",
      }}
    >
      {/* Node circle */}
      <div style={{ position: "relative", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isActive && (
          <div
            style={{
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              border: "1.5px solid rgba(74,184,232,0.6)",
              animation: "eden-pulse-ring 1.8s ease-out infinite",
            }}
          />
        )}

        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: `1.5px solid ${nodeBorder}`,
            background: nodeBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: isDone
              ? "0 0 16px rgba(60,184,120,0.3)"
              : isActive
              ? "0 0 20px rgba(74,184,232,0.4)"
              : "none",
            transition: "all 0.3s ease",
            position: "relative",
            zIndex: 1,
          }}
        >
          {isDone ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                lineHeight: 0,
              }}
            >
              <Check size={18} strokeWidth={2.8} color="#3cb878" style={{ display: "block", filter: "drop-shadow(0 0 6px rgba(60,184,120,0.8))" }} />
            </motion.div>
          ) : isActive ? (
            <div style={{ animation: "eden-spin 1.2s linear infinite" }}>
              <Loader2 size={17} color="#4ab8e8" style={{ filter: "drop-shadow(0 0 6px rgba(74,184,232,0.9))" }} />
            </div>
          ) : (
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                fontWeight: 600,
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "0.05em",
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
        </div>
      </div>

      {/* Structured Label Card */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "6px 8px 8px",
          borderRadius: 6,
          background: isActive ? "rgba(74,184,232,0.06)" : "transparent",
          border: isActive ? "1px solid rgba(74,184,232,0.25)" : "1px solid transparent",
          width: "100%",
          boxSizing: "border-box",
          transition: "all 0.25s",
        }}
      >
        <div
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 14.5,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: titleColor,
            lineHeight: 1.1,
            textShadow: isActive ? "0 0 10px rgba(74,184,232,0.5)" : "none",
          }}
        >
          {stage.label}
        </div>
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 8.5,
            letterSpacing: "0.08em",
            color: sublabelColor,
            marginTop: 3,
            lineHeight: 1.2,
          }}
        >
          {stage.sublabel}
        </div>

        {/* Unified Status Pill — fixed height to prevent layout jumps */}
        <div style={{ marginTop: 6, minHeight: 18, display: "flex", alignItems: "center" }}>
          {isDone ? (
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8.5,
                fontWeight: 600,
                color: "#3cb878",
                background: "rgba(60,184,120,0.1)",
                border: "1px solid rgba(60,184,120,0.3)",
                borderRadius: 4,
                padding: "1px 6px",
                letterSpacing: "0.08em",
              }}
            >
              {stageTime != null ? formatTime(stageTime) : "DONE"}
            </div>
          ) : isActive ? (
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8.5,
                fontWeight: 600,
                color: "#4ab8e8",
                background: "rgba(74,184,232,0.12)",
                border: "1px solid rgba(74,184,232,0.4)",
                borderRadius: 4,
                padding: "1px 6px",
                letterSpacing: "0.08em",
                boxShadow: "0 0 8px rgba(74,184,232,0.25)",
              }}
            >
              {stageTime != null ? formatTime(stageTime) : "ACTIVE"}
            </div>
          ) : (
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8,
                color: "rgba(255,255,255,0.25)",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 4,
                padding: "1px 6px",
                letterSpacing: "0.08em",
              }}
            >
              WAITING
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Connector({ done }) {
  return (
    <div
      style={{
        flex: 1,
        height: 1,
        position: "relative",
        marginTop: 22,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: done ? "#3cb878" : "rgba(74,184,232,0.2)",
          transition: "background 0.5s ease",
          boxShadow: done ? "0 0 6px rgba(60,184,120,0.4)" : "none",
        }}
      />
      {done && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, transparent, rgba(60,184,120,0.6), transparent)",
          }}
        />
      )}
    </div>
  );
}

/* ─── Log Line ────────────────────────────────────────────────── */

function LogLine({ line, isLast }) {
  const colors = {
    info: "rgba(255, 255, 255, 0.75)",
    success: "#3cb878",
    phase: "#4ab8e8",
    error: "#ff3b5c",
  };
  const prefixes = {
    info: "  ›",
    success: "  ✓",
    phase: "  ⬡",
    error: "  ✗",
  };

  return (
    <motion.div
      className="eden-log-line"
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      style={{
        display: "flex",
        gap: 10,
        alignItems: "baseline",
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
        lineHeight: 1.7,
        padding: "1px 0",
      }}
    >
      {/* Timestamp */}
      <span style={{ color: "rgba(74, 184, 232, 0.5)", fontSize: 9, flexShrink: 0, letterSpacing: "0.05em" }}>
        {line.timestamp}
      </span>
      {/* Address */}
      <span style={{ color: "rgba(255, 255, 255, 0.3)", fontSize: 9, flexShrink: 0 }}>
        {line.addr}
      </span>
      {/* Prefix glyph */}
      <span style={{ color: colors[line.type] || colors.info, flexShrink: 0 }}>
        {prefixes[line.type] || prefixes.info}
      </span>
      {/* Text */}
      <span style={{ color: colors[line.type] || colors.info }}>
        {line.text}
      </span>
      {/* Blinking cursor on last line */}
      {isLast && (
        <span
          style={{
            display: "inline-block",
            width: 7,
            height: 13,
            background: "#4ab8e8",
            verticalAlign: "text-bottom",
            animation: "eden-blink 1.1s step-start infinite",
            marginLeft: 2,
            boxShadow: "0 0 6px rgba(74,184,232,0.8)",
          }}
        />
      )}
    </motion.div>
  );
}

/* ─── Main Component ──────────────────────────────────────────── */

export default function PipelineStepper({ processingPhase, jobId, activeStageIndex: stageOverride }) {
  const activeStageIndex = typeof stageOverride === "number" ? stageOverride : phaseToStageIndex(processingPhase);
  const elapsed = useElapsed();
  const stageTimers = useStageTimers(activeStageIndex);
  const logLines = useSignalLog(activeStageIndex, processingPhase);

  const logContainerRef = useRef(null);
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logLines.length]);

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 860,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 0,
        background: "#000000",
        border: "1px solid rgba(74, 184, 232, 0.35)",
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "0 0 40px rgba(0,0,0,0.95), 0 0 20px rgba(74,184,232,0.06)",
      }}
    >
      {/* ── Top header bar ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          background: "#000000",
          borderBottom: "1px solid rgba(74, 184, 232, 0.2)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        <ScanlineOverlay opacity={0.015} />

        {/* Left: title */}
        <div style={{ display: "flex", alignItems: "center", position: "relative", zIndex: 1 }}>
          <div>
            <div
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#ffffff",
                lineHeight: 1,
              }}
            >
              INTELLIGENCE PIPELINE
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 9,
                letterSpacing: "0.14em",
                color: "rgba(74, 184, 232, 0.7)",
                marginTop: 4,
              }}
            >
              JOB · {jobId ? String(jobId).toUpperCase().slice(0, 20) : "PROCESSING"}
            </div>
          </div>
        </div>

        {/* Processing phase badge (positioned rightwards toward the timer) */}
        {processingPhase && (
          <div style={{ position: "relative", zIndex: 1, marginLeft: "auto", marginRight: 28 }}>
            <motion.div
              key={processingPhase}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 9.5,
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#4ab8e8",
                background: "rgba(74, 184, 232, 0.08)",
                border: "1px solid rgba(74, 184, 232, 0.35)",
                borderRadius: 5,
                padding: "5px 14px",
                boxShadow: "0 0 12px rgba(74, 184, 232, 0.15)",
                textTransform: "uppercase",
              }}
            >
              {processingPhase}
            </motion.div>
          </div>
        )}

        {/* Right: elapsed timer */}
        <div style={{ position: "relative", zIndex: 1, textAlign: "right" }}>
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 22,
              fontWeight: 700,
              color: "#4ab8e8",
              letterSpacing: "0.1em",
              textShadow: "0 0 14px rgba(74,184,232,0.5)",
              lineHeight: 1,
            }}
          >
            {formatTime(elapsed)}
          </div>
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 8,
              letterSpacing: "0.16em",
              color: "rgba(255, 255, 255, 0.4)",
              marginTop: 4,
            }}
          >
            ELAPSED
          </div>
        </div>
      </motion.div>

      {/* ── Stepper panel ── */}
      <div
        style={{
          background: "#000000",
          borderBottom: "1px solid rgba(74, 184, 232, 0.2)",
          padding: "32px 32px 26px",
          position: "relative",
        }}
      >
        <GridBg />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
          }}
        >
          {STAGES.map((stage, i) => {
            const status =
              i < activeStageIndex ? "done" : i === activeStageIndex ? "active" : "pending";
            return (
              <div key={stage.key} style={{ display: "flex", alignItems: "flex-start", flex: i === STAGES.length - 1 ? "none" : 1 }}>
                <StageNode
                  stage={stage}
                  index={i}
                  status={status}
                  stageTime={stageTimers[i]}
                />
                {i < STAGES.length - 1 && (
                  <Connector done={i < activeStageIndex} />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress bar under stepper */}
        <div
          style={{
            marginTop: 26,
            height: 3,
            background: "rgba(255, 255, 255, 0.08)",
            borderRadius: 2,
            overflow: "hidden",
            border: "1px solid rgba(74, 184, 232, 0.2)",
          }}
        >
          <motion.div
            animate={{ width: `${((activeStageIndex + 0.5) / STAGES.length) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={{
              height: "100%",
              background: "linear-gradient(90deg, #1e6a8a, #4ab8e8)",
              boxShadow: "0 0 10px rgba(74,184,232,0.7)",
              borderRadius: 2,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 8,
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 8.5,
              color: "rgba(255, 255, 255, 0.5)",
              letterSpacing: "0.12em",
            }}
          >
            STAGE {activeStageIndex + 1} OF {STAGES.length}
          </span>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 8.5,
              color: "#4ab8e8",
              letterSpacing: "0.12em",
              fontWeight: 600,
            }}
          >
            {Math.round(((activeStageIndex + 0.5) / STAGES.length) * 100)}% COMPLETE
          </span>
        </div>
      </div>

      {/* ── Signal log terminal ── */}
      <div
        style={{
          background: "#000000",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Terminal header bar */}
        <div
          style={{
            padding: "9px 18px",
            borderBottom: "1px solid rgba(74, 184, 232, 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#000000",
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 9.5,
              fontWeight: 700,
              color: "#4ab8e8",
              letterSpacing: "0.16em",
            }}
          >
            LIVE SIGNAL & FORENSIC LOG STREAM
          </span>
        </div>

        {/* Terminal body */}
        <div
          ref={logContainerRef}
          className="eden-log-scroll"
          style={{
            padding: "14px 20px 18px",
            maxHeight: 180,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            background: "#000000",
          }}
        >
          {logLines.map((line, idx) => (
            <LogLine
              key={line.id}
              line={line}
              isLast={idx === logLines.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}