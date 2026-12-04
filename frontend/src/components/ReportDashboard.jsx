/**
 * ReportDashboard.jsx
 * Eden Intelligence Platform — Forensic Analysis Dossier
 * Bitwip-inspired Dark Editorial & Minimalist Dossier Aesthetic (#111111 + #FF551A)
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { getJob } from '../services/api';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldAlert,
  ShieldCheck,
  HelpCircle,
  AlertTriangle,
  BarChart2,
  FileText,
  Film,
  Eye,
  Mic,
  Clock,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import ExportMenu from './ExportMenu';
import ProcessingTimeline from './ProcessingTimeline';
import PrintReport from './PrintReport';
import { calcRiskScore } from '../services/riskScoring';

/* ─── Brand Starburst Motif (Bitwip-style) ─────────────────────── */

function Starburst({ size = 14, color = '#FF551A', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 0L14.59 7.41L21.18 3.82L17.59 10.41L24 12L17.59 13.59L21.18 20.18L14.59 16.59L12 24L9.41 16.59L2.82 20.18L6.41 13.59L0 12L6.41 10.41L2.82 3.82L9.41 7.41L12 0Z"
        fill={color}
      />
    </svg>
  );
}

/* ─── Classification & Threat Metadata ────────────────────────── */

const VERDICT = {
  false: {
    label: 'False',
    color: '#FF551A',
    bg: 'rgba(255, 85, 26, 0.12)',
    border: 'rgba(255, 85, 26, 0.35)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  likely_false: {
    label: 'Likely False',
    color: '#FF551A',
    bg: 'rgba(255, 85, 26, 0.12)',
    border: 'rgba(255, 85, 26, 0.35)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  high_risk: {
    label: 'High Risk',
    color: '#FF551A',
    bg: 'rgba(255, 85, 26, 0.12)',
    border: 'rgba(255, 85, 26, 0.35)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  misleading: {
    label: 'Misleading',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
    icon: AlertTriangle,
    weight: 0.85,
  },
  misleading_context: {
    label: 'Misleading',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
    icon: AlertTriangle,
    weight: 0.85,
  },
  unverifiable: {
    label: 'Unverified',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.10)',
    border: 'rgba(251, 191, 36, 0.30)',
    icon: HelpCircle,
    weight: 0.4,
  },
  unverified: {
    label: 'Unverified',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.10)',
    border: 'rgba(251, 191, 36, 0.30)',
    icon: HelpCircle,
    weight: 0.4,
  },
  satire: {
    label: 'Satire',
    color: '#BFA3FF',
    bg: 'rgba(191, 163, 255, 0.12)',
    border: 'rgba(191, 163, 255, 0.32)',
    icon: HelpCircle,
    weight: 0.2,
  },
  opinion_or_satire: {
    label: 'Satire',
    color: '#BFA3FF',
    bg: 'rgba(191, 163, 255, 0.12)',
    border: 'rgba(191, 163, 255, 0.32)',
    icon: HelpCircle,
    weight: 0.2,
  },
  plausible: {
    label: 'Plausible',
    color: '#93C5FD',
    bg: 'rgba(147, 197, 253, 0.10)',
    border: 'rgba(147, 197, 253, 0.30)',
    icon: HelpCircle,
    weight: 0.15,
  },
  verified: {
    label: 'Verified',
    color: '#7CE87E',
    bg: 'rgba(124, 232, 126, 0.12)',
    border: 'rgba(124, 232, 126, 0.32)',
    icon: ShieldCheck,
    weight: 0.0,
  },
  true: {
    label: 'Verified',
    color: '#7CE87E',
    bg: 'rgba(124, 232, 126, 0.12)',
    border: 'rgba(124, 232, 126, 0.32)',
    icon: ShieldCheck,
    weight: 0.0,
  },
  verified_likely_true: {
    label: 'Verified',
    color: '#7CE87E',
    bg: 'rgba(124, 232, 126, 0.12)',
    border: 'rgba(124, 232, 126, 0.32)',
    icon: ShieldCheck,
    weight: 0.0,
  },
};

function getVerdict(claim = {}) {
  const raw = (
    claim.verdict ??
    claim.classification ??
    claim.classification_label ??
    claim.label ??
    'unverifiable'
  )
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '_');

  if (VERDICT[raw]) return VERDICT[raw];
  if (raw.includes('false')) return VERDICT.false;
  if (raw.includes('mislead')) return VERDICT.misleading;
  if (raw.includes('verif') && !raw.includes('un')) return VERDICT.verified;
  if (raw.includes('true')) return VERDICT.verified;
  if (raw.includes('satire') || raw.includes('opinion')) return VERDICT.satire;
  if (raw.includes('plausible')) return VERDICT.plausible;
  return VERDICT.unverifiable;
}

const RISK_LEVEL_COLOR = {
  HIGH: '#FF551A',
  MEDIUM: '#F59E0B',
  LOW: '#7CE87E',
};

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const cellVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

/* ─── Shared Editorial Bento Card ─────────────────────────────── */

function Cell({ children, style = {}, colSpan, isMobile, isTablet }) {
  let effectiveSpan = colSpan;
  if (isMobile) effectiveSpan = 1;
  else if (isTablet && colSpan > 2) effectiveSpan = 2;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{
        y: -6,
        boxShadow:
          '0 36px 68px -14px rgba(0, 0, 0, 0.65), 0 14px 28px -6px rgba(0, 0, 0, 0.42)',
      }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: '#0A0A0A',
        border: '1px solid #1E1E1E',
        borderRadius: 20,
        boxShadow:
          '0 24px 48px -12px rgba(0, 0, 0, 0.48), 0 8px 20px -4px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        gridColumn: effectiveSpan ? `span ${effectiveSpan}` : undefined,
        ...style,
      }}
    >
      {children}
    </motion.section>
  );
}

function CellHeader({ label, icon: Icon, rightContent, accentColor = '#FF551A' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span
          style={{
            fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
            fontSize: '10.5px',
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(255, 255, 255, 0.65)',
          }}
        >
          {label}
        </span>
      </div>
      {rightContent}
    </div>
  );
}

function Tag({ children }) {
  return (
    <span
      style={{
        fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
        fontSize: '10px',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'rgba(255, 255, 255, 0.68)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.10)',
        borderRadius: 999,
        padding: '3px 10px',
      }}
    >
      {children}
    </span>
  );
}

/* ─── 1. Media Preview Cell ───────────────────────────────────── */

function MediaPreview({ jobData }) {
  const instagramUrl = jobData?.instagram_url ?? jobData?.url ?? jobData?.input_url ?? null;
  const isUpload = jobData?.ingestion_source === 'UPLOAD' || !instagramUrl;
  const originalFile = jobData?.original_filename ?? null;

  const assets = jobData?.media_assets ?? [];
  const videoAsset = assets.find((a) => a.asset_type === 'VIDEO');
  const imageAsset = assets.find((a) => a.asset_type === 'IMAGE');
  const audioAsset = assets.find((a) => a.asset_type === 'AUDIO');
  const frameAsset = assets.find((a) => a.asset_type === 'FRAME_DIRECTORY');

  const getFullUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    const mediaPath = cleanPath.startsWith('/media/') ? cleanPath : `/media${cleanPath}`;
    const apiHost = import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL.replace('/api', '')
      : 'http://localhost:8000';
    return `${apiHost}${mediaPath}`;
  };

  const rawUrl =
    videoAsset?.file_url ??
    imageAsset?.file_url ??
    audioAsset?.file_url ??
    frameAsset?.metadata?.frames?.[0]?.thumbnail_url ??
    null;
  const mediaUrl = getFullUrl(rawUrl);
  const isVideo = !!videoAsset;
  const isAudio = !!audioAsset && !videoAsset && !imageAsset;

  const platform = isUpload
    ? 'Local Upload'
    : instagramUrl?.includes('instagram')
      ? 'Instagram'
      : instagramUrl?.includes('tiktok')
        ? 'TikTok'
        : instagramUrl?.includes('youtube')
          ? 'YouTube'
          : 'Web Media';

  const cleanHost = (() => {
    if (isUpload) return originalFile || 'Local Upload';
    if (!instagramUrl) return '';
    try {
      const raw = instagramUrl.startsWith('http') ? instagramUrl : `https://${instagramUrl}`;
      return new URL(raw).hostname.replace(/^www\./, '');
    } catch {
      return instagramUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    }
  })();

  const duration = jobData?.media_duration ?? jobData?.duration ?? null;
  const handle = jobData?.source_handle ?? jobData?.handle ?? null;
  const createdAt = jobData?.created_at ?? null;

  const formatDur = (s) => {
    if (!s) return null;
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const TapeStrip = ({ style }) => (
    <svg
      viewBox="0 0 120 34"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: 112,
        height: 32,
        pointerEvents: 'none',
        zIndex: 3,
        filter: 'drop-shadow(0 2px 3px rgba(17, 17, 17, 0.14))',
        ...style,
      }}
    >
      <path
        d="M5 2 L114 2 L118 6 L113 10 L119 15 L114 20 L118 25 L113 31 L6 31 L2 26 L7 21 L1 16 L6 11 L2 6 Z"
        fill="rgba(244, 231, 146, 0.84)"
      />
    </svg>
  );

  return (
    <div style={{ padding: '18px 14px 22px', position: 'relative' }}>
      <motion.section
        initial={{ opacity: 0, y: 12, rotate: 2.2 }}
        animate={{ opacity: 1, y: 0, rotate: 2.2 }}
        whileHover={{
          y: -6,
          rotate: 0.6,
          boxShadow: '0 32px 64px -14px rgba(17, 17, 17, 0.34), 0 12px 26px -6px rgba(17, 17, 17, 0.18)',
        }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative',
          background: '#FFFFFF',
          padding: '16px 16px 20px',
          borderRadius: 2,
          boxShadow: '0 24px 48px -14px rgba(17, 17, 17, 0.25), 0 8px 20px -6px rgba(17, 17, 17, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          transformOrigin: 'center center',
        }}
      >
        <TapeStrip style={{ top: -12, right: -26, transform: 'rotate(24deg)' }} />
        <TapeStrip style={{ bottom: -12, left: -26, transform: 'rotate(22deg)' }} />

        <div
          style={{
            width: '100%',
            background: '#050505',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            position: 'relative',
            minHeight: 220,
          }}
        >
          {mediaUrl ? (
            isVideo ? (
              <video
                src={mediaUrl}
                controls
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '320px',
                  display: 'block',
                }}
              />
            ) : isAudio ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 24 }}>
                <Mic size={24} style={{ color: '#FF551A' }} />
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10.5px',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#A0A0A0',
                  }}
                >
                  Audio Only
                </span>
                <audio src={mediaUrl} controls style={{ width: '190px', height: '30px' }} />
              </div>
            ) : (
              <img
                src={mediaUrl}
                alt="Media Preview"
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '320px',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            )
          ) : (
            <Film size={24} strokeWidth={1.5} style={{ color: 'rgba(255, 255, 255, 0.22)' }} />
          )}
        </div>

        {/* Polaroid bottom chin */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 2,
            minHeight: 40,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
            {handle && (
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#111111',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {handle}
              </div>
            )}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 7,
                fontFamily: "'Geist Mono', monospace",
                fontSize: '10.5px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#555555',
              }}
            >
              <span style={{ color: '#111111', fontWeight: 600 }}>{platform}</span>
              {duration && (
                <>
                  <span style={{ color: '#CCCCCC' }}>•</span>
                  <span>{formatDur(duration)}</span>
                </>
              )}
              {createdAt && (
                <>
                  <span style={{ color: '#CCCCCC' }}>•</span>
                  <span>{new Date(createdAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>

          {isUpload ? (
            <div
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '10.5px',
                color: '#666666',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: 140,
              }}
            >
              {cleanHost}
            </div>
          ) : (
            instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#111111',
                  textDecoration: 'none',
                  flexShrink: 0,
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#FF551A';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#111111';
                }}
              >
                <span>Open</span>
                <ArrowUpRight size={13} />
              </a>
            )
          )}
        </div>
      </motion.section>
    </div>
  );
}

