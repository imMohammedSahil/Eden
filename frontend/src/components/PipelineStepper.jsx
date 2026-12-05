/**
 * PipelineStepper.jsx — Eden Verification Platform
 * Compact Editorial Desk Card designed to fit cleanly inside Truth Desk.
 * All hook logic, state, and prop signatures preserved.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

/* ─── Font & Scrollbar injection ──────────────────────────────── */
(function injectFonts() {
  if (typeof document === "undefined") return;
  const id = "eden-pipeline-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Spicy+Rice&display=swap";
  document.head.appendChild(link);
  const style = document.createElement("style");
  style.textContent = `
    @keyframes eden-pulse-dot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .eden-log-scroll {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .eden-log-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
  `;
  document.head.appendChild(style);
})();

/* ─── Constants ───────────────────────────────────────────────── */

const STAGES = [
  {
    key: "acquire",
    short: "Capture",
    label: "Source Capture",
    sublabel: "Opening the shared post & saving media",
    logLines: [
      "Opening the shared link and reading post details",
      "Saving a clean copy of the media for review",
      "Checking playback format and resolution",
      "Source material is ready on the desk",
    ],
  },
  {
    key: "decode",
    short: "Breakdown",
    label: "Media Breakdown",
    sublabel: "Separating audio and key visual frames",
    logLines: [
      "Separating the spoken audio from the visuals",
      "Selecting representative frames across the clip",
      "Preparing clear audio for transcription",
      "Audio and frames are ready to read",
    ],
  },
  {
    key: "transcribe",
    short: "Transcript",
    label: "Speech Transcript",
    sublabel: "Listening through spoken statements",
    logLines: [
      "Listening through the spoken dialogue",
      "Noting speaker turns and phrasing",
      "Marking timestamps for key statements",
      "Full transcript compiled",
    ],
  },
  {
    key: "extract",
    short: "Visuals",
    label: "Visual Reading",
    sublabel: "Reading on-screen captions & headlines",
    logLines: [
      "Reading headlines and captions shown on screen",
      "Noting lower-third banners and text overlays",
      "Checking visual context across the frames",
      "On-screen text collected",
    ],
  },
  {
    key: "analyze",
    short: "Synthesis",
    label: "Fact Synthesis",
    sublabel: "Weighing claims against primary sources",
    logLines: [
      "Pulling out the core factual claims",
      "Checking each claim against reliable sources",
      "Weighing supporting and conflicting context",
      "Editorial briefing is ready",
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

/* ─── Custom Hooks (logic preserved) ──────────────────────────── */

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
    setLines((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        text,
        type,
        timestamp: `${hh}:${mm}:${ss}`,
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
    pushLine(processingPhase, "phase");
  }, [processingPhase, pushLine]);

  return lines;
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/* ─── Editorial Note Line ─────────────────────────────────────── */

function NoteLine({ line, isLatest }) {
  const isSuccess = line.type === "success";
  const isPhase = line.type === "phase";
  const isError = line.type === "error";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: 12,
        lineHeight: 1.4,
        padding: isLatest ? "7px 10px" : "4px 10px",
        borderRadius: 10,
        background: isLatest ? "#FFFFFF" : "transparent",
        border: isLatest ? "1px solid rgba(17, 17, 17, 0.08)" : "1px solid transparent",
        boxShadow: isLatest ? "0 2px 8px rgba(17, 17, 17, 0.04)" : "none",
        opacity: isLatest ? 1 : 0.68,
        transition: "opacity 0.2s ease, background 0.2s ease",
      }}
    >
      {/* Status glyph */}
      <div
        style={{
          width: 14,
          height: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          marginTop: 1,
        }}
      >
        {isSuccess ? (
          <Check size={12} strokeWidth={2.6} color="#1F7A4C" />
        ) : (
          <span
            style={{
              width: isLatest ? 7 : 5,
              height: isLatest ? 7 : 5,
              borderRadius: "50%",
              background: isError
                ? "#DC2626"
                : isPhase || isLatest
                ? "#FF5A26"
                : "rgba(17, 17, 17, 0.28)",
              boxShadow: isLatest ? "0 0 0 3px rgba(255, 90, 38, 0.16)" : "none",
            }}
          />
        )}
      </div>

      {/* Note copy */}
      <span
        style={{
          flex: 1,
          color: isError
            ? "#DC2626"
            : isSuccess
            ? "#1F7A4C"
            : isLatest || isPhase
            ? "#111111"
            : "rgba(17, 17, 17, 0.78)",
          fontWeight: isLatest || isPhase ? 600 : 400,
        }}
      >
        {line.text}
      </span>

      {/* Timestamp */}
      <span
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          color: "rgba(17, 17, 17, 0.38)",
          fontSize: 10,
          flexShrink: 0,
          fontVariantNumeric: "tabular-nums",
          marginTop: 2,
        }}
      >
        {line.timestamp}
      </span>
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
  const isPinnedToBottomRef = useRef(true);
  const [isScrolledUp, setIsScrolledUp] = useState(false);

  const handleLogScroll = () => {
    const el = logContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const pinned = distanceFromBottom < 24;
    isPinnedToBottomRef.current = pinned;
    setIsScrolledUp(!pinned && el.scrollHeight > el.clientHeight + 8);
  };

  const scrollToLatest = () => {
    const el = logContainerRef.current;
    if (!el) return;
    isPinnedToBottomRef.current = true;
    setIsScrolledUp(false);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  useEffect(() => {
    if (logContainerRef.current && isPinnedToBottomRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logLines.length]);

  const activeStage = STAGES[activeStageIndex] || STAGES[0];
  const progressPct = Math.round(((activeStageIndex + 1) / STAGES.length) * 100);

  return (
    <div
      style={{
        width: "100%",
        margin: "0 auto",
        background: "linear-gradient(180deg, #FFFFFF 0%, #F7F6F1 100%)",
        color: "#111111",
        border: "1px solid rgba(17, 17, 17, 0.1)",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: "0 18px 42px -12px rgba(17, 17, 17, 0.1)",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* ── Compact Header + 5-Segment Editorial Rail ── */}
      <div
        style={{
          padding: "16px 22px 15px",
          borderBottom: "1px solid rgba(17, 17, 17, 0.08)",
        }}
      >
        {/* Top Meta Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 14,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#FF5A26",
                animation: "eden-pulse-dot 1.4s ease-in-out infinite",
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 13.5,
                fontWeight: 700,
                letterSpacing: "-0.01em",
                color: "#111111",
              }}
            >
              Verification Desk
            </span>
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 10,
                color: "rgba(17, 17, 17, 0.45)",
              }}
            >
              · #{jobId ? String(jobId).toUpperCase().slice(0, 12) : "LIVE"}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {processingPhase && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 500,
                  color: "rgba(17, 17, 17, 0.72)",
                  background: "rgba(17, 17, 17, 0.05)",
                  borderRadius: 999,
                  padding: "4px 11px",
                  maxWidth: 320,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {processingPhase}
              </span>
            )}
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 13,
                fontWeight: 600,
                color: "#111111",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatTime(elapsed)}
            </span>
          </div>
        </div>

        {/* 5-Segment Horizontal Progress Rail */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
            gap: 8,
          }}
        >
          {STAGES.map((stage, i) => {
            const isDone = i < activeStageIndex;
            const isActive = i === activeStageIndex;

            return (
              <div key={stage.key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div
                  style={{
                    height: 4,
                    borderRadius: 999,
                    background: "rgba(17, 17, 17, 0.08)",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      width: isDone ? "100%" : isActive ? "65%" : "0%",
                      backgroundColor: isDone ? "#1F7A4C" : "#FF5A26",
                    }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    style={{ height: "100%", borderRadius: 999 }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 11,
                    fontWeight: isActive ? 700 : 500,
                    color: isDone
                      ? "#1F7A4C"
                      : isActive
                      ? "#111111"
                      : "rgba(17, 17, 17, 0.4)",
                  }}
                >
                  {isDone && <Check size={11} strokeWidth={2.7} />}
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {stage.short}
                  </span>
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