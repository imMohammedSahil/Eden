/**
 * DetailDrawer.jsx — Eden AI · Forensic Claim Investigation
 * Slide-over drawer matching the Electric Cyan & Deep Obsidian cyber-intelligence aesthetic.
 */
import { useEffect, useRef, useCallback } from 'react';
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
} from 'lucide-react';

const VERDICT_CONFIG = {
  verified: {
    label: 'VERIFIED TRUE',
    color: '#3cb878',
    bg: 'rgba(60, 184, 120, 0.09)',
    border: 'rgba(60, 184, 120, 0.35)',
    glow: 'rgba(60, 184, 120, 0.25)',
    Icon: ShieldCheck,
  },
  plausible: {
    label: 'PLAUSIBLE',
    color: '#4ab8e8',
    bg: 'rgba(74, 184, 232, 0.09)',
    border: 'rgba(74, 184, 232, 0.35)',
    glow: 'rgba(74, 184, 232, 0.25)',
    Icon: HelpCircle,
  },
  unverified: {
    label: 'UNVERIFIED',
    color: '#e8c84a',
    bg: 'rgba(232, 200, 74, 0.09)',
    border: 'rgba(232, 200, 74, 0.35)',
    glow: 'rgba(232, 200, 74, 0.25)',
    Icon: HelpCircle,
  },
  misleading: {
    label: 'MISLEADING',
    color: '#ff8c00',
    bg: 'rgba(255, 140, 0, 0.09)',
    border: 'rgba(255, 140, 0, 0.35)',
    glow: 'rgba(255, 140, 0, 0.25)',
    Icon: AlertTriangle,
  },
  false: {
    label: 'FALSE / DISPUTED',
    color: '#ff3b5c',
    bg: 'rgba(255, 59, 92, 0.09)',
    border: 'rgba(255, 59, 92, 0.35)',
    glow: 'rgba(255, 59, 92, 0.25)',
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
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '12px 14px',
        background: 'rgba(0, 0, 0, 0.5)',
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
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          Confidence Telemetry
        </span>
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '12px',
            fontWeight: 800,
            color,
            textShadow: `0 0 10px ${color}66`,
          }}
        >
          {pct}%
        </span>
      </div>
      <div
        style={{
          width: '100%',
          height: 5,
          background: 'rgba(255, 255, 255, 0.06)',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: pct / 100 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          style={{
            height: '100%',
            background: color,
            borderRadius: 3,
            transformOrigin: 'left',
            boxShadow: `0 0 8px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

export default function DetailDrawer({ claim, jobData, onClose, onHighlightTranscript }) {
  const overlayRef = useRef(null);
  const isMobile = useMediaQuery('(max-width: 767px)');

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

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
  const sourceOrigin = claim.detection_source ?? claim.source ?? 'OCR Provenance';

  const transcriptRef = claim.transcript_reference || claim.transcriptRef || null;
  const ocrRef = claim.ocr_reference || claim.ocrRef || null;
  const sources = Array.isArray(claim.related_sources)
    ? claim.related_sources
    : Array.isArray(claim.sources)
    ? claim.sources
    : [];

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
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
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
          transition={{ type: 'spring', stiffness: 360, damping: 35, mass: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          style={
            isMobile
              ? {
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '90dvh',
                  background: '#000000',
                  borderTop: '1px solid rgba(74, 184, 232, 0.3)',
                  borderRadius: '16px 16px 0 0',
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                  zIndex: 201,
                  boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.9)',
                }
              : {
                  width: 'min(460px, 94vw)',
                  height: '100dvh',
                  background: '#000000',
                  borderLeft: '1px solid rgba(74, 184, 232, 0.25)',
                  boxShadow: '-12px 0 40px rgba(0, 0, 0, 0.85), 0 0 24px rgba(74, 184, 232, 0.08)',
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
              <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(74, 184, 232, 0.3)' }} />
            </div>
          )}

          {/* ── Top Header Bar ── */}
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid rgba(74, 184, 232, 0.18)',
              background: 'rgba(74, 184, 232, 0.03)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'sticky',
              top: 0,
              zIndex: 10,
              backdropFilter: 'blur(10px)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 3,
                  height: 12,
                  background: '#4ab8e8',
                  borderRadius: 1,
                  boxShadow: '0 0 8px rgba(74,184,232,0.7)',
                }}
              />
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
                Claim Investigation Dossier
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label="Close drawer"
              style={{
                width: 28,
                height: 28,
                borderRadius: 5,
                border: '1px solid rgba(74, 184, 232, 0.25)',
                background: 'rgba(0, 0, 0, 0.4)',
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
                e.currentTarget.style.background = 'rgba(0, 0, 0, 0.4)';
                e.currentTarget.style.color = '#8faec4';
                e.currentTarget.style.borderColor = 'rgba(74, 184, 232, 0.25)';
              }}
            >
              <X size={14} />
            </button>
          </div>

          {/* ── Drawer Body ── */}
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 1. Verdict Banner */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.3 }}
              style={{
                padding: '12px 14px',
                borderRadius: 6,
                background: config.bg,
                border: `1px solid ${config.border}`,
                boxShadow: `0 4px 16px ${config.glow}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <VerdictIcon size={18} strokeWidth={2.4} style={{ color: config.color, flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    color: config.color,
                    textTransform: 'uppercase',
                  }}
                >
                  {config.label}
                </span>
              </div>
              <span
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9px',
                  fontWeight: 700,
                  color: '#8faec4',
                  background: 'rgba(0, 0, 0, 0.45)',
                  padding: '2px 7px',
                  borderRadius: 3,
                  border: '1px solid rgba(74, 184, 232, 0.2)',
                  letterSpacing: '0.04em',
                }}
              >
                {sourceOrigin}
              </span>
            </motion.div>

            {/* 2. Claim Statement Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              style={{
                background: 'rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(74, 184, 232, 0.22)',
                borderLeft: `3px solid ${config.color}`,
                borderRadius: 6,
                padding: '14px 16px',
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#8faec4',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Asserted Claim
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: '13px',
                  lineHeight: 1.6,
                  color: '#ffffff',
                  fontWeight: 600,
                }}
              >
                &ldquo;{claimText}&rdquo;
              </p>
            </motion.div>

            {/* 3. Confidence Meter */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.3 }}
            >
              <ConfidenceMeter value={confidence} color={config.color} />
            </motion.div>

            {/* 4. Forensic Rationale */}
            {rationale && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                style={{
                  background: 'rgba(74, 184, 232, 0.03)',
                  border: '1px solid rgba(74, 184, 232, 0.18)',
                  borderRadius: 6,
                  padding: '12px 14px',
                }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#4ab8e8',
                    textTransform: 'uppercase',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Sparkles size={11} strokeWidth={2.2} style={{ color: '#4ab8e8' }} />
                  Analytical Rationale
                </div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '11px',
                    lineHeight: 1.65,
                    color: '#c4d8e8',
                  }}
                >
                  {rationale}
                </p>
              </motion.div>
            )}

            {/* 5. Cross-Verification Evidence & Sources */}
            {sources.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.3 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: '#8faec4',
                    textTransform: 'uppercase',
                  }}
                >
                  Corroborating Primary Sources ({sources.length})
                </div>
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
                          gap: 4,
                          padding: '10px 12px',
                          background: 'rgba(0, 0, 0, 0.45)',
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
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#ffffff',
                              lineHeight: 1.3,
                            }}
                          >
                            {src.title || src.url}
                          </span>
                          <ExternalLink size={11} strokeWidth={2.2} style={{ color: '#4ab8e8', flexShrink: 0 }} />
                        </div>
                        <span
                          style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: '9px',
                            color: '#4ab8e8',
                            letterSpacing: '0.04em',
                          }}
                        >
                          {domain}
                        </span>
                        {src.snippet && (
                          <div
                            style={{
                              fontSize: '10px',
                              lineHeight: 1.5,
                              color: '#8faec4',
                              borderLeft: '2px solid rgba(74, 184, 232, 0.3)',
                              paddingLeft: 8,
                              marginTop: 4,
                            }}
                          >
                            {src.snippet}
                          </div>
                        )}
                      </motion.a>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 6. Provenance Grounding References */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                paddingTop: 8,
                borderTop: '1px solid rgba(74, 184, 232, 0.15)',
              }}
            >
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '9px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#8faec4',
                  textTransform: 'uppercase',
                }}
              >
                Grounding Provenance
              </div>

              {ocrRef && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    padding: '8px 10px',
                    background: 'rgba(74, 184, 232, 0.04)',
                    border: '1px solid rgba(74, 184, 232, 0.18)',
                    borderRadius: 5,
                  }}
                >
                  <Eye size={13} style={{ color: '#4ab8e8', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontFamily: 'monospace', fontSize: '9px', color: '#4ab8e8', fontWeight: 700 }}>
                      MATCHED OCR PASSAGE
                    </div>
                    <div style={{ fontSize: '10px', color: '#c4d8e8', marginTop: 2 }}>
                      {typeof ocrRef === 'string' ? ocrRef : ocrRef.text || JSON.stringify(ocrRef)}
                    </div>
                  </div>
                </div>
              )}

              {transcriptRef && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    padding: '8px 10px',
                    background: 'rgba(74, 184, 232, 0.04)',
                    border: '1px solid rgba(74, 184, 232, 0.18)',
                    borderRadius: 5,
                  }}
                >
                  <FileText size={13} style={{ color: '#4ab8e8', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontFamily: 'monospace', fontSize: '9px', color: '#4ab8e8', fontWeight: 700 }}>
                      MATCHED SPEECH PASSAGE
                    </div>
                    <div style={{ fontSize: '10px', color: '#c4d8e8', marginTop: 2 }}>
                      {typeof transcriptRef === 'string' ? transcriptRef : transcriptRef.text || JSON.stringify(transcriptRef)}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
}
