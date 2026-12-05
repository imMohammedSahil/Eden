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
            );
          })}
        </div>
      </div>

      {/* ── Compact Split Body: Active Focus + Live Notes ── */}
      <div
        className="grid grid-cols-1 md:grid-cols-12"
        style={{
          background: "#FFFFFF",
        }}
      >
        {/* Left: Active Stage Editorial Focus */}
        <div
          className="md:col-span-5"
          style={{
            padding: "16px 22px",
            borderBottom: "1px solid rgba(17, 17, 17, 0.06)",
            borderRight: "1px solid rgba(17, 17, 17, 0.06)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#FF5A26",
                marginBottom: 4,
              }}
            >
              Stage 0{activeStageIndex + 1} / 0{STAGES.length} · {progressPct}%
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.key}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    color: "#111111",
                    lineHeight: 1.2,
                  }}
                >
                  {activeStage.label}
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: "rgba(17, 17, 17, 0.6)",
                    marginTop: 4,
                    lineHeight: 1.4,
                  }}
                >
                  {activeStage.sublabel}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 10,
              color: "rgba(17, 17, 17, 0.45)",
            }}
          >
            Stage time · {formatTime(stageTimers[activeStageIndex] || 0)}
          </div>
        </div>

        {/* Right: Compact Verification Notes Feed */}
        <div
          className="md:col-span-7"
          style={{
            padding: "14px 18px",
            background: "#FAF9F5",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 4px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: "#111111",
                }}
              >
                Live Notes
              </span>
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 9,
                  fontWeight: 600,
                  color: "#FF5A26",
                  background: "rgba(255, 90, 38, 0.1)",
                  borderRadius: 999,
                  padding: "1px 7px",
                  letterSpacing: "0.06em",
                }}
              >
                LIVE
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {isScrolledUp && (
                <button
                  type="button"
                  onClick={scrollToLatest}
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 9.5,
                    fontWeight: 600,
                    color: "#FF5A26",
                    background: "rgba(255, 90, 38, 0.1)",
                    border: "1px solid rgba(255, 90, 38, 0.25)",
                    borderRadius: 999,
                    padding: "2px 8px",
                    cursor: "pointer",
                  }}
                >
                  ↓ Latest
                </button>
              )}
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 10,
                  color: "rgba(17, 17, 17, 0.42)",
                }}
              >
                {logLines.length} {logLines.length === 1 ? "note" : "notes"}
              </span>
            </div>
          </div>

          <div
            ref={logContainerRef}
            onScroll={handleLogScroll}
            onWheel={(e) => {
              const el = logContainerRef.current;
              if (el && el.scrollHeight > el.clientHeight) {
                e.stopPropagation();
              }
            }}
            className="eden-log-scroll"
            style={{
              maxHeight: 112,
              overflowY: "auto",
              overscrollBehavior: "contain",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {logLines.map((line, idx) => (
              <NoteLine key={line.id} line={line} isLatest={idx === logLines.length - 1} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
