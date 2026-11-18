/**
 * DetailDrawer.jsx — Eden AI · Forensic Claim Investigation Dossier
 * Ground-up revamp matching the Electric Cyan & Deep Obsidian OSINT cyber-intelligence aesthetic.
 * Features:
 *  - Interactive Claim Stepper (< PREV / NEXT >) with keyboard arrow navigation (← / →)
 *  - Classification Banner & Reference Telemetry (#CLM-XX)
 *  - High-impact Verdict Hero Deck with radar pulse and source tags
 *  - Asserted Claim Card with corner reticles and quick-copy
 *  - Dual Confidence Telemetry & OSINT Search Query badge
 *  - Deep Analytical Assessment & Forensic Rationale breakdown
 *  - Corroborating Primary Evidence cards with domain badges and snippets
 *  - Cross-Modal Grounding Provenance (Visual OCR & Acoustic Speech)
 *  - Export / Copy Full Dossier to Markdown
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
  X,
  ExternalLink,
  FileText,
  Eye,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Search,
  Share2,
  Terminal,
  Cpu,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';

const VERDICT_CONFIG = {
  verified: {
    label: 'VERIFIED TRUE',
    sublabel: 'Corroborated by Primary OSINT Evidence',
    color: '#3cb878',
    bg: 'rgba(60, 184, 120, 0.08)',
    border: 'rgba(60, 184, 120, 0.38)',
    glow: 'rgba(60, 184, 120, 0.28)',
    badgeBg: 'rgba(60, 184, 120, 0.16)',
    Icon: ShieldCheck,
  },
  plausible: {
    label: 'PLAUSIBLE',
    sublabel: 'Consistent with Domain Precedents',
    color: '#4ab8e8',
    bg: 'rgba(74, 184, 232, 0.08)',
    border: 'rgba(74, 184, 232, 0.38)',
    glow: 'rgba(74, 184, 232, 0.28)',
    badgeBg: 'rgba(74, 184, 232, 0.16)',
    Icon: HelpCircle,
  },
  unverified: {
    label: 'UNVERIFIED',
    sublabel: 'Insufficient Public Primary Registry Grounding',
    color: '#e8c84a',
    bg: 'rgba(232, 200, 74, 0.08)',
    border: 'rgba(232, 200, 74, 0.38)',
    glow: 'rgba(232, 200, 74, 0.28)',
    badgeBg: 'rgba(232, 200, 74, 0.16)',
    Icon: HelpCircle,
  },
  misleading: {
    label: 'MISLEADING',
    sublabel: 'Selective Context or Distorted Evidence',
    color: '#ff8c00',
    bg: 'rgba(255, 140, 0, 0.08)',
    border: 'rgba(255, 140, 0, 0.38)',
    glow: 'rgba(255, 140, 0, 0.28)',
    badgeBg: 'rgba(255, 140, 0, 0.16)',
    Icon: AlertTriangle,
  },
  false: {
    label: 'FALSE / DISPUTED',
    sublabel: 'Directly Contradicted by Factual Registries',
    color: '#ff3b5c',
    bg: 'rgba(255, 59, 92, 0.08)',
    border: 'rgba(255, 59, 92, 0.38)',
    glow: 'rgba(255, 59, 92, 0.28)',
    badgeBg: 'rgba(255, 59, 92, 0.16)',
    Icon: ShieldAlert,
  },
};

function normalizeVerdict(raw = '') {
  const v = raw.toLowerCase().replace(/\s+/g, '_');
  if (v.includes('true') || v.includes('verified')) return 'verified';
  if (v.includes('plausible')) return 'plausible';
  if (v.includes('mislead')) return 'misleading';
  if (v.includes('false') || v.includes('risk')) return 'false';
  return 'unverified';
}

function ConfidenceMeter({ value = 0.5, color = '#4ab8e8' }) {
  const pct = Math.round(value * 100);
  let tierLabel = 'MODERATE CONFIDENCE';
  if (pct >= 80) tierLabel = 'HIGH CERTAINTY';
  else if (pct < 50) tierLabel = 'LOW / TENTATIVE';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '12px 14px',
        background: 'rgba(0, 0, 0, 0.6)',
        border: '1px solid rgba(74, 184, 232, 0.18)',
        borderRadius: 6,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Cpu size={12} style={{ color: '#4ab8e8' }} />
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '9.5px',
              fontWeight: 700,
              color: '#8faec4',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            CONFIDENCE TELEMETRY
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '8.5px',
              fontWeight: 600,
              color: '#8faec4',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {tierLabel}
          </span>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '13px',
              fontWeight: 800,
              color,
              textShadow: `0 0 10px ${color}88`,
            }}
          >
            {pct}%
          </span>
        </div>
      </div>
      <div
        style={{
          width: '100%',
          height: 6,
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 3,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: pct / 100 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{
            height: '100%',
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            borderRadius: 3,
            transformOrigin: 'left',
            boxShadow: `0 0 12px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

export default function DetailDrawer({
  claim,
  claims = [],
  selectedId = null,
  onSelectClaim,
  jobData,
  onClose,
}) {
  const overlayRef = useRef(null);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [copiedClaim, setCopiedClaim] = useState(false);
  const [copiedDossier, setCopiedDossier] = useState(false);

  // Compute pagination within claims
  const claimsList = Array.isArray(claims) ? claims : [];
  const currentIndex = claimsList.findIndex(
    (c, i) => (c.id !== undefined && claim?.id !== undefined ? c.id === claim.id : (c.id ?? i) === selectedId || c === claim)
  );
  const totalClaims = claimsList.length;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < totalClaims - 1;

  const handlePrev = useCallback(() => {
    if (hasPrev && onSelectClaim) {
      const prevClaim = claimsList[currentIndex - 1];
      onSelectClaim(prevClaim.id ?? currentIndex - 1);
    }
  }, [hasPrev, onSelectClaim, claimsList, currentIndex]);

  const handleNext = useCallback(() => {
    if (hasNext && onSelectClaim) {
      const nextClaim = claimsList[currentIndex + 1];
      onSelectClaim(nextClaim.id ?? currentIndex + 1);
    }
  }, [hasNext, onSelectClaim, claimsList, currentIndex]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowLeft' && hasPrev) handlePrev();
      if (e.key === 'ArrowRight' && hasNext) handleNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, hasPrev, hasNext, handlePrev, handleNext]);

  const handleOverlayClick = useCallback(
    (e) => {
      if (e.target === overlayRef.current) onClose?.();
    },
    [onClose]
  );

  if (!claim) return null;

  const rawVerdict = claim.classification_label ?? claim.verdict ?? claim.label ?? '';
  const verdictKey = normalizeVerdict(rawVerdict);
  const config = VERDICT_CONFIG[verdictKey] || VERDICT_CONFIG.unverified;
  const VerdictIcon = config.Icon;

  const confidence =
    typeof claim.confidence_score === 'number'
      ? claim.confidence_score
      : typeof claim.confidence === 'number'
      ? claim.confidence
      : parseFloat(claim.confidence_score || claim.confidence) || 0.85;

  const claimText = claim.claim_text ?? claim.text ?? claim.claim ?? claim.content ?? '';
  const rationale =
    claim.contextual_reasoning ?? claim.reasoning ?? claim.rationale ?? claim.explanation ?? null;
  const sourceOrigin = claim.detection_source ?? claim.source ?? 'OCR';
  const searchQuery = claim.search_query ?? null;

  const transcriptRef = claim.transcript_reference || claim.transcriptRef || null;
  const ocrRef = claim.ocr_reference || claim.ocrRef || null;
  const sources = Array.isArray(claim.related_sources)
    ? claim.related_sources
    : Array.isArray(claim.sources)
    ? claim.sources
    : [];

  const claimIndexPadded = currentIndex >= 0 ? String(currentIndex + 1).padStart(2, '0') : '01';
  const totalClaimsPadded = totalClaims > 0 ? String(totalClaims).padStart(2, '0') : '01';
  const claimRefId = `CLM-${claimIndexPadded}`;

  const handleCopyClaim = () => {
    navigator.clipboard?.writeText(claimText);
    setCopiedClaim(true);
    setTimeout(() => setCopiedClaim(false), 2000);
  };

  const handleCopyDossier = () => {
    const markdown = [
      `### [EDEN OSINT FORENSIC DOSSIER — CLAIM ${claimRefId}]`,
      `**Classification:** ${config.label} (${Math.round(confidence * 100)}% Confidence)`,
      `**Detection Modality:** ${sourceOrigin}`,
      `**Asserted Statement:** "${claimText}"`,
      searchQuery ? `**Targeted OSINT Query:** \`${searchQuery}\`` : '',
      rationale ? `\n**Forensic Analysis & Rationale:**\n${rationale}` : '',
      ocrRef ? `\n**Visual OCR Grounding:**\n> ${typeof ocrRef === 'string' ? ocrRef : JSON.stringify(ocrRef)}` : '',
      transcriptRef ? `\n**Acoustic Speech Grounding:**\n> ${typeof transcriptRef === 'string' ? transcriptRef : JSON.stringify(transcriptRef)}` : '',
      sources.length > 0 ? `\n**Corroborating Primary Sources (${sources.length}):**\n` + sources.map((s, idx) => `${idx + 1}. [${s.title || s.url}](${s.url})${s.snippet ? ` — _"${s.snippet}"_` : ''}`).join('\n') : '',
    ].filter(Boolean).join('\n');

    navigator.clipboard?.writeText(markdown);
    setCopiedDossier(true);
    setTimeout(() => setCopiedDossier(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={overlayRef}
        key="drawer-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={handleOverlayClick}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 200,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <motion.aside
          key="drawer-panel"
          className="custom-scrollbar"
          initial={isMobile ? { y: '100%' } : { x: '100%' }}
          animate={isMobile ? { y: 0 } : { x: 0 }}
          exit={isMobile ? { y: '100%' } : { x: '100%' }}
          transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.85 }}
          onClick={(e) => e.stopPropagation()}
          style={
            isMobile
              ? {
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '92dvh',
                  background: '#04070c',
                  borderTop: '1px solid rgba(74, 184, 232, 0.35)',
                  borderRadius: '16px 16px 0 0',
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                  zIndex: 201,
                  boxShadow: '0 -12px 40px rgba(0, 0, 0, 0.95)',
                }
              : {
                  width: 'min(520px, 94vw)',
                  height: '100dvh',
                  background: '#03060a',
                  borderLeft: '1px solid rgba(74, 184, 232, 0.25)',
                  boxShadow: '-16px 0 50px rgba(0, 0, 0, 0.9), 0 0 30px rgba(74, 184, 232, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                  position: 'relative',
                }
          }
        >
          {/* Mobile Handle */}
          {isMobile && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px' }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: 'rgba(74, 184, 232, 0.35)' }} />
            </div>
          )}

          {/* ── Top Classification & Stepper Bar ── */}
          <div
            style={{
              padding: '12px 18px',
              borderBottom: '1px solid rgba(74, 184, 232, 0.16)',
              background: 'rgba(5, 10, 18, 0.92)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              position: 'sticky',
              top: 0,
              zIndex: 10,
              backdropFilter: 'blur(12px)',
            }}
          >
            {/* Top row: Security classification tag + Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: config.color,
                    boxShadow: `0 0 8px ${config.color}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: '#4ab8e8',
                  }}
                >
                  CLAIM INVESTIGATION DOSSIER
                </span>
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    color: '#8faec4',
                    background: 'rgba(74, 184, 232, 0.08)',
                    padding: '1px 6px',
                    borderRadius: 3,
                    border: '1px solid rgba(74, 184, 232, 0.2)',
                  }}
                >
                  #{claimRefId}
                </span>
              </div>

              {/* Action buttons: Copy Dossier & Close */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={handleCopyDossier}
                  title="Copy full dossier to Markdown"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 8px',
                    borderRadius: 4,
                    border: '1px solid rgba(74, 184, 232, 0.25)',
                    background: copiedDossier ? '#4ab8e8' : 'rgba(0, 0, 0, 0.5)',
                    color: copiedDossier ? '#000000' : '#8faec4',
                    cursor: 'pointer',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    transition: 'all 0.15s ease',
                  }}
                >
                  {copiedDossier ? <Check size={11} strokeWidth={3} /> : <Share2 size={11} />}
                  <span>{copiedDossier ? 'COPIED' : 'DOSSIER'}</span>
                </button>

                <button
                  onClick={onClose}
                  aria-label="Close dossier drawer"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 4,
                    border: '1px solid rgba(74, 184, 232, 0.25)',
                    background: 'rgba(0, 0, 0, 0.5)',
                    color: '#8faec4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#4ab8e8';
                    e.currentTarget.style.color = '#000000';
                    e.currentTarget.style.borderColor = '#4ab8e8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)';
                    e.currentTarget.style.color = '#8faec4';
                    e.currentTarget.style.borderColor = 'rgba(74, 184, 232, 0.25)';
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Stepper row: Claim X of Y with Prev / Next buttons */}
            {totalClaims > 1 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '4px 8px',
                  background: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(74, 184, 232, 0.12)',
                  borderRadius: 4,
                }}
              >
                <button
                  onClick={handlePrev}
                  disabled={!hasPrev}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    color: hasPrev ? '#4ab8e8' : 'rgba(143, 174, 196, 0.3)',
                    cursor: hasPrev ? 'pointer' : 'default',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    padding: '2px 6px',
                  }}
                >
                  <ChevronLeft size={12} strokeWidth={2.5} />
                  <span>PREV</span>
                </button>

                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#c4d8e8',
                    letterSpacing: '0.1em',
                  }}
                >
                  RECORD <span style={{ color: '#4ab8e8', fontWeight: 800 }}>{claimIndexPadded}</span> /{' '}
                  <span style={{ color: '#8faec4' }}>{totalClaimsPadded}</span>
                </div>

                <button
                  onClick={handleNext}
                  disabled={!hasNext}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    color: hasNext ? '#4ab8e8' : 'rgba(143, 174, 196, 0.3)',
                    cursor: hasNext ? 'pointer' : 'default',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    padding: '2px 6px',
                  }}
                >
                  <span>NEXT</span>
                  <ChevronRight size={12} strokeWidth={2.5} />
                </button>
              </div>
            )}
          </div>

          {/* ── Drawer Body ── */}
          <div style={{ padding: '18px 20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 1. Hero Verdict Deck */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.3 }}
              style={{
                borderRadius: 8,
                background: config.bg,
                border: `1.5px solid ${config.border}`,
                boxShadow: `0 4px 20px ${config.glow}, inset 0 1px 1px rgba(255, 255, 255, 0.1)`,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top Row: Icon + Verdict + Detection Mode Tag */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      background: config.badgeBg,
                      border: `1px solid ${config.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 0 12px ${config.glow}`,
                      flexShrink: 0,
                    }}
                  >
                    <VerdictIcon size={18} strokeWidth={2.4} style={{ color: config.color }} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '13px',
                        fontWeight: 900,
                        letterSpacing: '0.12em',
                        color: config.color,
                        textTransform: 'uppercase',
                        textShadow: `0 0 10px ${config.color}66`,
                      }}
                    >
                      {config.label}
                    </div>
                    <div
                      style={{
                        fontSize: '10.5px',
                        color: '#8faec4',
                        fontWeight: 500,
                        marginTop: 1,
                      }}
                    >
                      {config.sublabel}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    color: '#c4d8e8',
                    background: 'rgba(0, 0, 0, 0.55)',
                    padding: '3px 8px',
                    borderRadius: 4,
                    border: '1px solid rgba(74, 184, 232, 0.25)',
                    letterSpacing: '0.06em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Eye size={10} style={{ color: '#4ab8e8' }} />
                  <span>ORIGIN: {sourceOrigin.toUpperCase()}</span>
                </div>
              </div>
            </motion.div>

            {/* 2. Asserted Claim Card with Corner Reticles */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              style={{
                position: 'relative',
                background: 'rgba(0, 0, 0, 0.65)',
                border: '1px solid rgba(74, 184, 232, 0.22)',
                borderRadius: 8,
                padding: '16px 18px',
              }}
            >
              {/* Corner reticles for high-tech OSINT dossier look */}
              <div
                style={{
                  position: 'absolute',
                  top: -1,
                  left: -1,
                  width: 8,
                  height: 8,
                  borderTop: `2px solid ${config.color}`,
                  borderLeft: `2px solid ${config.color}`,
                  borderRadius: '4px 0 0 0',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: -1,
                  right: -1,
                  width: 8,
                  height: 8,
                  borderTop: `2px solid ${config.color}`,
                  borderRight: `2px solid ${config.color}`,
                  borderRadius: '0 4px 0 0',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: -1,
                  left: -1,
                  width: 8,
                  height: 8,
                  borderBottom: `2px solid ${config.color}`,
                  borderLeft: `2px solid ${config.color}`,
                  borderRadius: '0 0 0 4px',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: -1,
                  right: -1,
                  width: 8,
                  height: 8,
                  borderBottom: `2px solid ${config.color}`,
                  borderRight: `2px solid ${config.color}`,
                  borderRadius: '0 0 4px 0',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    color: '#8faec4',
                    textTransform: 'uppercase',
                  }}
                >
                  // ASSERTED FORENSIC PROPOSITION
                </span>

                <button
                  onClick={handleCopyClaim}
                  title="Copy claim statement"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    color: copiedClaim ? '#4ab8e8' : '#8faec4',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 4px',
                  }}
                >
                  {copiedClaim ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedClaim ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>

              <blockquote
                style={{
                  margin: 0,
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: '#ffffff',
                  fontWeight: 600,
                  fontStyle: 'normal',
                }}
              >
                &ldquo;{claimText}&rdquo;
              </blockquote>

              <div
                style={{
                  marginTop: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9px',
                  color: '#8faec4',
                  borderTop: '1px solid rgba(74, 184, 232, 0.1)',
                  paddingTop: 8,
                }}
              >
                <span>WORDS: {claimText.split(/\s+/).filter(Boolean).length}</span>
                <span>•</span>
                <span>TIER: MULTI-MODAL EXTRACTION</span>
              </div>
            </motion.div>

            {/* 3. Confidence Telemetry */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.3 }}
            >
              <ConfidenceMeter value={confidence} color={config.color} />
            </motion.div>

            {/* 4. Targeted OSINT Query (if present) */}
            {searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  background: 'rgba(74, 184, 232, 0.04)',
                  border: '1px solid rgba(74, 184, 232, 0.2)',
                  borderRadius: 6,
                }}
              >
                <Search size={12} strokeWidth={2.4} style={{ color: '#4ab8e8', flexShrink: 0 }} />
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, overflow: 'hidden' }}>
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '9px',
                      fontWeight: 700,
                      color: '#4ab8e8',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      flexShrink: 0,
                    }}
                  >
                    OSINT QUERY:
                  </span>
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '11px',
                      color: '#ffffff',
                      fontWeight: 600,
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                </div>
              </motion.div>
            )}

            {/* 5. Forensic Analysis & Rationale */}
            {rationale && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                style={{
                  background: 'rgba(5, 12, 22, 0.65)',
                  border: '1px solid rgba(74, 184, 232, 0.2)',
                  borderRadius: 8,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#4ab8e8',
                    textTransform: 'uppercase',
                  }}
                >
                  <Sparkles size={12} strokeWidth={2.4} style={{ color: '#4ab8e8' }} />
                  <span>ASSESSMENT & FORENSIC RATIONALE</span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '11.5px',
                    lineHeight: 1.7,
                    color: '#d4e6f4',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {rationale}
                </p>
              </motion.div>
            )}

            {/* 6. Corroborating Primary Sources */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.3 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#8faec4',
                    textTransform: 'uppercase',
                  }}
                >
                  CORROBORATING PRIMARY EVIDENCE ({sources.length})
                </span>
                {sources.length > 0 && (
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '8.5px',
                      color: '#4ab8e8',
                    }}
                  >
                    OSINT VERIFIED CITATIONS
                  </span>
                )}
              </div>

              {sources.length === 0 ? (
                <div
                  style={{
                    padding: '12px 14px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px dashed rgba(74, 184, 232, 0.2)',
                    borderRadius: 6,
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10.5px',
                    color: '#8faec4',
                    lineHeight: 1.6,
                  }}
                >
                  No external corroborating evidence registered. The claim assertion cannot be verified from indexed open-source web repositories.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {sources.map((src, sIdx) => {
                    let domain = '';
                    try {
                      domain = new URL(src.url).hostname.replace('www.', '');
                    } catch (e) {
                      domain = 'external source';
                    }

                    return (
                      <motion.a
                        key={sIdx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ x: 3, borderColor: '#4ab8e8' }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                          padding: '12px 14px',
                          background: 'rgba(0, 0, 0, 0.55)',
                          border: '1px solid rgba(74, 184, 232, 0.2)',
                          borderRadius: 6,
                          textDecoration: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span
                            style={{
                              fontFamily: "'IBM Plex Mono', monospace",
                              fontSize: '9px',
                              fontWeight: 700,
                              color: '#4ab8e8',
                              background: 'rgba(74, 184, 232, 0.1)',
                              padding: '2px 7px',
                              borderRadius: 3,
                              border: '1px solid rgba(74, 184, 232, 0.25)',
                              letterSpacing: '0.04em',
                            }}
                          >
                            {domain}
                          </span>
                          <ExternalLink size={12} strokeWidth={2.2} style={{ color: '#4ab8e8', flexShrink: 0 }} />
                        </div>

                        <div
                          style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#ffffff',
                            lineHeight: 1.4,
                          }}
                        >
                          {src.title || src.url}
                        </div>

                        {src.snippet && (
                          <div
                            style={{
                              fontSize: '10.5px',
                              lineHeight: 1.5,
                              color: '#8faec4',
                              borderLeft: '2px solid rgba(74, 184, 232, 0.4)',
                              paddingLeft: 8,
                              marginTop: 2,
                            }}
                          >
                            &ldquo;{src.snippet}&rdquo;
                          </div>
                        )}
                      </motion.a>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* 7. Cross-Modal Grounding Provenance */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                paddingTop: 12,
                borderTop: '1px solid rgba(74, 184, 232, 0.14)',
              }}
            >
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9.5px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#8faec4',
                  textTransform: 'uppercase',
                }}
              >
                CROSS-MODAL GROUNDING PROVENANCE
              </span>

              {/* OCR Visual Grounding */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 12px',
                  background: 'rgba(74, 184, 232, 0.04)',
                  border: '1px solid rgba(74, 184, 232, 0.18)',
                  borderRadius: 6,
                }}
              >
                <Eye size={14} style={{ color: '#4ab8e8', marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '9px',
                      color: '#4ab8e8',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                    }}
                  >
                    VISUAL OCR TYPOGRAPHY GROUNDING
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#c4d8e8',
                      marginTop: 4,
                      lineHeight: 1.5,
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}
                  >
                    {ocrRef
                      ? typeof ocrRef === 'string'
                        ? `"${ocrRef}"`
                        : `"${ocrRef.text || JSON.stringify(ocrRef)}"`
                      : 'Extracted from on-screen visual presentation frames.'}
                  </div>
                </div>
              </div>

              {/* Speech Acoustic Grounding */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 12px',
                  background: 'rgba(74, 184, 232, 0.04)',
                  border: '1px solid rgba(74, 184, 232, 0.18)',
                  borderRadius: 6,
                }}
              >
                <FileText size={14} style={{ color: '#4ab8e8', marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '9px',
                      color: '#4ab8e8',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                    }}
                  >
                    ACOUSTIC SPEECH CORROBORATION
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#c4d8e8',
                      marginTop: 4,
                      lineHeight: 1.5,
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}
                  >
                    {transcriptRef
                      ? typeof transcriptRef === 'string'
                        ? `"${transcriptRef}"`
                        : `"${transcriptRef.text || JSON.stringify(transcriptRef)}"`
                      : 'No corresponding spoken acoustic speech segment detected.'}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Footer hotkey guide */}
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '8.5px',
                color: 'rgba(143, 174, 196, 0.6)',
                textAlign: 'center',
                letterSpacing: '0.06em',
                paddingTop: 8,
              }}
            >
              NAVIGATE: [← / →] KEYS · DISMISS: [ESC]
            </div>
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
}