/* ─── 2. Risk Score Editorial Card (Bitwip Metric Style) ───────── */

function RiskScore({ claims, riskExplanation }) {
  const { score, level } = calcRiskScore(claims);
  const upperLevel = level?.toUpperCase() || 'LOW';
  const color = RISK_LEVEL_COLOR[upperLevel] ?? '#7CE87E';
  const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));

  return (
    <Cell>
      <CellHeader
        label="Risk Score"
        icon={ShieldAlert}
        accentColor={color}
        rightContent={
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#777777',
            }}
          >
            {claims.length} {claims.length === 1 ? 'claim' : 'claims'}
          </span>
        }
      />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 24px 22px',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span
              style={{
                fontFamily: "'Unbounded', sans-serif",
                fontSize: '3.75rem',
                fontWeight: 500,
                lineHeight: 0.92,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
              }}
            >
              {clampedScore}
            </span>
            <span
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '13px',
                color: 'rgba(255, 255, 255, 0.42)',
                fontWeight: 500,
              }}
            >
              /100
            </span>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '6px 13px',
              borderRadius: 9999,
              background: color,
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#111111',
              marginTop: 4,
            }}
          >
            {upperLevel} RISK
          </span>
        </div>

        {/* Minimalist segmented risk scale */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              position: 'relative',
              height: 5,
              borderRadius: 9999,
              background: 'rgba(255, 255, 255, 0.08)',
              overflow: 'hidden',
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${clampedScore}%` }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{
                height: '100%',
                borderRadius: 9999,
                background: color,
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: "'Geist Mono', monospace",
              fontSize: '9.5px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.38)',
            }}
          >
            <span>0 · Low</span>
            <span>50 · Moderate</span>
            <span>100 · High</span>
          </div>
        </div>

        {riskExplanation && (
          <p
            style={{
              margin: 'auto 0 0',
              paddingTop: 14,
              borderTop: '1px solid #1C1C1C',
              fontSize: '12.5px',
              lineHeight: 1.55,
              color: '#9A9A9A',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {riskExplanation}
          </p>
        )}
      </div>
    </Cell>
  );
}

/* ─── 3. Intelligence Summary Cell (2 Columns Span) ────────────── */

function IntelligenceSummary({ jobData, claims }) {
  const summary = jobData?.summary ?? jobData?.executive_summary ?? null;

  const autoSummary = claims.length
    ? `Analysis detected ${claims.length} verifiable claim${claims.length !== 1 ? 's' : ''
    } in this media. Review the forensic claims breakdown below for individual veracity ratings.`
    : 'No verifiable claims detected. Content contains mostly ambient audio, visual montages, or subjective opinion.';

  const verdictCounts = claims.reduce((acc, c) => {
    const v = getVerdict(c);
    acc[v.label] = (acc[v.label] ?? 0) + 1;
    return acc;
  }, {});

  const verifiedCount = claims.filter((c) => {
    const v = getVerdict(c);
    return v.label === 'Verified' || v.label === 'Plausible';
  }).length;
  const verifiedRate = claims.length > 0 ? Math.round((verifiedCount / claims.length) * 100) : 100;
  const hasUnverified = claims.some((c) => {
    const v = getVerdict(c);
    return v.label === 'False' || v.label === 'Likely False' || v.label === 'High Risk' || v.label === 'Misleading';
  });

  return (
    <Cell>
      <CellHeader
        label="Summary"
        icon={HelpCircle}
        accentColor="#FF551A"
        rightContent={
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10px',
              fontWeight: 600,
              color: hasUnverified ? '#FF551A' : '#7CE87E',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            {hasUnverified ? 'Disputed Claims' : 'Verified'}
          </span>
        }
      />
      <div
        style={{
          padding: '22px 24px 20px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '15px',
            lineHeight: 1.65,
            color: 'rgba(255, 255, 255, 0.92)',
            fontWeight: 400,
            margin: 0,
          }}
        >
          {summary || autoSummary}
        </p>

        {/* Hairline 3-stat footer strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            paddingTop: 14,
            borderTop: '1px solid #1C1C1C',
            marginTop: 'auto',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '9.5px',
                color: 'rgba(255,255,255,0.42)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              Claims Checked
            </div>
            <div
              style={{
                fontFamily: "'Unbounded', sans-serif",
                fontSize: '18px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginTop: 4,
              }}
            >
              {claims.length}
            </div>
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '9.5px',
                color: 'rgba(255,255,255,0.42)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              Trust Rate
            </div>
            <div
              style={{
                fontFamily: "'Unbounded', sans-serif",
                fontSize: '18px',
                fontWeight: 600,
                color: verifiedRate >= 70 ? '#7CE87E' : verifiedRate >= 40 ? '#FBBF24' : '#FF551A',
                marginTop: 4,
              }}
            >
              {verifiedRate}%
            </div>
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '9.5px',
                color: 'rgba(255,255,255,0.42)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              Consistency
            </div>
            <div
              style={{
                fontFamily: "'Unbounded', sans-serif",
                fontSize: '16px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginTop: 5,
              }}
            >
              {hasUnverified ? 'Disputed' : 'High Match'}
            </div>
          </div>
        </div>
      </div>
    </Cell>
  );
}

/* ─── 4. Claims Breakdown Strip (Full Width) ──────────────────── */

function ClaimsStrip({ claims, selectedId, onSelect, isMobile, isTablet, scrollProgress = null, onMaxScrollChange = null }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [maxScrollX, setMaxScrollX] = useState(0);

  const selectedIndex =
    selectedId !== null ? claims.findIndex((c, i) => (c.id ?? i) === selectedId) : -1;
  const activeClaim = selectedIndex >= 0 ? claims[selectedIndex] : null;

  useEffect(() => {
    if (activeClaim) {
      setMaxScrollX(0);
      onMaxScrollChange?.(0);
      return undefined;
    }
    const measure = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const innerWidth = Math.max(0, vp.clientWidth - 48);
      const delta = Math.max(0, Math.ceil(tr.scrollWidth - innerWidth));
      setMaxScrollX((prev) => (prev === delta ? prev : delta));
      onMaxScrollChange?.(delta);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && viewportRef.current) ro.observe(viewportRef.current);
    if (ro && trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeClaim, claims.length, isMobile, isTablet, onMaxScrollChange]);

  const fallbackProgress = useSpring(0);
  const trackX = useTransform(scrollProgress || fallbackProgress, [0, 1], [0, -maxScrollX]);

  if (claims.length === 0) {
    return (
      <Cell colSpan={4} isMobile={isMobile} isTablet={isTablet}>
        <CellHeader
          label="Claims (0)"
          icon={BarChart2}
          accentColor="#FF551A"
        />
        <div style={{ padding: '20px 22px' }}>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '13px',
              color: 'rgba(255,255,255,0.45)',
            }}
          >
            No claims extracted from this source.
          </span>
        </div>
      </Cell>
    );
  }

  if (activeClaim) {
    const cfg = getVerdict(activeClaim);
    const Icon = cfg.icon;
    const claimText = activeClaim.claim_text ?? activeClaim.text ?? activeClaim.claim ?? '';
    const rationale =
      activeClaim.contextual_reasoning ??
      activeClaim.reasoning ??
      activeClaim.rationale ??
      activeClaim.explanation ??
      null;
    const sources = Array.isArray(activeClaim.related_sources)
      ? activeClaim.related_sources
      : Array.isArray(activeClaim.sources)
        ? activeClaim.sources
        : [];
    const ocrRef = activeClaim.ocr_reference || activeClaim.ocrRef || null;
    const transcriptRef = activeClaim.transcript_reference || activeClaim.transcriptRef || null;
    const rawConf =
      typeof activeClaim.confidence_score === 'number'
        ? activeClaim.confidence_score
        : typeof activeClaim.confidence === 'number'
          ? activeClaim.confidence
          : parseFloat(activeClaim.confidence_score || activeClaim.confidence);
    const confPct = Number.isFinite(rawConf)
      ? Math.round(rawConf <= 1 ? rawConf * 100 : rawConf)
      : null;
    const modality = activeClaim.detection_source ?? activeClaim.source ?? null;
    const hasPrev = selectedIndex > 0;
    const hasNext = selectedIndex < claims.length - 1;

    return (
      <motion.div
        key={`claim-detail-${activeClaim.id ?? selectedIndex}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%' }}
      >
        <Cell colSpan={4} isMobile={isMobile} isTablet={isTablet}>
          <CellHeader
            label={`Claim #${String(selectedIndex + 1).padStart(2, '0')} of ${claims.length}`}
            icon={BarChart2}
            accentColor={cfg.color}
            rightContent={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {claims.length > 1 && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <button
                      type="button"
                      disabled={!hasPrev}
                      onClick={() => hasPrev && onSelect(claims[selectedIndex - 1].id ?? selectedIndex - 1)}
                      aria-label="Previous claim"
                      style={{
                        padding: '4px 9px',
                        borderRadius: 999,
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: 'rgba(255,255,255,0.04)',
                        color: hasPrev ? '#FFFFFF' : 'rgba(255,255,255,0.25)',
                        fontFamily: "'Geist Mono', monospace",
                        fontSize: '11px',
                        cursor: hasPrev ? 'pointer' : 'default',
                      }}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={!hasNext}
                      onClick={() => hasNext && onSelect(claims[selectedIndex + 1].id ?? selectedIndex + 1)}
                      aria-label="Next claim"
                      style={{
                        padding: '4px 9px',
                        borderRadius: 999,
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: 'rgba(255,255,255,0.04)',
                        color: hasNext ? '#FFFFFF' : 'rgba(255,255,255,0.25)',
                        fontFamily: "'Geist Mono', monospace",
                        fontSize: '11px',
                        cursor: hasNext ? 'pointer' : 'default',
                      }}
                    >
                      →
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 12px',
                    borderRadius: 999,
                    border: '1px solid rgba(255,255,255,0.16)',
                    background: 'rgba(255,255,255,0.06)',
                    color: '#FFFFFF',
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '11.5px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <span>← All claims</span>
                </button>
              </div>
            }
          />

          <div
            style={{
              padding: isMobile ? '18px 18px' : '22px 24px',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1.05fr 0.95fr',
              gap: isMobile ? 16 : 22,
              alignItems: 'start',
            }}
          >
            {/* Left: Verdict, Claim, Reasoning, Grounding */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10.5px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: cfg.color,
                    background: cfg.bg,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: 999,
                    padding: '4px 11px',
                  }}
                >
                  <Icon size={11} strokeWidth={2.4} />
                  {cfg.label}
                </span>
                {confPct !== null && (
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.52)',
                    }}
                  >
                    {confPct}% confidence
                  </span>
                )}
                {modality && (
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.42)',
                    }}
                  >
                    · {modality}
                  </span>
                )}
              </div>

              <p
                style={{
                  margin: 0,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: isMobile ? '15.5px' : '16.5px',
                  fontWeight: 600,
                  lineHeight: 1.48,
                  color: '#FFFFFF',
                }}
              >
                {claimText}
              </p>

              {rationale && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '9.5px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: 'rgba(255,255,255,0.45)',
                      marginBottom: 6,
                    }}
                  >
                    Reasoning
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '13.5px',
                      lineHeight: 1.58,
                      color: 'rgba(255,255,255,0.82)',
                    }}
                  >
                    {rationale}
                  </p>
                </div>
              )}

              {(ocrRef || transcriptRef) && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(255, 85, 26, 0.05)',
                    border: '1px solid rgba(255, 85, 26, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '9.5px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#FF551A',
                    }}
                  >
                    {ocrRef ? 'On-Screen Grounding' : 'Spoken Grounding'}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '12.5px',
                      lineHeight: 1.5,
                      color: 'rgba(255,255,255,0.78)',
                    }}
                  >
                    {typeof (ocrRef || transcriptRef) === 'string'
                      ? ocrRef || transcriptRef
                      : JSON.stringify(ocrRef || transcriptRef)}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Sources */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: 'rgba(255,255,255,0.45)',
                }}
              >
                Sources ({sources.length})
              </div>

              {sources.length === 0 ? (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '13px',
                    color: 'rgba(255,255,255,0.45)',
                  }}
                >
                  No external citations attached to this claim.
                </div>
              ) : (
                <div
                  className="eden-orange-scrollbar"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    maxHeight: isMobile ? 'none' : 270,
                    overflowY: isMobile ? 'visible' : 'auto',
                    paddingRight: isMobile ? 0 : 4,
                  }}
                >
                  {sources.map((src, sIdx) => {
                    const url = typeof src === 'string' ? src : src?.url || src?.link || '';
                    const title =
                      typeof src === 'string'
                        ? src
                        : src?.title || src?.source || url || `Source ${sIdx + 1}`;
                    const snippet = typeof src === 'object' ? src?.snippet || src?.summary : null;
                    let host = '';
                    try {
                      if (url) host = new URL(url).hostname.replace(/^www\./, '');
                    } catch {
                      host = '';
                    }

                    return (
                      <a
                        key={sIdx}
                        href={url || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                          padding: '10px 12px',
                          borderRadius: 12,
                          border: '1px solid rgba(255,255,255,0.08)',
                          background: 'rgba(255,255,255,0.025)',
                          textDecoration: 'none',
                          transition: 'border-color 0.2s ease, background 0.2s ease',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                          <span
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: '13px',
                              fontWeight: 500,
                              color: '#FFFFFF',
                            }}
                          >
                            {title}
                          </span>
                          {host && (
                            <span
                              style={{
                                fontFamily: "'Geist Mono', monospace",
                                fontSize: '10px',
                                color: '#FF551A',
                                flexShrink: 0,
                              }}
                            >
                              {host} ↗
                            </span>
                          )}
                        </div>
                        {snippet && (
                          <span
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: '12px',
                              lineHeight: 1.45,
                              color: 'rgba(255,255,255,0.62)',
                            }}
                          >
                            {snippet}
                          </span>
                        )}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Cell>
      </motion.div>
    );
  }

  return (
    <div
      ref={viewportRef}
      style={{
        width: 'calc(100% + 48px)',
        minWidth: 0,
        overflow: 'hidden',
        margin: '-24px -24px -44px',
        padding: '24px 24px 44px',
      }}
    >
      <motion.div
        ref={trackRef}
        style={{
          display: 'flex',
          flexWrap: 'nowrap',
          gap: 22,
          width: claims.length === 1 ? '100%' : 'max-content',
          x: maxScrollX > 0 ? trackX : 0,
        }}
      >
        {claims.map((claim, i) => {
          const cfg = getVerdict(claim);
          const Icon = cfg.icon;
          const isSelected = claim.id === selectedId || i === selectedId;

          return (
            <motion.button
              key={claim.id ?? i}
              type="button"
              onClick={() => onSelect(isSelected ? null : claim.id ?? i)}
              whileHover={{ y: -6, scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
                padding: '26px 26px 24px',
                borderRadius: 20,
                border: isSelected
                  ? `1px solid ${cfg.color}`
                  : '1px solid rgba(255, 255, 255, 0.08)',
                background: isSelected
                  ? 'linear-gradient(180deg, #22201E 0%, #161514 100%)'
                  : 'linear-gradient(180deg, #1A1A1A 0%, #131313 100%)',
                boxShadow: isSelected
                  ? '0 22px 48px rgba(0, 0, 0, 0.55)'
                  : '0 10px 30px rgba(0, 0, 0, 0.3)',
                cursor: 'pointer',
                flex: claims.length === 1 ? '1 1 100%' : '0 0 auto',
                width: claims.length === 1 ? '100%' : isMobile ? 295 : 350,
                minHeight: 285,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10.5px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: cfg.color,
                    background: cfg.bg,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: 999,
                    padding: '4px 11px',
                  }}
                >
                  <Icon size={11} strokeWidth={2.4} />
                  {cfg.label}
                </span>
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '11.5px',
                    color: 'rgba(255,255,255,0.38)',
                  }}
                >
                  #{String(i + 1).padStart(2, '0')}
                </span>
              </div>

              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '16px',
                  fontWeight: 500,
                  lineHeight: 1.58,
                  color: '#FFFFFF',
                  flex: 1,
                }}
              >
                {claim.claim_text ?? claim.text ?? claim.claim ?? `Claim ${i + 1}`}
              </span>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '13px',
                  fontWeight: 500,
                  color: isSelected ? cfg.color : 'rgba(255,255,255,0.7)',
                  borderBottom: `1px solid ${isSelected ? cfg.color : 'rgba(255,255,255,0.22)'}`,
                  paddingBottom: 2,
                  width: 'fit-content',
                }}
              >
                <span>{isSelected ? 'Hide evidence' : 'Inspect evidence'}</span>
                <ArrowRight size={12} />
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ─── 5. Forensic Transcript Panel ────────────────────────────── */

