import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, ArrowLeft, Cpu, FileText, CheckCircle2, Search, Layers, Radio, ShieldCheck } from 'lucide-react';

export default function ResearchLibrary() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '40px 32px', maxWidth: 1050, margin: '0 auto', color: '#e2edf8', fontFamily: "'IBM Plex Mono', monospace" }}>
      {/* Header */}
      <motion.button
        onClick={() => navigate('/')}
        whileHover={{ scale: 1.02, x: -2 }}
        whileTap={{ scale: 0.97 }}
        style={{
          background: 'rgba(74, 184, 232, 0.06)',
          border: '1px solid rgba(74, 184, 232, 0.28)',
          borderRadius: 6,
          color: '#4ab8e8',
          cursor: 'pointer',
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.14em',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          marginBottom: 16,
          padding: '6px 12px',
          transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
      >
        <ArrowLeft size={12} strokeWidth={2.5} /> BACK TO TERMINAL
      </motion.button>

      <div style={{ marginBottom: 8 }}>
        <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 28, fontWeight: 700, letterSpacing: '0.08em', margin: 0, color: '#ffffff' }}>
          EDEN RESEARCH & FORENSIC LIBRARY
        </h1>
      </div>
      <div style={{ fontSize: 11.5, color: '#7fa0b8', marginBottom: 28, lineHeight: 1.6 }}>
        IEEE ICAIA 2026 Reference Manual · Multi-Modal Orchestration Engine for Automated Misinformation Analysis
      </div>

      {/* IEEE Paper Banner */}
      <div style={{ background: 'linear-gradient(135deg, rgba(74,184,232,0.1) 0%, rgba(10,14,20,0.95) 100%)', border: '1px solid rgba(74,184,232,0.3)', borderRadius: 10, padding: '22px 24px', marginBottom: 28 }}>
        <div style={{ display: 'inline-block', background: 'rgba(74,184,232,0.2)', border: '1px solid #4ab8e8', borderRadius: 4, padding: '2px 8px', fontSize: 9.5, color: '#4ab8e8', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 10 }}>
          IEEE ICAIA 2026 OFFICIAL PUBLICATION
        </div>
        <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 20, fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>
          Eden: A Multi-Modal AI Orchestration Engine for Automated Misinformation Analysis
        </h2>
        <p style={{ fontSize: 11, color: '#9cb5c7', margin: 0, lineHeight: 1.6 }}>
          Automating cross-modal forensic verification to intercept "cheapfakes" and contextual discrepancies across video, audio, and visual text overlays before viral saturation.
        </p>
      </div>

      {/* 4 Pillars Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ab8e8', marginBottom: 8, fontWeight: 600, fontSize: 12 }}>
            <Layers size={16} /> 01. INGESTION PIPELINE
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Cascading acquisition via <code>yt-dlp</code>, <code>Instaloader</code> session proxying, and local multipart file passthrough for high-throughput media ingestion.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ab8e8', marginBottom: 8, fontWeight: 600, fontSize: 12 }}>
            <Cpu size={16} /> 02. DUAL-MODAL EXTRACTION
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Visual Track: 1 frame/sec OpenCV extraction + Tesseract/EasyOCR. Audio Track: FFmpeg stream isolation (16kHz mono) + Whisper speech-to-text diarization.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ab8e8', marginBottom: 8, fontWeight: 600, fontSize: 12 }}>
            <Search size={16} /> 03. LIVE WEB CORROBORATION
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Automated claim decomposition into targeted search queries verified against DuckDuckGo HTML & Yahoo Search indexes for live provenance validation.
          </p>
        </div>

        <div style={{ background: 'rgba(10,13,18,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ab8e8', marginBottom: 8, fontWeight: 600, fontSize: 12 }}>
            <ShieldCheck size={16} /> 04. THREAT SCORING GAUGE
          </div>
          <p style={{ fontSize: 10.5, color: '#8da4b5', lineHeight: 1.5, margin: 0 }}>
            Composite weighted credibility calculation mapping extracted assertions to Verified, Plausible, Unverified, Misleading, and False threat classifications.
          </p>
        </div>
      </div>
    </div>
  );
}
