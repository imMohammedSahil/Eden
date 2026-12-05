/**
 * ReportDashboard.jsx
 * Eden Intelligence Platform — Forensic Analysis Dossier
 * Bitwip-inspired Dark Editorial & Minimalist Dossier Aesthetic (#111111 + #FF551A)
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { AmbientSoundPill } from './AmbientSoundButton';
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
            height: mediaUrl && !isAudio ? 320 : undefined,
            minHeight: 220,
          }}
        >
          {mediaUrl ? (
            isVideo ? (
              <video
                src={mediaUrl}
                controls
                preload="metadata"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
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
                  height: '100%',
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
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: clampedScore / 100 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: '100%',
                transformOrigin: 'left',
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

function ClaimsStrip({ claims, isMobile, isTablet, scrollProgress = null, onMaxScrollChange = null }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [maxScrollX, setMaxScrollX] = useState(0);

  useEffect(() => {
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
  }, [claims.length, isMobile, isTablet, onMaxScrollChange]);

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
          const sources = Array.isArray(claim.related_sources)
            ? claim.related_sources
            : Array.isArray(claim.sources)
              ? claim.sources
              : [];
          const topSource = sources[0] ?? null;
          const sourceUrl =
            typeof topSource === 'string'
              ? topSource
              : topSource?.url || topSource?.link || null;

          const CardTag = sourceUrl ? motion.a : motion.div;
          const cardLinkProps = sourceUrl
            ? { href: sourceUrl, target: '_blank', rel: 'noopener noreferrer' }
            : {};

          return (
            <CardTag
              key={claim.id ?? i}
              {...cardLinkProps}
              whileHover={sourceUrl ? { y: -6, scale: 1.015 } : undefined}
              whileTap={sourceUrl ? { scale: 0.985 } : undefined}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
                padding: '26px 26px 24px',
                borderRadius: 20,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                background: 'linear-gradient(180deg, #1A1A1A 0%, #131313 100%)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                cursor: sourceUrl ? 'pointer' : 'default',
                flex: claims.length === 1 ? '1 1 100%' : '0 0 auto',
                width: claims.length === 1 ? '100%' : isMobile ? 295 : 350,
                minHeight: 285,
                textAlign: 'left',
                textDecoration: 'none',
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