function TranscriptPanel({
  transcript,
  selectedClaim,
  analysisType,
  mediaAssets,
  isMobile,
  isTablet,
  colSpan,
}) {
  const containerRef = useRef(null);
  const claimText = selectedClaim
    ? selectedClaim.claim_text ?? selectedClaim.text ?? selectedClaim.claim ?? ''
    : '';

  const lines = Array.isArray(transcript)
    ? transcript
    : typeof transcript === 'string'
      ? transcript.split('\n').filter(Boolean).map((t, i) => ({ text: t, timestamp: null, id: i }))
      : [];

  const isImageOrTextOnly =
    analysisType === 'TEXT' ||
    (mediaAssets?.some((a) => a.asset_type === 'IMAGE') &&
      !mediaAssets?.some((a) => a.asset_type === 'AUDIO' || a.asset_type === 'VIDEO'));

  const reason = isImageOrTextOnly
    ? 'No spoken audio in this media. Claims are checked from on-screen text and visuals.'
    : 'No spoken dialogue detected in this media.';

  useEffect(() => {
    if (!selectedClaim && containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [selectedClaim]);

  const effectiveColSpan = colSpan ?? (isMobile ? 1 : lines.length > 0 ? 2 : 1);

  return (
    <Cell colSpan={effectiveColSpan} isMobile={isMobile} isTablet={isTablet}>
      <CellHeader
        label="Spoken Words"
        icon={FileText}
        accentColor="#7CE87E"
        rightContent={
          lines.length === 0 ? (
            <span
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: '9.5px',
                color: 'rgba(255,255,255,0.45)',
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              NO AUDIO
            </span>
          ) : null
        }
      />
      <div
        ref={containerRef}
        className="custom-scrollbar"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: lines.length === 0 ? 'center' : 'flex-start',
          gap: 8,
          maxHeight: '280px',
          scrollbarWidth: 'thin',
        }}
      >
        {lines.length === 0 && (
          <div
            style={{
              padding: '14px 16px',
              background: '#121212',
              border: '1px solid rgba(255, 255, 255, 0.07)',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#FFFFFF',
              }}
            >
              No Speech Track Detected
            </div>
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '12px',
                color: 'rgba(255,255,255,0.52)',
                lineHeight: 1.55,
              }}
            >
              {reason}
            </div>
          </div>
        )}
        {lines.map((item, i) => {
          const text = typeof item === 'string' ? item : item.text;
          const ts = typeof item === 'string' ? null : item.timestamp;
          const isMatch = claimText && text && text.toLowerCase().includes(claimText.slice(0, 24).toLowerCase());

          return (
            <div
              key={i}
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '12.5px',
                lineHeight: 1.65,
                color: isMatch ? '#FFFFFF' : 'rgba(255, 255, 255, 0.72)',
                background: isMatch ? 'rgba(255, 85, 26, 0.12)' : 'transparent',
                borderLeft: isMatch ? '2px solid #FF551A' : '2px solid transparent',
                padding: '5px 10px',
                borderRadius: 6,
                display: 'flex',
                gap: 10,
              }}
            >
              {ts != null && (
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    color: '#FF551A',
                    fontSize: '11px',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  [{Math.floor(ts / 60)}:{String(Math.floor(ts % 60)).padStart(2, '0')}]
                </span>
              )}
              <span>{text}</span>
            </div>
          );
        })}
      </div>
    </Cell>
  );
}

