import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PipelineStepper from "./PipelineStepper";
import LiquidTabSwitch from "./home/LiquidTabSwitch";
import { ArrowLeft, ArrowRight, Play, Pause, RotateCcw } from "lucide-react";

const MODE_OPTIONS = [
  { id: "text", label: "Text / OCR" },
  { id: "audio", label: "Audio / Speech" },
];

const DEMO_PHASES = [
  { index: 0, label: "Source Capture", phase: "Opening shared link and saving media…" },
  { index: 1, label: "Media Breakdown", phase: "Separating spoken audio and key frames…" },
  { index: 2, label: "Speech Transcript", phase: "Listening through spoken statements…" },
  { index: 3, label: "Visual Reading", phase: "Reading on-screen captions and headlines…" },
  { index: 4, label: "Fact Synthesis", phase: "Weighing claims against primary sources…" },
];

export default function PipelinePreview() {
  const [stageIdx, setStageIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [previewView, setPreviewView] = useState("truth-desk"); // 'truth-desk' | 'stepper'
  const [demoActive, setDemoActive] = useState(false);
  const [demoUrl, setDemoUrl] = useState("https://instagram.com/reel/C8xK2p9L");
  const [demoMode, setDemoMode] = useState("text");

  useEffect(() => {
    if (!isAutoPlaying) return;
    if (previewView === "truth-desk" && !demoActive) return;
    const timer = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % DEMO_PHASES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isAutoPlaying, previewView, demoActive]);

  const current = DEMO_PHASES[stageIdx];

  const handleReset = () => {
    setIsAutoPlaying(false);
    setDemoActive(false);
    setStageIdx(0);
    setResetKey((k) => k + 1);
  };

  const handleRunDemo = (e) => {
    e.preventDefault();
    if (!demoUrl.trim()) return;
    setStageIdx(0);
    setResetKey((k) => k + 1);
    setIsAutoPlaying(true);
    setDemoActive(true);
  };

  return (
    <div
      style={{
        height: "100%",
        overflowY: "auto",
        background: "#F4F3EE",
        color: "#111111",
        padding: "36px 24px 80px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: 880, marginBottom: 24 }}>
        {/* Navigation & Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 22,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 13,
                fontWeight: 600,
                color: "#111111",
                textDecoration: "none",
                padding: "8px 16px",
                background: "#FFFFFF",
                border: "1px solid rgba(17,17,17,0.12)",
                borderRadius: 999,
                transition: "all 0.2s",
              }}
            >
              Landing
            </Link>
            <Link
              to="/app"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 13,
                fontWeight: 600,
                color: "#111111",
                textDecoration: "none",
                padding: "8px 16px",
                background: "#FFFFFF",
                border: "1px solid rgba(17,17,17,0.12)",
                borderRadius: 999,
                transition: "all 0.2s",
              }}
            >
              <ArrowLeft size={14} />
              Back to Workspace
            </Link>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div
              style={{
                display: "inline-flex",
                background: "#FFFFFF",
                border: "1px solid rgba(17,17,17,0.12)",
                borderRadius: 999,
                padding: 3,
                gap: 2,
              }}
            >
              {[
                { id: "truth-desk", label: "Truth Desk Swap" },
                { id: "stepper", label: "Stepper Only" },
              ].map((tab) => {
                const active = previewView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPreviewView(tab.id);
                      if (tab.id === "stepper") setIsAutoPlaying(true);
                    }}
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 12,
                      fontWeight: 600,
                      padding: "5px 12px",
                      borderRadius: 999,
                      border: "none",
                      cursor: "pointer",
                      background: active ? "#111111" : "transparent",
                      color: active ? "#FFFFFF" : "rgba(17,17,17,0.65)",
                      transition: "all 0.2s",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleReset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 12.5,
                fontWeight: 600,
                color: "#111111",
                background: "#FFFFFF",
                border: "1px solid rgba(17,17,17,0.14)",
                borderRadius: 999,
                padding: "8px 16px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <RotateCcw size={13} />
              Reset
            </button>

            <button
              type="button"
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 12.5,
                fontWeight: 600,
                color: "#FFFFFF",
                background: isAutoPlaying ? "#FF5A26" : "#111111",
                border: "1px solid transparent",
                borderRadius: 999,
                padding: "8px 18px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {isAutoPlaying ? <Pause size={13} /> : <Play size={13} />}
              {isAutoPlaying ? "Pause Demo" : "Auto-Cycle"}
            </button>
          </div>
        </div>

        {/* Stage Selector Bar */}
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid rgba(17,17,17,0.1)",
            borderRadius: 18,
            padding: "10px 14px",
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 4px 16px rgba(17,17,17,0.03)",
          }}
        >
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {DEMO_PHASES.map((p, idx) => {
              const active = stageIdx === idx;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStageIdx(idx);
                  }}
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 12,
                    padding: "6px 14px",
                    borderRadius: 999,
                    cursor: "pointer",
                    border: active ? "1px solid #FF5A26" : "1px solid rgba(17,17,17,0.1)",
                    background: active ? "#FF5A26" : "#FAF9F5",
                    color: active ? "#FFFFFF" : "rgba(17,17,17,0.75)",
                    fontWeight: active ? 600 : 500,
                    transition: "all 0.2s",
                  }}
                >
                  0{idx + 1} · {p.label}
                </button>
              );
            })}
          </div>

          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 10,
              color: "rgba(17,17,17,0.45)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              paddingRight: 4,
            }}
          >
            Editorial Preview
          </span>
        </div>
      </div>

      {/* Main Editorial Pipeline Card or Truth Desk Cutoff-Line Swap Preview */}
      {previewView === "truth-desk" ? (
        <div
          style={{
            width: "100%",
            maxWidth: 880,
            background: "#FFFFFF",
            borderRadius: 32,
            padding: "44px 28px 40px",
            border: "1px solid rgba(17,17,17,0.08)",
            boxShadow: "0 20px 50px rgba(17,17,17,0.06)",
          }}
        >
          <div className="text-center mb-8">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#FF551A] mb-3">
              TRUTH DESK · SAMPLE PREVIEW
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] m-0">
              {demoActive ? "Running verification pipeline." : "Drop a link or media file to verify."}
            </h2>
          </div>

          <AnimatePresence mode="wait">
            {!demoActive ? (
              <motion.div
                key="preview-truth-desk-input"
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[32px] p-5 md:p-6 border border-white/80 text-left bg-gradient-to-b from-[#FFFFFF] to-[#F3F3EE]"
                style={{
                  boxShadow:
                    "0 28px 60px -14px rgba(0, 0, 0, 0.16), 0 10px 24px -8px rgba(0, 0, 0, 0.08), inset 0 4px 10px rgba(255, 255, 255, 0.95), inset 0 -6px 14px rgba(0, 0, 0, 0.06)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-black/10">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-black/50">
                    Instagram / Media URL
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-black/40 hidden sm:inline">
                      Mode:
                    </span>
                    <LiquidTabSwitch
                      options={MODE_OPTIONS}
                      activeTab={demoMode}
                      onChange={setDemoMode}
                      size="sm"
                      accent="orange"
                    />
                  </div>
                </div>

                <form onSubmit={handleRunDemo} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://instagram.com/reel/..."
                    className="flex-1 bg-[#ECECE7] text-[#111111] placeholder:text-black/35 text-sm md:text-base px-5 py-4 rounded-[22px] border border-black/[0.06] focus:border-[#FF551A]/60 focus:bg-[#F6F6F2] focus:outline-none transition-all font-mono"
                    style={{
                      boxShadow:
                        "inset 0 3px 7px rgba(0, 0, 0, 0.08), inset 0 -2px 5px rgba(255, 255, 255, 0.9), 0 1px 0 rgba(255, 255, 255, 0.9)",
                    }}
                  />
                  <button
                    type="submit"
                    className="group flex items-center justify-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full text-sm font-semibold text-white border-0 cursor-pointer transition-all active:translate-y-[1px] shrink-0 bg-gradient-to-b from-[#FF6E3B] to-[#EE4409]"
                    style={{
                      boxShadow:
                        "0 10px 22px -4px rgba(255, 85, 26, 0.45), 0 4px 8px rgba(0, 0, 0, 0.12), inset 0 3px 5px rgba(255, 255, 255, 0.42), inset 0 -4px 7px rgba(155, 35, 0, 0.38)",
                    }}
                  >
                    <span>Run Analysis</span>
                    <span className="w-9 h-9 rounded-full bg-gradient-to-b from-[#2A2A2E] to-[#0D0D0F] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                      <ArrowRight size={15} className="text-white" />
                    </span>
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="preview-truth-desk-pipeline"
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="border-t border-black/10 pt-5 text-left"
              >
                <PipelineStepper
                  key={resetKey}
                  processingPhase={current.phase}
                  jobId="2026-PREVIEW"
                  activeStageIndex={stageIdx}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div style={{ width: "100%", maxWidth: 880 }}>
          <PipelineStepper
            key={resetKey}
            processingPhase={current.phase}
            jobId="2026-PREVIEW"
            activeStageIndex={stageIdx}
          />
        </div>
      )}
    </div>
  );
}
