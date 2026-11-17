import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

export default function ResearchLibrary() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        padding: '24px 32px',
        maxWidth: 1050,
        margin: '0 auto',
        color: '#e2edf8',
        fontFamily: "'IBM Plex Mono', monospace",
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <motion.button
        onClick={() => navigate('/')}
        whileHover={{ scale: 1.02, x: -2, backgroundColor: 'rgba(74, 184, 232, 0.1)', borderColor: 'rgba(74, 184, 232, 0.6)' }}
        whileTap={{ scale: 0.98 }}
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 6,
          color: '#e4f0fa',
          cursor: 'pointer',
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.12em',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 12,
          padding: '7px 14px',
          transition: 'all 0.2s ease',
        }}
      >
        <ArrowLeft size={13} color="#4ab8e8" strokeWidth={2.5} /> BACK TO TERMINAL
      </motion.button>

      <div style={{ marginBottom: 6 }}>
        <h1
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.08em',
            margin: 0,
            color: '#ffffff',
          }}
        >
          EDEN RESEARCH & FORENSIC LIBRARY
        </h1>
      </div>
      <div style={{ fontSize: 11.5, color: '#7fa0b8', marginBottom: 18, lineHeight: 1.5 }}>
        IEEE ICAIA 2026 Reference Manual · Multi-Modal Orchestration Engine for Automated Misinformation Analysis
      </div>

      {/* IEEE Paper Showcase Box */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(14,20,28,0.96) 0%, rgba(8,11,16,0.98) 100%)',
          border: '1px solid rgba(74,184,232,0.32)',
          borderTop: '2.5px solid #4ab8e8',
          borderRadius: 10,
          padding: '20px 24px',
          marginBottom: 20,
          boxShadow: '0 12px 36px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: '#4ab8e8',
              border: '1px solid #7ed5ff',
              borderRadius: 4,
              padding: '4px 10px',
              fontSize: 10,
              color: '#040b14',
              fontWeight: 800,
              letterSpacing: '0.14em',
            }}
          >
            IEEE ICAIA 2026 OFFICIAL PUBLICATION
          </div>
          <span style={{ fontSize: 9.5, letterSpacing: '0.14em', color: '#6e8ca3', textTransform: 'uppercase' }}>
            PEER-REVIEWED RESEARCH PAPER
          </span>
        </div>

        <h2
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.04em',
            color: '#ffffff',
            margin: '0 0 8px',
            lineHeight: 1.25,
          }}
        >
          Eden: A Multi-Modal AI Orchestration Engine for Automated Misinformation Analysis
        </h2>

        <p
          style={{
            fontSize: 11.5,
            color: '#a4bed2',
            margin: '0 0 14px',
            lineHeight: 1.6,
          }}
        >
          Automating cross-modal forensic verification to intercept "cheapfakes" and contextual discrepancies across video, audio, and visual text overlays before viral saturation.
        </p>

        {/* Feature Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {[
            'MULTIMODAL DISCREPANCY DETECTION',
            'SUB-SECOND ASYNC ORCHESTRATION',
            'LIVE PROVENANCE CORROBORATION',
          ].map((tag) => (
            <span
              key={tag}
              style={{
                fontSize: 9,
                fontWeight: 600,
                letterSpacing: '0.1em',
                color: '#7fa2bd',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 4,
                padding: '3px 8px',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* 4 Pillars Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 0 }}>
        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 16 }}>
          <div style={{ color: '#4ab8e8', marginBottom: 6, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}>
            01. INGESTION PIPELINE
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Cascading acquisition via <code>yt-dlp</code>, <code>Instaloader</code> session proxying, and local multipart file passthrough for high-throughput media ingestion.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 16 }}>
          <div style={{ color: '#4ab8e8', marginBottom: 6, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}>
            02. DUAL-MODAL EXTRACTION
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Visual Track: 1 frame/sec OpenCV extraction + Tesseract/EasyOCR. Audio Track: FFmpeg stream isolation (16kHz mono) + Whisper speech-to-text diarization.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 16 }}>
          <div style={{ color: '#4ab8e8', marginBottom: 6, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}>
            03. LIVE WEB CORROBORATION
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Automated claim decomposition into targeted search queries verified against DuckDuckGo HTML & Yahoo Search indexes for live provenance validation.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 16 }}>
          <div style={{ color: '#4ab8e8', marginBottom: 6, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}>
            04. THREAT SCORING GAUGE
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Composite weighted credibility calculation mapping extracted assertions to Verified, Plausible, Unverified, Misleading, and False threat classifications.
          </p>
        </div>
      </div>
    </div>
  );
}