/* ─── 6. Signal Distribution Cell ─────────────────────────────── */

function SignalDistribution({ claims, isMobile, isTablet, colSpan }) {
  const counts = claims.reduce((acc, c) => {
    const v = getVerdict(c);
    acc[v.label] = (acc[v.label] ?? 0) + 1;
    return acc;
  }, {});

  const CATEGORIES = [
    { label: 'Verified', cfg: VERDICT.verified, match: (l) => l === 'Verified' },
    { label: 'Plausible', cfg: VERDICT.plausible, match: (l) => l === 'Plausible' },
    { label: 'Unverified', cfg: VERDICT.unverified, match: (l) => l === 'Unverified' || l === 'Unverifiable' || l === 'Satire' },
    { label: 'Misleading', cfg: VERDICT.misleading, match: (l) => l === 'Misleading' },
    { label: 'False', cfg: VERDICT.false, match: (l) => l === 'False' || l === 'Likely False' || l === 'High Risk' },
  ];

  const rows = CATEGORIES.map(({ label, cfg, match }) => {
    const count = Object.entries(counts).reduce((sum, [l, c]) => (match(l) ? sum + c : sum), 0);
    return { label, count, cfg };
  });

  const max = Math.max(...rows.map((r) => r.count), 1);
  const effectiveColSpan = colSpan ?? (isMobile ? 1 : 1);
  const totalClaims = claims.length;

  return (
    <Cell colSpan={effectiveColSpan} isMobile={isMobile} isTablet={isTablet}>
      <CellHeader
        label="Verdict Breakdown"
        icon={BarChart2}
        accentColor="#BFA3FF"
        rightContent={
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10px',
              color: 'rgba(255,255,255,0.48)',
            }}
          >
            {totalClaims} {totalClaims === 1 ? 'CLAIM' : 'CLAIMS'}
          </span>
        }
      />
      <div
        style={{
          flex: 1,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        {rows.map(({ label, count, cfg }) => {
          const pct = totalClaims > 0 && count > 0 ? Math.round((count / totalClaims) * 100) : 0;
          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10.5px',
                    fontWeight: 600,
                    color: count > 0 ? cfg.color : 'rgba(255,255,255,0.4)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {count > 0 && effectiveColSpan > 1 && (
                    <span
                      style={{
                        fontFamily: "'Geist Mono', monospace",
                        fontSize: '10.5px',
                        color: 'rgba(255,255,255,0.45)',
                      }}
                    >
                      {pct}%
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '11px',
                      fontWeight: 600,
                      color: count > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.28)',
                    }}
                  >
                    {count}
                  </span>
                </div>
              </div>
              <div
                style={{
                  height: 4,
                  background: 'rgba(255, 255, 255, 0.07)',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: count / max }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                  style={{
                    height: '100%',
                    background: cfg.color,
                    borderRadius: 999,
                    transformOrigin: 'left',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Cell>
  );
}

/* ─── 7. OCR Provenance Cell ──────────────────────────────────── */

function ProvenancePanel({ ocrData, isMobile, isTablet, colSpan }) {
  let displayItems = [];
  if (Array.isArray(ocrData)) {
    displayItems = ocrData;
  } else if (ocrData?.frames_ocr?.length > 0) {
    displayItems = ocrData.frames_ocr.flatMap((frame) =>
      (frame.blocks || []).map((block) => ({
        ...block,
        timestamp: frame.timestamp_seconds,
      }))
    );
  } else if (Array.isArray(ocrData?.blocks) && ocrData.blocks.length > 0) {
    displayItems = ocrData.blocks;
  } else {
    const raw =
      typeof ocrData === 'string'
        ? ocrData
        : ocrData?.unified_transcript || ocrData?.ocr_text || ocrData?.text || '';
    if (raw) {
      displayItems = raw.split('\n').filter(Boolean).map((line) => ({ text: line }));
    }
  }

  const frameCount = Array.isArray(ocrData?.frames_ocr) ? ocrData.frames_ocr.length : 0;
  const headerBadge =
    frameCount > 0
      ? `${frameCount} ${frameCount === 1 ? 'FRAME' : 'FRAMES'} · ${displayItems.length} ${displayItems.length === 1 ? 'LINE' : 'LINES'}`
      : `${displayItems.length} ${displayItems.length === 1 ? 'LINE' : 'LINES'}`;

  return (
    <Cell colSpan={colSpan ?? 1} isMobile={isMobile} isTablet={isTablet} style={{ flex: 1, height: '100%' }}>
      <CellHeader
        label="On-Screen Text"
        icon={Eye}
        accentColor="#FF551A"
        rightContent={
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: displayItems.length > 0 ? '#FF551A' : '#888888',
              background: displayItems.length > 0 ? '#1F110B' : '#1A1A1A',
              borderRadius: 999,
              padding: '4px 10px',
            }}
          >
            {headerBadge}
          </span>
        }
      />
      <div
        className="eden-orange-scrollbar"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: '180px',
          maxHeight: '240px',
          justifyContent: displayItems.length === 0 ? 'center' : 'flex-start',
        }}
      >
        {displayItems.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              padding: '24px 20px',
              background: '#161616',
              borderRadius: 16,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: '#1F110B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FF551A',
              }}
            >
              <Eye size={18} strokeWidth={2} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                }}
              >
                No on-screen text detected
              </span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '12.5px',
                  color: '#9A9A9A',
                  lineHeight: 1.5,
                  maxWidth: 320,
                }}
              >
                No text overlays, captions, or baked-in headlines were found in this media.
              </span>
            </div>
          </div>
        ) : (
          displayItems.map((item, idx) => {
            const text = typeof item === 'string' ? item : item.text ?? item.content ?? '';
            const ts = typeof item === 'object' ? item.timestamp : null;
            if (!text) return null;
            return (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  background: '#161616',
                  borderRadius: 14,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '13.5px',
                  lineHeight: 1.55,
                  color: '#F5F5F5',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#FF551A',
                    background: '#1F110B',
                    borderRadius: 999,
                    padding: '2px 8px',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {ts != null ? `${Number(ts).toFixed(1)}s` : `#${String(idx + 1).padStart(2, '0')}`}
                </span>
                <span>{text}</span>
              </div>
            );
          })
        )}
      </div>
    </Cell>
  );
}

/* ─── Inline Claim Verification Dossier (Slides inside Risk Band) ─ */

const DOSSIER_VERDICT_META = {
  verified: {
    label: 'VERIFIED TRUE',
    sublabel: 'Corroborated by Supporting Evidence',
    color: '#22C55E',
  },
  plausible: {
    label: 'PLAUSIBLE',
    sublabel: 'Consistent with Domain Precedents',
    color: '#60A5FA',
  },
  unverified: {
    label: 'UNVERIFIED',
    sublabel: 'Insufficient Public Primary Grounding',
    color: '#FBBF24',
  },
  misleading: {
    label: 'MISLEADING',
    sublabel: 'Selective Context or Distorted Evidence',
    color: '#F59E0B',
  },
  false: {
    label: 'FALSE / DISPUTED',
    sublabel: 'Directly Contradicted by Factual Registries',
    color: '#FF551A',
  },
};

function normalizeDossierVerdict(raw = '') {
  const v = String(raw).toLowerCase().replace(/\s+/g, '_');
  if (v.includes('true') || v.includes('verified')) return 'verified';
  if (v.includes('plausible')) return 'plausible';
  if (v.includes('mislead')) return 'misleading';
  if (v.includes('false') || v.includes('risk') || v.includes('disputed')) return 'false';
  return 'unverified';
}

