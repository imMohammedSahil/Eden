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
            INTERACTIVE PREVIEW
          </span>
        </div>
      </div>

      {/* Main Stepper Component Under Test */}
      <div style={{ width: "100%", maxWidth: 860 }}>
        <PipelineStepper
          processingPhase={current.phase}
          jobId="EDEN-IEEE-PREVIEW"
          activeStageIndex={stageIdx}
        />
      </div>

      {/* Design System Verification Panel */}
      <div
        style={{
          width: "100%",
          maxWidth: 860,
          marginTop: 24,
          padding: "16px 22px",
          background: "#000000",
          border: "1px solid rgba(74,184,232,0.25)",
          borderRadius: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#ffffff",
            }}
          >
            UPGRADED PALETTE AUDIT
          </div>
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 9,
              color: "rgba(255,255,255,0.5)",
              letterSpacing: "0.08em",
              marginTop: 2,
            }}
          >
            High-contrast obsidian black, cyber cyan glow, verified emerald & zero visual overdumping
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {[
            { name: "Obsidian", color: "#000000", border: "rgba(74,184,232,0.3)" },
            { name: "Cyber Cyan", color: "#4ab8e8", border: "#4ab8e8" },
            { name: "Emerald", color: "#3cb878", border: "#3cb878" },
            { name: "High White", color: "#ffffff", border: "#ffffff" },
          ].map((c) => (
            <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: c.color,
                  border: `1px solid ${c.border}`,
                }}
              />
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "rgba(255,255,255,0.6)" }}>
                {c.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </TubesBackground>
  );
}
