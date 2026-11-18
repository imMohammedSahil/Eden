/**
 * DetailDrawer.jsx — Eden AI · Claim Verification Dossier
 * Styled with Electric Cyan & Deep Obsidian cyber-intelligence aesthetic
 * Aligned with IEEE research paper terminologies:
 *  - Semantic Analysis and Claim Verification
 *  - Verification Scoring and Classification
 *  - Multi-Modal Extraction (Optical Character Recognition / Automatic Speech Recognition)
 *  - Supporting Evidence & Corroboration
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Share2,
} from 'lucide-react';

const VERDICT_CONFIG = {
  verified: {
    label: 'VERIFIED TRUE',
    sublabel: 'Corroborated by Supporting Evidence',
    color: '#3cb878',
    bg: '#0d3860',
    border: '#4ab8e8',
  },
  plausible: {
    label: 'PLAUSIBLE',
    sublabel: 'Consistent with Domain Precedents',
    color: '#4ab8e8',
    bg: '#0d3860',
    border: '#4ab8e8',
  },
  unverified: {
    label: 'UNVERIFIED',
    sublabel: 'Insufficient Public Primary Grounding',
    color: '#e8c84a',
    bg: '#0d3860',
    border: '#4ab8e8',
  },
  misleading: {
    label: 'MISLEADING',
    sublabel: 'Selective Context or Distorted Evidence',
    color: '#ff8c00',
    bg: '#0d3860',
    border: '#4ab8e8',
  },
  false: {
    label: 'FALSE / DISPUTED',
    sublabel: 'Directly Contradicted by Factual Registries',
    color: '#ff3b5c',
    bg: '#0d3860',
    border: '#4ab8e8',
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
          VERIFICATION CONFIDENCE SCORE
        </span>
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
      `### [EDEN CLAIM VERIFICATION DOSSIER — CLAIM ${claimRefId}]`,
      `**Classification:** ${config.label} (${Math.round(confidence * 100)}% Confidence)`,
      `**Detection Modality:** ${sourceOrigin}`,
      `**Asserted Statement:** "${claimText}"`,
      searchQuery ? `**Retrieval Query:** \`${searchQuery}\`` : '',
      rationale ? `\n**Semantic Analysis & Verification Rationale:**\n${rationale}` : '',
      ocrRef ? `\n**Optical Character Recognition (OCR) Grounding:**\n> ${typeof ocrRef === 'string' ? ocrRef : JSON.stringify(ocrRef)}` : '',
      transcriptRef ? `\n**Automatic Speech Recognition (ASR) Grounding:**\n> ${typeof transcriptRef === 'string' ? transcriptRef : JSON.stringify(transcriptRef)}` : '',
      sources.length > 0 ? `\n**Supporting Evidence & Citations (${sources.length}):**\n` + sources.map((s, idx) => `${idx + 1}. [${s.title || s.url}](${s.url})${s.snippet ? ` — _"${s.snippet}"_` : ''}`).join('\n') : '',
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
            {/* Top row: Title + Actions (No glowing dot) */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: '#4ab8e8',
                  }}
                >
                  CLAIM VERIFICATION DOSSIER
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
                  aria-label="Copy full dossier to Markdown"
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

            {/* Stepper row: Brightened PREV RECORD 01 / 02 NEXT */}
            {totalClaims > 1 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  background: '#092138',
                  border: '1px solid rgba(74, 184, 232, 0.35)',
                  borderRadius: 6,
                }}
              >
                <button
                  onClick={handlePrev}
                  disabled={!hasPrev}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: hasPrev ? 'rgba(74, 184, 232, 0.18)' : 'transparent',
                    border: hasPrev ? '1px solid rgba(74, 184, 232, 0.45)' : '1px solid transparent',
                    borderRadius: 4,
                    color: hasPrev ? '#ffffff' : 'rgba(255, 255, 255, 0.25)',
                    cursor: hasPrev ? 'pointer' : 'default',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    padding: '3px 8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (hasPrev) {
                      e.currentTarget.style.background = '#4ab8e8';
                      e.currentTarget.style.color = '#000000';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (hasPrev) {
                      e.currentTarget.style.background = 'rgba(74, 184, 232, 0.18)';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                >
                  <ChevronLeft size={13} strokeWidth={2.8} />
                  <span>PREV</span>
                </button>

                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#ffffff',
                    letterSpacing: '0.12em',
                  }}
                >
                  RECORD <span style={{ color: '#4ab8e8', fontWeight: 900 }}>{claimIndexPadded}</span> /{' '}
                  <span style={{ color: '#ffffff', fontWeight: 800 }}>{totalClaimsPadded}</span>
                </div>

                <button
                  onClick={handleNext}
                  disabled={!hasNext}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: hasNext ? 'rgba(74, 184, 232, 0.18)' : 'transparent',
                    border: hasNext ? '1px solid rgba(74, 184, 232, 0.45)' : '1px solid transparent',
                    borderRadius: 4,
                    color: hasNext ? '#ffffff' : 'rgba(255, 255, 255, 0.25)',
                    cursor: hasNext ? 'pointer' : 'default',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    padding: '3px 8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (hasNext) {
                      e.currentTarget.style.background = '#4ab8e8';
                      e.currentTarget.style.color = '#000000';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (hasNext) {
                      e.currentTarget.style.background = 'rgba(74, 184, 232, 0.18)';
                      e.currentTarget.style.color = '#ffffff';
                    }
                  }}
                >
                  <span>NEXT</span>
                  <ChevronRight size={13} strokeWidth={2.8} />
                </button>
              </div>
            )}
          </div>

          {/* ── Drawer Body ── */}
          <div style={{ padding: '18px 20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 1. Verdict Deck - Filled with solid blue, no icons */}
            {/* 1. Verdict Deck - Filled with solid blue, borderless */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.3 }}
              style={{
                borderRadius: 8,
                background: '#0d3860',
                border: '1.5px solid #4ab8e8',
                boxShadow: '0 4px 20px rgba(74, 184, 232, 0.25)',
                border: 'none',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '14px',
                    fontWeight: 900,
                    letterSpacing: '0.12em',
                    color: '#ffffff',
                    textTransform: 'uppercase',
                  }}
                >
                  {config.label}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#b0d6f5',
                    fontWeight: 500,
                    marginTop: 3,
                  }}
                >
                  {config.sublabel}
                </div>
              </div>

              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9.5px',
                  fontWeight: 800,
                  color: '#ffffff',
                  background: 'rgba(0, 0, 0, 0.45)',
                  padding: '4px 10px',
                  borderRadius: 4,
                  border: '1px solid rgba(74, 184, 232, 0.35)',
                  border: 'none',
                  letterSpacing: '0.06em',
                }}
              >
                ORIGIN: {sourceOrigin.toUpperCase()}
              </div>
            </motion.div>

            {/* 2. Extracted Claim Statement Card (No corner reticles, no //) */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              style={{
                background: 'rgba(0, 0, 0, 0.65)',
                border: '1px solid rgba(74, 184, 232, 0.22)',
                borderRadius: 8,
                padding: '16px 18px',
              }}
            >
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
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#8faec4',
                    textTransform: 'uppercase',
                  }}
                >
                  EXTRACTED CLAIM STATEMENT
                </span>

                <button
                  onClick={handleCopyClaim}
                  aria-label="Copy claim statement"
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
                <span>MODALITY: MULTI-MODAL EXTRACTION</span>
              </div>
            </motion.div>

            {/* 3. Verification Confidence Score (No icon) */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.3 }}
            >
              <ConfidenceMeter value={confidence} color={config.color} />
            </motion.div>

            {/* 4. Cross-Reference Retrieval Query (if present) */}
            {searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 14px',
                  background: 'rgba(74, 184, 232, 0.05)',
                  border: '1px solid rgba(74, 184, 232, 0.2)',
                  borderRadius: 6,
                }}
              >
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
                    RETRIEVAL QUERY:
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

            {/* 5. Semantic Analysis & Verification Rationale (No icon) */}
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
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9.5px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#4ab8e8',
                    textTransform: 'uppercase',
                  }}
                >
                  SEMANTIC ANALYSIS & VERIFICATION RATIONALE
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

            {/* 6. Supporting Evidence & Citations (No OSINT verified citations badge) */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.3 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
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
                SUPPORTING EVIDENCE & CITATIONS ({sources.length})
              </span>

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
                  No external supporting evidence registered in public knowledge repositories. The claim requires manual primary source corroboration.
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

            {/* 7. Multi-Modal Extraction Provenance */}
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
                MULTI-MODAL EXTRACTION PROVENANCE
              </span>

              {/* Optical Character Recognition (OCR) Grounding */}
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
                    OPTICAL CHARACTER RECOGNITION (OCR) PROVENANCE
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

              {/* Automatic Speech Recognition (ASR) Grounding */}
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
                    AUTOMATIC SPEECH RECOGNITION (ASR) PROVENANCE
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