function InlineClaimDossier({ claims = [], onBack, isDark = false, isMobile = false }) {
  const [copiedId, setCopiedId] = useState(null);

  if (!claims || claims.length === 0) return null;

  const textColor = isDark ? '#FFFFFF' : '#111111';
  const mutedColor = isDark ? 'rgba(255, 255, 255, 0.68)' : 'rgba(17, 17, 17, 0.68)';
  const labelColor = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(17, 17, 17, 0.5)';
  const cardBg = isDark ? '#0D0D0D' : '#FFFFFF';
  const cardBorder = isDark ? '1px solid #1E1E1E' : '1px solid rgba(17, 17, 17, 0.10)';
  const cardShadow = isDark
    ? '0 24px 60px rgba(0, 0, 0, 0.5)'
    : '0 20px 50px rgba(17, 17, 17, 0.08)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#FF551A',
            }}
          >
            CLAIM VERIFICATION DOSSIER
          </span>
          <span
            style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '4px 10px',
              borderRadius: 999,
              background: '#111111',
              color: '#FFFFFF',
            }}
          >
            {claims.length} {claims.length === 1 ? 'CLAIM' : 'CLAIMS'}
          </span>
        </div>

        <button
          type="button"
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 999,
            background: '#111111',
            color: '#FFFFFF',
            border: '1px solid rgba(255,255,255,0.12)',
            fontFamily: "'Inter', sans-serif",
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ChevronLeft size={14} style={{ color: '#FF551A' }} />
          <span>Back to Risk Score</span>
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: 20,
          overflowX: 'auto',
          paddingBottom: 14,
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {claims.map((claim, idx) => {
          const rawVerdict = claim.classification_label ?? claim.verdict ?? claim.label ?? '';
          const verdictKey = normalizeDossierVerdict(rawVerdict);
          const cfg = DOSSIER_VERDICT_META[verdictKey] || DOSSIER_VERDICT_META.unverified;

          const rawConf =
            typeof claim.confidence_score === 'number'
              ? claim.confidence_score
              : typeof claim.confidence === 'number'
                ? claim.confidence
                : parseFloat(claim.confidence_score || claim.confidence) || 0.85;
          const confPct = Math.round(rawConf <= 1 ? rawConf * 100 : rawConf);
          const tierLabel =
            confPct >= 80 ? 'HIGH CERTAINTY' : confPct >= 50 ? 'MODERATE CONFIDENCE' : 'LOW / TENTATIVE';

          const claimText = claim.claim_text ?? claim.text ?? claim.claim ?? claim.content ?? '';
          const rationale =
            claim.contextual_reasoning ?? claim.reasoning ?? claim.rationale ?? claim.explanation ?? null;
          const sourceOrigin = (claim.detection_source ?? claim.source ?? 'OCR').toString().toUpperCase();
          const sources = Array.isArray(claim.related_sources)
            ? claim.related_sources
            : Array.isArray(claim.sources)
              ? claim.sources
              : [];

          const claimRefId = '#CLM-' + String(idx + 1).padStart(2, '0');
          const wordCount = claimText.split(/\s+/).filter(Boolean).length;
          const isCopied = copiedId === idx;

          return (
            <div
              key={claim.id ?? idx}
              style={{
                flex: '0 0 auto',
                width: isMobile ? '88%' : 'min(520px, 78vw)',
                scrollSnapAlign: 'start',
                background: cardBg,
                border: cardBorder,
                borderRadius: 20,
                padding: '22px 24px',
                boxShadow: cardShadow,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '12px',
                      fontWeight: 700,
                      color: textColor,
                    }}
                  >
                    {claimRefId}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: cfg.color,
                    }}
                  >
                    {cfg.label}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    color: labelColor,
                  }}
                >
                  ORIGIN: {sourceOrigin} · {confPct}% ({tierLabel})
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span
                    style={{
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '10px',
                      fontWeight: 600,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: labelColor,
                    }}
                  >
                    EXTRACTED CLAIM STATEMENT
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!claimText) return;
                      navigator.clipboard?.writeText(claimText);
                      setCopiedId(idx);
                      setTimeout(() => setCopiedId(null), 1600);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: isDark ? '#141414' : '#F5F3EE',
                      border: cardBorder,
                      fontFamily: "'Geist Mono', monospace",
                      fontSize: '10px',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      color: isCopied ? '#22C55E' : mutedColor,
                      cursor: 'pointer',
                    }}
                  >
                    {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{isCopied ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: 1.45,
                    color: textColor,
                    paddingLeft: 14,
                    borderLeft: `3px solid ${cfg.color}`,
                  }}
                >
                  &ldquo;{claimText}&rdquo;
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10px',
                    letterSpacing: '0.08em',
                    color: labelColor,
                  }}
                >
                  <span>WORDS: {wordCount}</span>
                  <span>•</span>
                  <span>MODALITY: MULTI-MODAL EXTRACTION</span>
                </div>
              </div>

              {rationale && (
                <p
                  style={{
                    margin: 0,
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '13.5px',
                    lineHeight: 1.55,
                    color: isDark ? 'rgba(255, 255, 255, 0.82)' : '#262626',
                  }}
                >
                  {rationale}
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
                <span
                  style={{
                    fontFamily: "'Geist Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: labelColor,
                  }}
                >
                  NEWS ARTICLES &amp; CITATIONS ({sources.length})
                </span>

                {sources.length === 0 ? (
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '13px',
                      color: mutedColor,
                    }}
                  >
                    No external corroborating sources were returned for this statement.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sources.map((src, sIdx) => (
                      <a
                        key={sIdx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group transition-transform duration-150 hover:-translate-y-0.5"
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: isDark ? '#141414' : '#F5F3EE',
                          textDecoration: 'none',
                          color: textColor,
                        }}
                      >
                        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <div
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: '13px',
                              fontWeight: 600,
                              color: textColor,
                            }}
                          >
                            {src.title || src.url}
                          </div>
                          {src.snippet && (
                            <div
                              style={{
                                fontFamily: "'Inter', sans-serif",
                                fontSize: '12px',
                                lineHeight: 1.4,
                                color: mutedColor,
                              }}
                            >
                              {src.snippet}
                            </div>
                          )}
                        </div>
                        <ArrowUpRight size={14} style={{ color: '#FF551A', flexShrink: 0, marginTop: 2 }} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Alternating Editorial Section Band (Bitwip Tools Pattern) ──── */

function EditorialSectionBand({
  id,
  title,
  description,
  ctaLabel,
  onCta,
  specs = [],
  bottomSpec,
  anchorRows = [],
  card,
  cardWidth = null,
  activeView = 'default',
  altContent = null,
  reverse = false,
  theme = 'dark',
  isMobile = false,
  scrollContainerRef = null,
  stickyRunway = 0,
}) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    container: scrollContainerRef,
    offset: ['start 0.92', 'end 0.14'],
  });
  const { scrollYProgress: stickyScrollProgress } = useScroll({
    target: sectionRef,
    container: scrollContainerRef,
    offset: ['start start', 'end end'],
  });
  const smoothStickyProgress = useSpring(stickyScrollProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const rawWaveProgress = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0, 1, 1, 0]);
  const waveProgress = useSpring(rawWaveProgress, {
    stiffness: 65,
    damping: 22,
    mass: 1.1,
  });
  const waveClipPath = useTransform(waveProgress, (v) => `inset(-4px ${Math.max(0, (1 - v) * 100)}% -4px 0)`);

  const isDark = theme === 'dark';
  const bg = isDark ? '#050505' : '#F5F3EE';
  const textColor = isDark ? '#FFFFFF' : '#111111';
  const mutedColor = isDark ? 'rgba(255, 255, 255, 0.72)' : 'rgba(17, 17, 17, 0.72)';
  const labelColor = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(17, 17, 17, 0.48)';
  const hairline = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(17, 17, 17, 0.14)';
  const isSticky = stickyRunway > 0;
  const resolvedCard = typeof card === 'function' ? card({ scrollProgress: smoothStickyProgress }) : card;

  return (
    <section
      ref={sectionRef}
      id={id}
      data-band-theme={theme}
      className="no-print"
      style={{
        width: '100%',
        background: bg,
        color: textColor,
        padding: isSticky ? 0 : isMobile ? '48px 24px 56px' : '64px 48px 76px',
        minHeight: isSticky ? `calc(100dvh + ${stickyRunway}px)` : undefined,
        boxSizing: 'border-box',
        overflowX: 'clip',
      }}
    >
      <div
        style={
          isSticky
            ? {
                position: 'sticky',
                top: 0,
                minHeight: '100dvh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: isMobile ? '72px 24px 44px' : '84px 48px 48px',
                boxSizing: 'border-box',
              }
            : undefined
        }
      >
      <div style={{ maxWidth: 1320, margin: '0 auto', width: '100%' }}>
        <AnimatePresence mode="wait" initial={false}>
          {activeView === 'alt' && altContent ? (
            <motion.div
              key="alt"
              initial={{ opacity: 0, x: 72 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 72 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              {typeof altContent === 'function' ? altContent({ isDark }) : altContent}
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ opacity: 0, x: -72 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -72 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
        <h2
          style={{
            margin: 0,
            fontFamily: "'Unbounded', sans-serif",
            fontSize: isMobile ? '1.85rem' : '2.85rem',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            color: textColor,
          }}
        >
          <span style={{ position: 'relative', display: 'inline-block', paddingBottom: 4 }}>
            {title}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 120 10"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                left: 0,
                bottom: -4,
                width: '100%',
                height: 8,
                overflow: 'visible',
                pointerEvents: 'none',
                clipPath: waveClipPath,
              }}
            >
              <path
                d="M0 5 Q 7.5 0, 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5"
                fill="none"
                stroke={isDark ? '#FF551A' : '#111111'}
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </motion.svg>
          </span>{' '}
          <Starburst size={isMobile ? 14 : 18} color="#FF551A" className="ml-1 -translate-y-1" />
        </h2>

        <div
          style={{
            marginTop: isMobile ? 20 : 28,
            display: 'grid',
            gridTemplateColumns: isMobile
              ? '1fr'
              : cardWidth
              ? reverse
                ? `1fr ${cardWidth}`
                : `${cardWidth} 1fr`
              : reverse
              ? '0.92fr 1.08fr'
              : '1.08fr 0.92fr',
            gap: isMobile ? 24 : 40,
            alignItems: 'stretch',
          }}
        >
          <div style={{ order: isMobile ? 1 : reverse ? 2 : 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>{resolvedCard}</div>

          <div
            style={{
              order: isMobile ? 2 : reverse ? 1 : 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              gap: 22,
              minWidth: 0,
              position: 'relative',
            }}
          >
            {/* Soft blurred orbs behind glass cards for real frosted-glass refraction */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '-12% -6%',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            >
                    <div
                      style={{
                        position: 'absolute',
                        top: '28%',
                        left: '8%',
                        width: 220,
                        height: 220,
                        borderRadius: '50%',
                        background: isDark ? 'rgba(255, 85, 26, 0.16)' : 'rgba(255, 85, 26, 0.14)',
                        filter: 'blur(48px)',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '6%',
                        right: '10%',
                        width: 260,
                        height: 220,
                        borderRadius: '50%',
                        background: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(196, 182, 154, 0.55)',
                        filter: 'blur(48px)',
                      }}
                    />
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontFamily: "'Inter', sans-serif",
                      fontSize: isMobile ? '17px' : '19px',
                      lineHeight: 1.62,
                      fontWeight: 400,
                      color: isDark ? 'rgba(255, 255, 255, 0.82)' : '#262626',
                      maxWidth: 620,
                    }}
                  >
                    {description}
                  </p>

                  {ctaLabel && onCta && (
                    <motion.button
                      type="button"
                      onClick={onCta}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="group"
                      style={{
                        alignSelf: 'flex-start',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '6px 6px 6px 16px',
                        borderRadius: 999,
                        background: isDark ? '#FFFFFF' : '#111111',
                        border: 'none',
                        color: isDark ? '#111111' : '#FFFFFF',
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        position: 'relative',
                        zIndex: 1,
                        boxShadow: isDark
                          ? '0 4px 16px rgba(0, 0, 0, 0.35)'
                          : '0 4px 14px rgba(17, 17, 17, 0.12)',
                      }}
                    >
                      <span>{ctaLabel}</span>
                      <span
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: '#FF551A',
                          color: '#111111',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '13px',
                          fontWeight: 700,
                        }}
                      >
                        →
                      </span>
                    </motion.button>
                  )}

                  {(specs.length > 0 || bottomSpec || anchorRows.length > 0) && (
                    <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 18, position: 'relative', zIndex: 1 }}>
                      {specs.length > 0 && (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile || specs.length === 1 ? '1fr' : '1fr 1fr',
                            gap: 12,
                          }}
                        >
                          {specs.map((spec) => (
                            <div
                              key={spec.label}
                              className="transition-transform duration-150 hover:-translate-y-0.5"
                              style={{
                                padding: '15px 18px',
                                borderRadius: 16,
                                background: isDark
                                  ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)'
                                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.26) 100%)',
                                backdropFilter: 'blur(22px) saturate(190%)',
                                WebkitBackdropFilter: 'blur(22px) saturate(190%)',
                                border: isDark
                                  ? '1px solid rgba(255, 255, 255, 0.14)'
                                  : '1px solid rgba(255, 255, 255, 0.78)',
                                boxShadow: isDark
                                  ? 'inset 0 1px 1px rgba(255, 255, 255, 0.16), 0 10px 28px -6px rgba(0, 0, 0, 0.5)'
                                  : 'inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 1px rgba(17, 17, 17, 0.03), 0 10px 28px -6px rgba(17, 17, 17, 0.09)',
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: "'Geist Mono', monospace",
                                  fontSize: '10.5px',
                                  letterSpacing: '0.12em',
                                  textTransform: 'uppercase',
                                  color: labelColor,
                                  marginBottom: 5,
                                }}
                              >
                                {spec.label}
                              </div>
                              <div
                                style={{
                                  fontFamily: "'Inter', sans-serif",
                                  fontSize: '15px',
                                  lineHeight: 1.4,
                                  color: textColor,
                                  fontWeight: 600,
                                }}
                              >
                                {spec.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {bottomSpec && (
                        <div
                          style={{
                            paddingLeft: 14,
                            borderLeft: '2px solid #FF551A',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                          }}
                        >
                          <div
                            style={{
                              fontFamily: "'Geist Mono', monospace",
                              fontSize: '10.5px',
                              letterSpacing: '0.12em',
                              textTransform: 'uppercase',
                              color: labelColor,
                            }}
                          >
                            {bottomSpec.label}
                          </div>
                          <div
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: '14.5px',
                              lineHeight: 1.55,
                              color: mutedColor,
                            }}
                          >
                            {bottomSpec.value}
                          </div>
                        </div>
                      )}

                      {anchorRows.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 2 }}>
                          {anchorRows.map((row) => (
                            <button
                              key={row.label}
                              type="button"
                              onClick={() => {
                                const el = document.getElementById(row.targetId);
                                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className="group w-full text-left cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 14,
                                padding: '14px 18px',
                                borderRadius: 16,
                                background: isDark
                                  ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)'
                                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.58) 0%, rgba(255, 255, 255, 0.28) 100%)',
                                backdropFilter: 'blur(22px) saturate(190%)',
                                WebkitBackdropFilter: 'blur(22px) saturate(190%)',
                                border: isDark
                                  ? '1px solid rgba(255, 255, 255, 0.14)'
                                  : '1px solid rgba(255, 255, 255, 0.80)',
                                boxShadow: isDark
                                  ? 'inset 0 1px 1px rgba(255, 255, 255, 0.16), 0 10px 28px -6px rgba(0, 0, 0, 0.52)'
                                  : 'inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 1px rgba(17, 17, 17, 0.03), 0 10px 28px -6px rgba(17, 17, 17, 0.09)',
                                color: textColor,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                                <span
                                  style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: '10.5px',
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                    color: labelColor,
                                    padding: '4px 8px',
                                    width: 78,
                                    textAlign: 'center',
                                    borderRadius: 6,
                                    background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(17, 17, 17, 0.05)',
                                    flexShrink: 0,
                                  }}
                                >
                                  {row.label}
                                </span>
                                <span
                                  style={{
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '14.5px',
                                    fontWeight: 600,
                                    color: row.accentColor || textColor,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {row.value}
                                </span>
                              </div>
                              <span
                                className="inline-flex items-center justify-center transition-transform duration-200 group-hover:rotate-90"
                                style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: '50%',
                                  background: '#FF551A',
                                  fontFamily: "'Geist Mono', monospace",
                                  fontSize: '18px',
                                  fontWeight: 700,
                                  lineHeight: 1,
                                  color: '#111111',
                                  flexShrink: 0,
                                }}
                              >
                                →
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </section>
  );
}

/* ─── Adaptive Overlay Scrollbar (Light / Dark Aware) ───────────── */

function EditorialScrollbar({ scrollContainerRef }) {
  const [metrics, setMetrics] = useState({ top: 0, height: 0, visible: false, overDark: false });
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ startY: 0, startScrollTop: 0 });

  useEffect(() => {
    const el = scrollContainerRef?.current;
    if (!el) return;

    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight <= clientHeight + 2) {
        setMetrics((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const pad = 6;
      const trackH = Math.max(40, clientHeight - pad * 2);
      const thumbH = Math.max(44, (clientHeight / scrollHeight) * trackH);
      const maxScroll = Math.max(1, scrollHeight - clientHeight);
      const thumbTop = (scrollTop / maxScroll) * (trackH - thumbH);
      const thumbMidY = pad + thumbTop + thumbH / 2;

      let overDark = false;
      const bands = el.querySelectorAll('[data-band-theme]');
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= thumbMidY && rect.bottom > thumbMidY) {
          overDark = band.getAttribute('data-band-theme') === 'dark';
          break;
        }
      }

      setMetrics({ top: pad + thumbTop, height: thumbH, visible: true, overDark });
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);

    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [scrollContainerRef]);

  useEffect(() => {
    if (!dragging) return;
    const el = scrollContainerRef?.current;
    if (!el) return;

    const onMove = (e) => {
      const { scrollHeight, clientHeight } = el;
      const pad = 6;
      const trackH = Math.max(40, clientHeight - pad * 2);
      const thumbH = Math.max(44, (clientHeight / scrollHeight) * trackH);
      const maxThumbTravel = Math.max(1, trackH - thumbH);
      const maxScroll = Math.max(1, scrollHeight - clientHeight);
      const deltaY = e.clientY - dragRef.current.startY;
      el.scrollTop = dragRef.current.startScrollTop + (deltaY / maxThumbTravel) * maxScroll;
    };

    const onUp = () => setDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging, scrollContainerRef]);

  if (!metrics.visible) return null;

  const thumbColor = hovered || dragging ? '#FF551A' : metrics.overDark ? '#FFFFFF' : '#111111';

  return (
    <div
      className="no-print"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(e) => {
        const el = scrollContainerRef?.current;
        if (!el || e.target !== e.currentTarget) return;
        const { scrollHeight, clientHeight } = el;
        const pad = 6;
        const trackH = Math.max(40, clientHeight - pad * 2);
        const ratio = Math.max(0, Math.min(1, (e.clientY - pad) / trackH));
        el.scrollTo({ top: ratio * (scrollHeight - clientHeight), behavior: 'smooth' });
      }}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: 14,
        zIndex: 45,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          const el = scrollContainerRef?.current;
          if (!el) return;
          dragRef.current = { startY: e.clientY, startScrollTop: el.scrollTop };
          setDragging(true);
        }}
        style={{
          position: 'absolute',
          right: 4,
          top: metrics.top,
          width: hovered || dragging ? 7 : 5,
          height: metrics.height,
          borderRadius: 999,
          background: thumbColor,
          transition: 'background 0.2s ease, width 0.15s ease',
          cursor: dragging ? 'grabbing' : 'grab',
        }}
      />
    </div>
  );
}

/* ─── Main ReportDashboard Component ───────────────────────────── */

export default function ReportDashboard({ onReset, onOpenPalette }) {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 639px)');
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const [homeBriefOpen, setHomeBriefOpen] = useState(false);
  const [navOverDark, setNavOverDark] = useState(false);
  const homeBriefTimerRef = useRef(null);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (homeBriefTimerRef.current) clearTimeout(homeBriefTimerRef.current);
    };
  }, []);

  const openHomeBrief = () => {
    if (homeBriefTimerRef.current) {
      clearTimeout(homeBriefTimerRef.current);
      homeBriefTimerRef.current = null;
    }
    setHomeBriefOpen(true);
  };

  const closeHomeBriefSoon = () => {
    if (homeBriefTimerRef.current) clearTimeout(homeBriefTimerRef.current);
    homeBriefTimerRef.current = setTimeout(() => setHomeBriefOpen(false), 140);
  };
  const [jobData, setJobData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [inspectRiskClaims, setInspectRiskClaims] = useState(false);
  const [inspectedClaimIdx, setInspectedClaimIdx] = useState(0);
  const [claimsRunway, setClaimsRunway] = useState(0);

  useEffect(() => {
    if (!jobId) return;
    setLoading(true);
    getJob(jobId)
      .then(setJobData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [jobId]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100dvh',
          background: '#111111',
        }}
      >
        <motion.div
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: "'Geist Mono', monospace",
            fontSize: '12px',
            color: 'rgba(255,255,255,0.75)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <Starburst size={14} color="#FF551A" />
          <span>Assembling forensic dossier…</span>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          minHeight: '100dvh',
          background: '#111111',
        }}
      >
        <span style={{ fontFamily: "'Geist Mono', monospace", fontSize: '12px', color: '#FF551A' }}>
          Error loading dossier: {error}
        </span>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            background: '#FF551A',
            color: '#111111',
            fontWeight: 600,
            fontSize: '13px',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Return Home
        </button>
      </div>
    );
  }

  const reportData = jobData?.report?.report_data ?? {};
  const mergedData = { ...reportData, ...jobData };

  const claims = mergedData?.claims ?? reportData?.claims ?? [];
  const transcript = mergedData?.transcript_text ?? reportData?.transcript_text ?? jobData?.transcript_text ?? [];
  const ocrAsset = jobData?.media_assets?.find((a) => a.asset_type === 'OCR_RESULTS')?.metadata;
  const ocrResults =
    reportData?.ocr_results &&
      (reportData.ocr_results.frames_ocr?.length > 0 || reportData.ocr_results.unified_transcript)
      ? reportData.ocr_results
      : ocrAsset || mergedData?.ocr_results || null;
  const ocrText = reportData?.ocr_text || mergedData?.ocr_text || ocrAsset?.unified_transcript || mergedData?.ocr || [];

  const selectedClaim =
    selectedId !== null ? claims.find((c, i) => (c.id ?? i) === selectedId) ?? null : null;

  const { level: riskLevel } = calcRiskScore(claims);
  const instagramUrl = mergedData?.instagram_url ?? mergedData?.url ?? mergedData?.input_url ?? null;
  const sourceHost = (() => {
    if (!instagramUrl) return 'Local Upload';
    try {
      const raw = instagramUrl.startsWith('http') ? instagramUrl : `https://${instagramUrl}`;
      return new URL(raw).hostname.replace(/^www\./, '');
    } catch {
      return 'Media Source';
    }
  })();

  return (
    <div
      ref={scrollContainerRef}
      className="eden-report-scroll"
      onScroll={(e) => {
        const bands = e.currentTarget.querySelectorAll('[data-band-theme]');
        let overDark = false;
        for (const band of bands) {
          const rect = band.getBoundingClientRect();
          if (rect.top <= 36 && rect.bottom > 36) {
            overDark = band.getAttribute('data-band-theme') === 'dark';
            break;
          }
        }
        setNavOverDark(overDark);
      }}
      style={{
        height: '100dvh',
        width: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        background: '#FFFFFF',
        color: '#111111',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Adaptive overlay scrollbar */}
      <EditorialScrollbar scrollContainerRef={scrollContainerRef} />

      {/* ── Bitwip-Style Floating Header ── */}
      <header className="no-print contents">
        <button
          onClick={() => navigate('/')}
          className="fixed top-6 left-6 md:left-12 z-40 inline-flex items-baseline gap-0.5 font-extrabold tracking-[-0.04em] text-xl md:text-2xl leading-none cursor-pointer bg-transparent border-0 p-0 uppercase"
          style={{
            fontFamily: "'Unbounded', sans-serif",
            color: navOverDark ? '#FFFFFF' : '#111111',
            transition: 'color 0.2s ease',
          }}
        >
          <span>EDEN</span>
          <Starburst size={11} color={navOverDark ? '#FF551A' : '#3B7312'} className="translate-y-[1px]" />
        </button>

        <nav
          className="fixed top-5 right-6 md:right-12 z-40 flex items-center gap-3 md:gap-5 pl-4 md:pl-5 pr-1.5 py-1.5 rounded-full"
          style={{
            background: 'rgba(72, 72, 70, 0.78)',
            backdropFilter: 'blur(20px) saturate(160%)',
            WebkitBackdropFilter: 'blur(20px) saturate(160%)',
            border: 'none',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
          }}
        >
          {!isMobile && (
            <div
              className="relative"
              onMouseEnter={openHomeBrief}
              onMouseLeave={closeHomeBriefSoon}
            >
              <button
                onClick={() => {
                  if (homeBriefTimerRef.current) clearTimeout(homeBriefTimerRef.current);
                  setHomeBriefOpen(false);
                  navigate('/');
                }}
                className="px-1 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors bg-transparent border-0 cursor-pointer"
                style={{
                  color: homeBriefOpen ? '#FFFFFF' : 'rgba(255, 255, 255, 0.92)',
                  borderBottom: homeBriefOpen ? '1px solid rgba(255, 255, 255, 0.85)' : '1px solid transparent',
                }}
              >
                Home
              </button>

              <AnimatePresence>
                {homeBriefOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 16px)',
                      right: -140,
                      width: 430,
                      maxWidth: 'calc(100vw - 32px)',
                      background: '#090909',
                      border: '1px solid #1C1C1C',
                      borderRadius: 16,
                      boxShadow: '0 24px 60px rgba(0,0,0,0.85)',
                      zIndex: 300,
                      padding: '24px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1.2fr',
                      gap: 24,
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
                      <div>
                        <div
                          style={{
                            fontFamily: "'Geist Mono', monospace",
                            fontSize: 10,
                            letterSpacing: '0.14em',
                            textTransform: 'uppercase',
                            color: 'rgba(255, 255, 255, 0.42)',
                            marginBottom: 8,
                          }}
                        >
                          EDEN
                        </div>
                        <div
                          style={{
                            fontFamily: "'Unbounded', sans-serif",
                            fontSize: 15,
                            fontWeight: 600,
                            letterSpacing: '-0.02em',
                            lineHeight: 1.3,
                            color: '#FFFFFF',
                          }}
                        >
                          Start a check
                          <span style={{ color: '#FF551A', marginLeft: 4 }}>✳</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate('/')}
                        style={{
                          alignSelf: 'flex-start',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '0 0 4px 0',
                          background: 'transparent',
                          border: 'none',
                          borderBottom: '1px solid #2A2A2A',
                          color: '#FFFFFF',
                          fontFamily: "'Inter', sans-serif",
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        <span>Go to home</span>
                        <span style={{ fontSize: 13, color: '#FF551A' }}>→</span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {[
                        {
                          title: 'Home',
                          desc: 'Paste a link or upload media',
                          onClick: () => navigate('/'),
                          first: true,
                        },
                        {
                          title: 'Archive',
                          desc: 'Browse recent scans & dossiers',
                          onClick: () => navigate('/app'),
                        },
                      ].map((item) => (
                        <button
                          key={item.title}
                          onClick={item.onClick}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 3,
                            width: '100%',
                            padding: item.first ? '0 0 12px 0' : '12px 0 0 0',
                            background: 'transparent',
                            border: 'none',
                            borderTop: item.first ? 'none' : '1px solid #181818',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                          onMouseEnter={(e) => {
                            const t = e.currentTarget.querySelector('[data-title]');
                            if (t) t.style.color = '#FF551A';
                          }}
                          onMouseLeave={(e) => {
                            const t = e.currentTarget.querySelector('[data-title]');
                            if (t) t.style.color = '#FFFFFF';
                          }}
                        >
                          <span
                            data-title
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: 13.5,
                              fontWeight: 600,
                              letterSpacing: '-0.01em',
                              color: '#FFFFFF',
                              transition: 'color 0.15s ease',
                            }}
                          >
                            {item.title}
                          </span>
                          <span
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontSize: 11.5,
                              color: 'rgba(255, 255, 255, 0.44)',
                              lineHeight: 1.35,
                            }}
                          >
                            {item.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <ExportMenu jobId={jobData?.id ?? jobId} jobData={mergedData} />

          <button
            onClick={() => (onReset ? onReset() : navigate('/'))}
            className="group relative inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full text-[13px] font-semibold tracking-[-0.01em] text-[#111111] cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] border-0"
            style={{ background: '#FF551A' }}
          >
            <span>New Scan</span>
            <span className="w-7 h-7 rounded-full flex items-center justify-center bg-[#111111] text-white transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight size={13} strokeWidth={2.25} />
            </span>
          </button>
        </nav>
      </header>

      {/* ── Editorial Dossier Header ── */}
      <div
        className="no-print w-full mx-auto px-6 md:px-12 pt-28 pb-6"
        style={{ maxWidth: 1400, boxSizing: 'border-box' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            fontFamily: "'Geist Mono', monospace",
            fontSize: '11px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'rgba(17, 17, 17, 0.55)',
            marginBottom: 14,
          }}
        >
          <span style={{ color: '#111111', fontWeight: 600 }}>
            SCAN #{jobData?.id ?? jobId}
          </span>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#FF551A' }} />
          <span>{sourceHost}</span>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#FF551A' }} />
          <span style={{ color: RISK_LEVEL_COLOR[riskLevel?.toUpperCase()] ?? '#7CE87E' }}>
            {riskLevel} RISK
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 16,
            paddingBottom: 12,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: "'Unbounded', sans-serif",
              fontSize: isMobile ? '1.65rem' : '2.45rem',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
              color: '#111111',
            }}
          >
            Truth Breakdown{' '}
            <Starburst size={isMobile ? 16 : 22} color="#FF551A" className="ml-1 -translate-y-1" />
          </h1>
        </div>
      </div>

      {/* ── Alternating Editorial Sections ── */}
      {(() => {
        const rawTranscriptLines = Array.isArray(transcript)
          ? transcript
          : typeof transcript === 'string'
            ? transcript.split('\n').filter(Boolean)
            : [];
        const isTextOrImageOnly =
          mergedData?.analysis_type === 'TEXT' ||
          (mergedData?.media_assets?.some((a) => a.asset_type === 'IMAGE') &&
            !mergedData?.media_assets?.some((a) => a.asset_type === 'AUDIO' || a.asset_type === 'VIDEO'));
        const showTranscript = rawTranscriptLines.length > 0 || !isTextOrImageOnly;

        const { score, level } = calcRiskScore(claims);
        const verifiedCount = claims.filter((c) => {
          const v = getVerdict(c);
          return v.label === 'Verified' || v.label === 'Plausible';
        }).length;
        const trustRate = claims.length > 0 ? Math.round((verifiedCount / claims.length) * 100) : 100;
        const ocrCount = Array.isArray(ocrResults)
          ? ocrResults.length
          : ocrResults?.frames_ocr?.length || (ocrText ? 1 : 0);

        const sections = [
          {
            id: 'section-source',
            title: 'Source',
            description: `Pulled straight from ${sourceHost} — every frame, word, and sound preserved as it was found.`,
            ctaLabel: mergedData?.source_url ? `Open ${sourceHost}` : null,
            onCta: mergedData?.source_url
              ? () => window.open(mergedData.source_url, '_blank', 'noopener,noreferrer')
              : null,
            specs: [
              { label: 'ORIGIN', value: sourceHost },
              { label: 'FORMAT', value: isTextOrImageOnly ? 'Static visual / text' : 'Audio-visual media' },
            ],
            bottomSpec: {
              label: 'HOW IT IS USED',
              value: 'Every frame, caption, and spoken line in this source is cross-checked against independent evidence.',
            },
            anchorRows: [
              {
                label: 'VERDICT',
                value: `${level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : 'Low'} Risk · ${score}/100`,
                targetId: 'section-risk',
                accentColor: RISK_LEVEL_COLOR[level?.toUpperCase()] ?? '#FF551A',
              },
              {
                label: 'SUMMARY',
                value: `${trustRate}% Supported · Jump to Summary`,
                targetId: 'section-summary',
              },
              {
                label: 'CLAIMS',
                value: `${claims.length} ${claims.length === 1 ? 'Claim' : 'Claims'} Checked · Jump to Claims`,
                targetId: 'section-claims',
              },
            ],
            cardWidth: '380px',
            card: <MediaPreview jobData={mergedData} />,
          },
          {
            id: 'section-risk',
            title: 'Risk Score',
            description: `An overall ${level.toLowerCase()} risk rating (${score}/100) calculated from the severity and confidence of each checked claim.`,
            ctaLabel: null,
            onCta:
              claims.length > 0
                ? () => {
                  setInspectedClaimIdx(0);
                  setInspectRiskClaims(true);
                }
                : null,
            activeView: inspectRiskClaims ? 'alt' : 'default',
            altContent: ({ isDark: bandIsDark }) => (
              <InlineClaimDossier
                claims={claims}
                claimIndex={inspectedClaimIdx}
                onSelectIndex={setInspectedClaimIdx}
                onBack={() => setInspectRiskClaims(false)}
                isDark={bandIsDark}
                isMobile={isMobile || isTablet}
              />
            ),
            specs: [
              { label: 'RATING', value: `${score}/100 (${level})` },
              { label: 'CLAIMS CHECKED', value: `${claims.length} ${claims.length === 1 ? 'claim' : 'claims'}` },
            ],
            bottomSpec: {
              label: 'WHAT IT MEANS',
              value:
                score >= 70
                  ? 'Strong signs of false or misleading statements. Verify primary sources before sharing.'
                  : score >= 40
                    ? 'Mixed or unverified details found. Read the individual claim notes below.'
                    : 'Most statements align with available evidence with low distortion risk.',
            },
            card: <RiskScore claims={claims} riskExplanation={mergedData?.risk_explanation} />,
          },
          {
            id: 'section-summary',
            title: 'Summary',
            description:
              'A plain-language editorial brief pulling together the main takeaway, trust rate, and overall verdict across the entire post.',
            specs: [
              { label: 'TRUST RATE', value: `${trustRate}% supported` },
              { label: 'STATUS', value: level === 'HIGH' ? 'Disputed claims' : 'Reviewed' },
            ],
            bottomSpec: {
              label: 'EDITORIAL NOTE',
              value: 'Summaries condense multi-step evidence checks into a quick read without omitting key caveats.',
            },
            card: <IntelligenceSummary jobData={mergedData} claims={claims} />,
          },
          {
            id: 'section-claims',
            title: 'Claims',
            description:
              'Individual factual statements extracted from the post. Select any card to open its full evidence trail, sources, and reasoning.',
            ctaLabel: null,
            onCta: null,
            stickyRunway: claimsRunway,
            specs: [
              { label: 'EXTRACTED', value: `${claims.length} ${claims.length === 1 ? 'statement' : 'statements'}` },
              { label: 'INTERACTIVE', value: 'Click any claim for sources' },
            ],
            bottomSpec: {
              label: 'VERIFICATION STANDARD',
              value: 'Each claim is evaluated independently rather than judging the entire post by a single line.',
            },
            card: ({ scrollProgress }) => (
              <ClaimsStrip
                claims={claims}
                selectedId={selectedId}
                onSelect={setSelectedId}
                isMobile={isMobile}
                isTablet={isTablet}
                scrollProgress={scrollProgress}
                onMaxScrollChange={setClaimsRunway}
              />
            ),
          },
          ...(showTranscript
            ? [
              {
                id: 'section-spoken',
                title: 'Spoken Words',
                description:
                  'Time-synced speech from the video or audio track so you can see exactly when each checked statement was said.',
                specs: [
                  { label: 'LINES', value: `${rawTranscriptLines.length} segments` },
                  { label: 'SYNC', value: 'Linked to active claim' },
                ],
                card: (
                  <TranscriptPanel
                    transcript={transcript}
                    selectedClaim={selectedClaim}
                    analysisType={mergedData?.analysis_type}
                    mediaAssets={mergedData?.media_assets}
                    isMobile={isMobile}
                    isTablet={isTablet}
                  />
                ),
              },
            ]
            : []),
          {
            id: 'section-verdicts',
            title: 'Verdict Breakdown',
            description:
              'How all checked statements distribute across Verified, Mixed, Unverified, and False categories at a glance.',
            specs: [
              { label: 'TOTAL CHECKED', value: `${claims.length} ${claims.length === 1 ? 'claim' : 'claims'}` },
              { label: 'SUPPORTED', value: `${verifiedCount} of ${claims.length}` },
            ],
            bottomSpec: {
              label: 'WHY DISTRIBUTION MATTERS',
              value: 'Misleading posts often mix true facts with one false anchor claim—this breakdown exposes that ratio.',
            },
            card: <SignalDistribution claims={claims} isMobile={isMobile} isTablet={isTablet} />,
          },
          {
            id: 'section-ocr',
            title: 'On-Screen Text',
            description:
              'Headlines, captions, and text overlays read directly from the image or video frames to catch claims that never appear in speech.',
            specs: [
              {
                label: 'DETECTED',
                value: (() => {
                  const frameCount = Array.isArray(ocrResults?.frames_ocr) ? ocrResults.frames_ocr.length : 0;
                  if (frameCount > 0) {
                    return `${frameCount} ${frameCount === 1 ? 'frame' : 'frames'} · ${ocrCount} ${ocrCount === 1 ? 'line' : 'lines'}`;
                  }
                  return `${ocrCount} ${ocrCount === 1 ? 'text line' : 'text lines'}`;
                })(),
              },
              { label: 'COVERAGE', value: 'Overlays & headlines' },
            ],
            bottomSpec: {
              label: 'VISUAL CONTEXT',
              value: 'Text baked into screenshots and reels is extracted verbatim so nothing hidden in graphics is missed.',
            },
            card: (
              <ProvenancePanel
                ocrData={ocrResults || ocrText}
                isMobile={isMobile}
                isTablet={isTablet}
              />
            ),
          },
          {
            id: 'section-timeline',
            title: 'Check Timeline',
            description:
              'A transparent, step-by-step record of how our newsroom desk gathered the post, read its text, checked primary sources, and published this report.',
            specs: [
              { label: 'REPORT', value: `#${jobId}` },
              { label: 'STATUS', value: mergedData?.status || 'Completed' },
            ],
            bottomSpec: {
              label: 'EDITORIAL NOTE',
              value: 'Every stage of the review is logged so readers can trace how the final verdict was reached.',
            },
            card: (
              <Cell style={{ flex: 1, height: '100%' }}>
                <CellHeader label="Check Timeline" icon={Clock} accentColor="#FF551A" />
                <div style={{ padding: '22px 24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <ProcessingTimeline jobData={mergedData} />
                </div>
              </Cell>
            ),
          },
        ];

        return (
          <div>
            {sections.map((sec, idx) => (
              <EditorialSectionBand
                key={sec.id}
                {...sec}
                reverse={idx % 2 === 1}
                theme={idx % 2 === 0 ? 'dark' : 'light'}
                isMobile={isMobile || isTablet}
                scrollContainerRef={scrollContainerRef}
              />
            ))}
          </div>
        );
      })()}

      {/* Print Report Template */}
      <PrintReport
        jobData={mergedData}
        claims={claims}
        transcript={transcript}
        ocrData={ocrResults || ocrText}
      />
    </div>
  );
}
