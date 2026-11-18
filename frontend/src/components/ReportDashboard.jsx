/**
 * ReportDashboard.jsx
 * Eden Intelligence Platform — Forensic Analysis Dossier
 * Exact Fig. 2 Bento Grid Layout · Modern Obsidian & Electric Cyan Palette
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { getJob } from '../services/api';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  ExternalLink,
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
  Sparkles,
} from 'lucide-react';
import DetailDrawer from './DetailDrawer';
import ExportMenu from './ExportMenu';
import ProcessingTimeline from './ProcessingTimeline';
import PrintReport from './PrintReport';

/* ─── Classification & Threat Metadata ────────────────────────── */

const VERDICT = {
  false: {
    label: 'False',
    color: '#ff3b5c',
    bg: 'rgba(255, 59, 92, 0.09)',
    border: 'rgba(255, 59, 92, 0.3)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  likely_false: {
    label: 'Likely False',
    color: '#ff3b5c',
    bg: 'rgba(255, 59, 92, 0.09)',
    border: 'rgba(255, 59, 92, 0.3)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  high_risk: {
    label: 'High Risk',
    color: '#ff3b5c',
    bg: 'rgba(255, 59, 92, 0.09)',
    border: 'rgba(255, 59, 92, 0.3)',
    icon: ShieldAlert,
    weight: 1.0,
  },
  misleading: {
    label: 'Misleading',
    color: '#ff8c00',
    bg: 'rgba(255, 140, 0, 0.09)',
    border: 'rgba(255, 140, 0, 0.3)',
    icon: AlertTriangle,
    weight: 0.85,
  },
  misleading_context: {
    label: 'Misleading',
    color: '#ff8c00',
    bg: 'rgba(255, 140, 0, 0.09)',
    border: 'rgba(255, 140, 0, 0.3)',
    icon: AlertTriangle,
    weight: 0.85,
  },
  unverifiable: {
    label: 'Unverified',
    color: '#e8c84a',
    bg: 'rgba(232, 200, 74, 0.09)',
    border: 'rgba(232, 200, 74, 0.3)',
    icon: HelpCircle,
    weight: 0.4,
  },
  unverified: {
    label: 'Unverified',
    color: '#e8c84a',
    bg: 'rgba(232, 200, 74, 0.09)',
    border: 'rgba(232, 200, 74, 0.3)',
    icon: HelpCircle,
    weight: 0.4,
  },
  satire: {
    label: 'Satire',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.09)',
    border: 'rgba(168, 85, 247, 0.3)',
    icon: HelpCircle,
    weight: 0.2,
  },
  opinion_or_satire: {
    label: 'Satire',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.09)',
    border: 'rgba(168, 85, 247, 0.3)',
    icon: HelpCircle,
    weight: 0.2,
  },
  plausible: {
    label: 'Plausible',
    color: '#4ab8e8',
    bg: 'rgba(74, 184, 232, 0.09)',
    border: 'rgba(74, 184, 232, 0.3)',
    icon: HelpCircle,
    weight: 0.15,
  },
  verified: {
    label: 'Verified',
    color: '#3cb878',
    bg: 'rgba(60, 184, 120, 0.09)',
    border: 'rgba(60, 184, 120, 0.3)',
    icon: ShieldCheck,
    weight: 0.0,
  },
  true: {
    label: 'Verified',
    color: '#3cb878',
    bg: 'rgba(60, 184, 120, 0.09)',
    border: 'rgba(60, 184, 120, 0.3)',
    icon: ShieldCheck,
    weight: 0.0,
  },
  verified_likely_true: {
    label: 'Verified',
    color: '#3cb878',
    bg: 'rgba(60, 184, 120, 0.09)',
    border: 'rgba(60, 184, 120, 0.3)',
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
  return VERDICT[raw] ?? VERDICT.unverifiable;
}

function calcRiskScore(claims = []) {
  if (!claims.length) return { score: 0, level: 'low' };
  const total = claims.reduce((acc, c) => {
    const v = getVerdict(c);
    return acc + v.weight;
  }, 0);
  const score = Math.round((total / claims.length) * 100);
  const level = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';
  return { score, level };
}

const RISK_LEVEL_COLOR = {
  high: '#ff3b5c',
  medium: '#e8c84a',
  low: '#3cb878',
  unknown: '#8faec4',
};

/* ─── Stagger Animations ──────────────────────────────────────── */

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
};

/* ─── Bento Cell Wrappers ─────────────────────────────────────── */

function Cell({ children, style = {}, variants, colSpan, isMobile, isTablet, noInvert = false }) {
  const spanStyle = isMobile
    ? {}
    : colSpan
    ? isTablet && colSpan > 2
      ? { gridColumn: '1 / -1' }
      : { gridColumn: colSpan > 1 ? `span ${colSpan}` : undefined }
    : {};

  return (
    <motion.div
      variants={variants ?? staggerItem}
      className={`bento-inversion-cell ${noInvert ? 'no-invert' : ''}`}
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        ...spanStyle,
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

function CellHeader({ label, icon: Icon, rightContent }) {
  return (
    <div
      className="bento-header"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        borderBottom: '1px solid rgba(74, 184, 232, 0.18)',
        background: 'rgba(74, 184, 232, 0.04)',
        flexShrink: 0,
        transition: 'background 0.2s ease, border-color 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {Icon && <Icon size={12} strokeWidth={2.2} style={{ color: '#4ab8e8' }} />}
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
      className="invert-pill"
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: '9.5px',
        color: '#c4d8e8',
        background: 'rgba(0, 0, 0, 0.45)',
        border: '1px solid rgba(74, 184, 232, 0.28)',
        borderRadius: 4,
        padding: '2px 7px',
        letterSpacing: '0.04em',
        transition: 'all 0.2s ease',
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
    : 'Media';

  const sourceLabel = isUpload
    ? originalFile
      ? `Local Upload — ${originalFile}`
      : 'Local Upload'
    : instagramUrl?.replace(/^https?:\/\//, '').slice(0, 36) ?? '';

  const duration = jobData?.media_duration ?? jobData?.duration ?? null;
  const handle = jobData?.source_handle ?? jobData?.handle ?? null;
  const createdAt = jobData?.created_at ?? null;

  const formatDur = (s) => {
    if (!s) return null;
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <Cell>
      <CellHeader label="Media" icon={Film} />
      <div style={{ padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Media Preview Box */}
        <div
          className="invert-box"
          style={{
            width: '100%',
            height: '180px',
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(74, 184, 232, 0.2)',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            position: 'relative',
            transition: 'all 0.2s ease',
          }}
        >
          {mediaUrl ? (
            isVideo ? (
              <video
                src={mediaUrl}
                controls
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  borderRadius: 4,
                  display: 'block',
                }}
              />
            ) : isAudio ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <Mic size={28} style={{ color: '#4ab8e8' }} />
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', color: '#8faec4' }}>
                  Acoustic Stream Only
                </span>
                <audio src={mediaUrl} controls style={{ width: '180px', height: '28px' }} />
              </div>
            ) : (
              <img
                src={mediaUrl}
                alt="Media Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  borderRadius: 4,
                  display: 'block',
                }}
              />
            )
          ) : (
            <Film size={26} strokeWidth={1.5} style={{ color: 'rgba(74,184,232,0.4)' }} />
          )}
        </div>

        {/* Metadata row */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {handle && (
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', fontWeight: 700, color: '#4ab8e8' }}>
              {handle}
            </div>
          )}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Tag>{platform}</Tag>
            {duration && <Tag>{formatDur(duration)}</Tag>}
            {createdAt && <Tag>{new Date(createdAt).toLocaleDateString()}</Tag>}
          </div>
        </div>

        {/* Source link */}
        {isUpload ? (
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '9.5px',
              color: '#8faec4',
              marginTop: 'auto',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {sourceLabel}
          </div>
        ) : (
          instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '9.5px',
                color: '#4ab8e8',
                textDecoration: 'none',
                marginTop: 'auto',
              }}
            >
              <ExternalLink size={10} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {sourceLabel}…
              </span>
            </a>
          )
        )}
      </div>
    </Cell>
  );
}

/* ─── 2. Risk Score Gauge Cell ────────────────────────────────── */

function RiskScore({ claims, riskExplanation }) {
  const { score, level } = calcRiskScore(claims);
  const color = RISK_LEVEL_COLOR[level] ?? '#3cb878';

  const R = 44,
    cx = 64,
    cy = 64,
    strokeW = 6;
  const circ = Math.PI * R;
  const filled = (score / 100) * circ;

  return (
    <Cell>
      <CellHeader label="Risk Score" icon={ShieldAlert} />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          gap: 6,
        }}
      >
        {/* Semicircular SVG Gauge */}
        <svg width="132" height="74" viewBox="0 0 128 80" style={{ overflow: 'visible' }}>
          {/* Background Track */}
          <path
            d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeW}
            strokeLinecap="round"
          />
          {/* Animated Fill Arc */}
          <motion.path
            d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeW}
            strokeLinecap="round"
            strokeDasharray={`${circ}`}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - filled }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
          />
          {/* Centered numeric score */}
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="'IBM Plex Mono', monospace"
            fontSize="26"
            fontWeight="800"
            style={{ filter: `drop-shadow(0 0 10px ${color}66)` }}
          >
            {score}
          </text>
        </svg>

        {/* Risk level label */}
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '11px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            fontWeight: 800,
            color,
            textShadow: `0 0 10px ${color}55`,
          }}
        >
          {level} risk
        </div>

        {/* Claim count */}
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '10.5px',
            color: '#8faec4',
            letterSpacing: '0.04em',
          }}
        >
          {claims.length} claim{claims.length !== 1 ? 's' : ''} detected
        </div>

        {/* AI explanation snippet if provided */}
        {riskExplanation && (
          <div
            className="explanation-box"
            style={{
              marginTop: 10,
              padding: '8px 10px',
              background: 'rgba(74, 184, 232, 0.04)',
              borderLeft: `2px solid ${color}`,
              borderTop: '1px solid rgba(74, 184, 232, 0.15)',
              borderRight: '1px solid rgba(74, 184, 232, 0.15)',
              borderBottom: '1px solid rgba(74, 184, 232, 0.15)',
              borderRadius: 5,
              width: '100%',
              boxSizing: 'border-box',
              textAlign: 'left',
              transition: 'border-left-color 0.2s ease',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: '10.5px',
                lineHeight: 1.5,
                color: '#c4d8e8',
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {riskExplanation}
            </p>
          </div>
        )}
      </div>
    </Cell>
  );
}

/* ─── 3. Intelligence Summary Cell (2 Columns Span) ────────────── */

function IntelligenceSummary({ jobData, claims }) {
  const summary = jobData?.summary ?? jobData?.executive_summary ?? null;

  const autoSummary = claims.length
    ? `Analysis detected ${claims.length} verifiable claim${
        claims.length !== 1 ? 's' : ''
      } in this media. Review the forensic claims breakdown below for individual veracity ratings.`
    : 'No verifiable claims detected. Content contains mostly ambient audio, visual montages, or subjective opinion.';

  // Aggregate verdict breakdown counts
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
    return v.label === 'False' || v.label === 'Misleading';
  });

  return (
    <Cell colSpan={2}>
      <CellHeader
        label="Intelligence Summary"
        icon={HelpCircle}
        rightContent={
          hasUnverified ? (
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '9px',
                fontWeight: 800,
                color: '#ff3b5c',
                background: 'rgba(255, 59, 92, 0.1)',
                border: '1px solid rgba(255, 59, 92, 0.35)',
                borderRadius: 4,
                padding: '2px 8px',
                letterSpacing: '0.08em',
              }}
            >
              DISPUTED CLAIMS
            </span>
          ) : null
        }
      />
      <div
        style={{
          padding: '16px 20px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <p
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '13px',
            lineHeight: 1.85,
            color: '#e2edf8',
            letterSpacing: '0.02em',
            margin: 0,
          }}
        >
          {summary || autoSummary}
        </p>

        {/* Telemetry metrics bar filling empty space */}
        <div
          className="invert-box"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            padding: '10px 14px',
            background: 'rgba(74, 184, 232, 0.03)',
            border: '1px solid rgba(74, 184, 232, 0.15)',
            borderRadius: 6,
            marginTop: 'auto',
            transition: 'all 0.2s ease',
          }}
        >
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '8.5px', color: '#8faec4', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Claims Evaluated
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', fontWeight: 800, color: '#4ab8e8', marginTop: 2 }}>
              {claims.length}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '8.5px', color: '#8faec4', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Veracity Index
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', fontWeight: 800, color: verifiedRate >= 70 ? '#3cb878' : verifiedRate >= 40 ? '#e8c84a' : '#ff3b5c', marginTop: 2 }}>
              {verifiedRate}%
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '8.5px', color: '#8faec4', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Consistency
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
              {hasUnverified ? 'Disputed' : 'High Match'}
            </div>
          </div>
        </div>

        {/* Verdict Distribution Badges */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {Object.entries(verdictCounts).map(([label, count]) => {
            const entry = Object.values(VERDICT).find((v) => v.label === label) || VERDICT.unverifiable;
            return (
              <span
                key={label}
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '10.5px',
                  fontWeight: 700,
                  color: entry.color,
                  background: entry.bg,
                  border: `1px solid ${entry.border}`,
                  borderRadius: 5,
                  padding: '3px 10px',
                  letterSpacing: '0.06em',
                }}
              >
                {count} {label}
              </span>
            );
          })}
        </div>
      </div>
    </Cell>
  );
}

/* ─── 4. Claims Strip (Middle Full-Width Row) ──────────────────── */

function ClaimsStrip({ claims, selectedId, onSelect, isMobile, isTablet }) {
  return (
    <Cell colSpan={4} isMobile={isMobile} isTablet={isTablet}>
      <div
        className="bento-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          borderBottom: '1px solid rgba(74, 184, 232, 0.18)',
          background: 'rgba(74, 184, 232, 0.03)',
          flexShrink: 0,
          transition: 'background 0.2s ease, border-color 0.2s ease',
        }}
      >
        <BarChart2 size={12} strokeWidth={2.2} style={{ color: '#4ab8e8' }} />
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
          Claims
        </span>
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '10px',
            color: '#8faec4',
            opacity: 0.65,
            marginLeft: 2,
          }}
        >
          — click to investigate
        </span>
      </div>

      <div
        className="custom-scrollbar"
        style={{
          display: 'flex',
          gap: 10,
          padding: '14px 16px',
          overflowX: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(74, 184, 232, 0.35) rgba(0, 0, 0, 0.35)',
        }}
      >
        {claims.length === 0 && (
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '11px',
              color: '#8faec4',
            }}
          >
            No claims extracted.
          </span>
        )}

        {claims.map((claim, i) => {
          const cfg = getVerdict(claim);
          const Icon = cfg.icon;
          const isSelected = claim.id === selectedId || i === selectedId;

          return (
            <motion.button
              key={claim.id ?? i}
              onClick={() => onSelect(isSelected ? null : claim.id ?? i)}
              whileHover={{ scale: 1.025, borderColor: cfg.color }}
              whileTap={{ scale: 0.98 }}
              className="claim-btn glass-claim-pill"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 15px',
                borderRadius: 8,
                border: isSelected ? `1.5px solid ${cfg.color}` : '1px solid rgba(255, 255, 255, 0.18)',
                background: isSelected ? cfg.bg : 'rgba(0, 0, 0, 0.55)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                cursor: 'pointer',
                flexShrink: 0,
                maxWidth: '290px',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isSelected
                  ? `0 4px 20px ${cfg.color}44, inset 0 1px 1px rgba(255, 255, 255, 0.2)`
                  : '0 4px 16px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
              }}
            >
              {/* Left verdict strip */}
              <div
                style={{
                  width: 3,
                  height: 22,
                  borderRadius: 2,
                  background: cfg.color,
                  boxShadow: `0 0 8px ${cfg.color}`,
                  flexShrink: 0,
                }}
              />
              <Icon size={12} strokeWidth={2.4} className="claim-icon" style={{ color: cfg.color, stroke: cfg.color, flexShrink: 0 }} />
              <span
                className="claim-text"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#ffffff',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {claim.claim_text ?? claim.text ?? claim.claim ?? `Claim ${i + 1}`}
              </span>
            </motion.button>
          );
        })}
      </div>
    </Cell>
  );
}

/* ─── 5. Forensic Transcript Panel (Dynamic Column Span) ───────── */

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
    ? 'No acoustic stream detected (static image / silent visual track). Speech extraction via Whisper ASR bypassed; forensic text corroborated via OCR Provenance.'
    : 'No spoken dialogue or audible speech detected in this media stream.';

  useEffect(() => {
    if (!selectedClaim && containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [selectedClaim]);

  const effectiveColSpan = colSpan ?? (isMobile ? 1 : lines.length > 0 ? 2 : 1);

  return (
    <Cell colSpan={effectiveColSpan} isMobile={isMobile} isTablet={isTablet}>
      <CellHeader
        label="Transcript"
        icon={FileText}
        rightContent={
          lines.length === 0 ? (
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '9px',
                color: '#8faec4',
                padding: '2px 6px',
                borderRadius: 3,
                background: 'rgba(74, 184, 232, 0.08)',
                border: '1px solid rgba(74, 184, 232, 0.2)',
                letterSpacing: '0.04em',
              }}
            >
              SILENT / N/A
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
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: lines.length === 0 ? 'center' : 'flex-start',
          gap: 8,
          maxHeight: '260px',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(74, 184, 232, 0.35) rgba(0, 0, 0, 0.35)',
        }}
      >
        {lines.length === 0 && (
          <div
            className="invert-box"
            style={{
              padding: '12px 14px',
              background: 'rgba(74, 184, 232, 0.04)',
              border: '1px solid rgba(74, 184, 232, 0.18)',
              borderRadius: 6,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '11px',
                fontWeight: 700,
                color: '#4ab8e8',
                letterSpacing: '0.06em',
              }}
            >
              No Speech Track Detected
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '10px',
                color: '#8faec4',
                lineHeight: 1.5,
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
              className="transcript-line"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '11px',
                lineHeight: 1.6,
                color: isMatch ? '#ffffff' : '#c4d8e8',
                background: isMatch ? 'rgba(74, 184, 232, 0.12)' : 'transparent',
                borderLeft: isMatch ? '2px solid #4ab8e8' : '2px solid transparent',
                padding: '4px 8px',
                borderRadius: 3,
                display: 'flex',
                gap: 8,
                transition: 'border-left-color 0.2s ease',
              }}
            >
              {ts != null && (
                <span style={{ color: '#4ab8e8', fontSize: '10px', flexShrink: 0 }}>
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

/* ─── 6. Signal Distribution Cell (Dynamic Column Span) ──────── */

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
        label="Signal Distribution"
        icon={BarChart2}
        rightContent={
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '10px',
              color: '#8faec4',
              fontWeight: 600,
              letterSpacing: '0.04em',
            }}
          >
            {totalClaims} {totalClaims === 1 ? 'CLAIM' : 'CLAIMS'}
          </span>
        }
      />
      <div
        style={{
          flex: 1,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        {rows.map(({ label, count, cfg }) => {
          const pct = totalClaims > 0 && count > 0 ? Math.round((count / totalClaims) * 100) : 0;
          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '10px',
                    fontWeight: 700,
                    color: cfg.color,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {count > 0 && effectiveColSpan > 1 && (
                    <span
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '10px',
                        color: '#8faec4',
                        fontWeight: 600,
                      }}
                    >
                      {pct}%
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: '10px',
                      fontWeight: 700,
                      color: count > 0 ? '#ffffff' : '#5a788e',
                    }}
                  >
                    {count}
                  </span>
                </div>
              </div>
              <div
                className="signal-bar-track"
                style={{
                  height: 4,
                  background: 'rgba(255, 255, 255, 0.06)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'background 0.2s ease',
                }}
              >
                <motion.div
                  className="signal-bar-fill"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: count / max }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                  style={{
                    height: '100%',
                    background: cfg.color,
                    borderRadius: 2,
                    transformOrigin: 'left',
                    boxShadow: count > 0 ? `0 0 8px ${cfg.color}` : 'none',
                    transition: 'background 0.2s ease, box-shadow 0.2s ease',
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
    displayItems = raw.split('\n').filter(Boolean);
  }

  return (
    <Cell colSpan={colSpan ?? (isMobile ? 1 : 1)} isMobile={isMobile} isTablet={isTablet}>
      <CellHeader
        label="OCR · Provenance"
        icon={Eye}
        rightContent={
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '10px',
              color: '#8faec4',
              fontWeight: 600,
              letterSpacing: '0.04em',
            }}
          >
            {displayItems.length} {displayItems.length === 1 ? 'BLOCK' : 'BLOCKS'}
          </span>
        }
      />
      <div
        className="custom-scrollbar"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: displayItems.length === 0 ? 'center' : 'flex-start',
          gap: 8,
          maxHeight: '260px',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(74, 184, 232, 0.35) rgba(0, 0, 0, 0.35)',
        }}
      >
        {displayItems.length === 0 && (
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', color: '#8faec4', textAlign: 'center' }}>
            No on-screen text detected.
          </span>
        )}
        {displayItems.map((item, i) => {
          const text = typeof item === 'string' ? item : item.text;
          const conf = typeof item === 'string' ? null : item.confidence;
          const ts = typeof item === 'string' ? null : item.timestamp;

          return (
            <div
              key={i}
              className="invert-box"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                padding: '7px 10px',
                background: 'rgba(0, 0, 0, 0.45)',
                border: '1px solid rgba(74, 184, 232, 0.18)',
                borderRadius: 5,
                transition: 'background 0.2s ease, border-color 0.2s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {ts != null && (
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '9px', color: '#4ab8e8' }}>
                      [{Math.floor(ts / 60)}:{String(Math.floor(ts % 60)).padStart(2, '0')}]
                    </span>
                  )}
                  {conf != null && (
                    <span
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '9px',
                        color: conf > 0.8 ? '#3cb878' : '#e8c84a',
                        fontWeight: 700,
                      }}
                    >
                      {Math.round(conf * 100)}% confidence
                    </span>
                  )}
                </div>
              </div>
              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: '10.5px',
                  color: '#c4d8e8',
                  lineHeight: 1.4,
                }}
              >
                {text}
              </div>
            </div>
          );
        })}
      </div>
    </Cell>
  );
}

/* ─── Main Root Component ─────────────────────────────────────── */

export default function ReportDashboard({ onReset }) {
  const { id: jobId } = useParams();
  const isMobile = useMediaQuery('(max-width: 639px)');
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const [jobData, setJobData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: '60vh' }}>
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: '#4ab8e8' }}
        >
          Assembling forensic dossier…
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: '60vh' }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: '#ff3b5c' }}>
          Error loading dossier: {error}
        </span>
      </div>
    );
  }

  // Merge report_data into flat object
  const reportData = jobData?.report?.report_data ?? {};
  const mergedData = { ...reportData, ...jobData };

  const claims = mergedData?.claims ?? reportData?.claims ?? [];
  const transcript = mergedData?.transcript_text ?? reportData?.transcript_text ?? jobData?.transcript_text ?? [];
  const ocrAsset = jobData?.media_assets?.find((a) => a.asset_type === 'OCR_RESULTS')?.metadata;
  const ocrResults = (reportData?.ocr_results && (reportData.ocr_results.frames_ocr?.length > 0 || reportData.ocr_results.unified_transcript))
    ? reportData.ocr_results
    : ocrAsset || mergedData?.ocr_results || null;
  const ocrText = reportData?.ocr_text || mergedData?.ocr_text || ocrAsset?.unified_transcript || mergedData?.ocr || [];

  const selectedClaim =
    selectedId !== null ? claims.find((c, i) => (c.id ?? i) === selectedId) ?? null : null;

  return (
    <div
      style={{
        minHeight: '100%',
        width: '100%',
        background: '#000000',
        color: '#c4d8e8',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Click-outside overlay for claim drawer */}
      <AnimatePresence>
        {selectedClaim && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedId(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.65)',
              zIndex: 99,
              backdropFilter: 'blur(2px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Claim Detail Drawer */}
      <AnimatePresence>
        {selectedClaim && (
          <DetailDrawer
            key="drawer"
            claim={selectedClaim}
            claims={claims}
            selectedId={selectedId}
            onSelectClaim={(id) => setSelectedId(id)}
            jobData={mergedData}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>

      {/* Top Header Bar: Intelligence Report Label + Export Button */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px 8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div
            style={{
              width: 3,
              height: 12,
              background: '#4ab8e8',
              borderRadius: 1,
              boxShadow: '0 0 8px rgba(74,184,232,0.6)',
            }}
          />
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#4ab8e8',
              textShadow: '0 0 10px rgba(74,184,232,0.3)',
            }}
          >
            INTELLIGENCE REPORT · #{jobData?.id ?? jobId}
          </span>
        </div>
        <ExportMenu jobId={jobData?.id ?? jobId} jobData={mergedData} />
      </div>

      {/* ── Bento Grid matching Fig. 2 ── */}
      <motion.div
        className="no-print"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gridAutoRows: 'auto',
          gap: isMobile ? '12px' : '14px',
          padding: isMobile ? '12px 16px 20px' : '14px 24px 20px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Row 1: Media Preview · Risk Score · Intelligence Summary (2 cols) */}
        <MediaPreview jobData={mergedData} />
        <RiskScore claims={claims} riskExplanation={mergedData?.risk_explanation} />
        <IntelligenceSummary jobData={mergedData} claims={claims} />

        {/* Row 2: Claims Strip (Full Width) */}
        <ClaimsStrip
          claims={claims}
          selectedId={selectedId}
          onSelect={setSelectedId}
          isMobile={isMobile}
          isTablet={isTablet}
        />

        {/* Row 3: Transcript · Signal Distribution · OCR Provenance (Dynamic Grid Sizing) */}
        {(() => {
          const rawLines = Array.isArray(transcript)
            ? transcript
            : typeof transcript === 'string'
            ? transcript.split('\n').filter(Boolean)
            : [];
          const hasTranscript = rawLines.length > 0;

          const transcriptColSpan = isMobile ? 1 : hasTranscript ? 2 : 1;
          const signalColSpan = isMobile ? 1 : hasTranscript ? 1 : isTablet ? 1 : 2;
          const ocrColSpan = isMobile ? 1 : hasTranscript ? 1 : isTablet ? 2 : 1;

          return (
            <>
              <TranscriptPanel
                transcript={transcript}
                selectedClaim={selectedClaim}
                analysisType={mergedData?.analysis_type}
                mediaAssets={mergedData?.media_assets}
                isMobile={isMobile}
                isTablet={isTablet}
                colSpan={transcriptColSpan}
              />
              <SignalDistribution
                claims={claims}
                isMobile={isMobile}
                isTablet={isTablet}
                colSpan={signalColSpan}
              />
              <ProvenancePanel
                ocrData={ocrResults || ocrText}
                isMobile={isMobile}
                isTablet={isTablet}
                colSpan={ocrColSpan}
              />
            </>
          );
        })()}

        {/* Row 4: Processing Timeline (Collapsible / Bottom Audit Strip) */}
        <Cell colSpan={4} isMobile={isMobile} isTablet={isTablet}>
          <div
            style={{
              padding: '10px 16px',
              borderBottom: '1px solid rgba(74, 184, 232, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Clock size={11} strokeWidth={2.4} style={{ color: '#4ab8e8' }} />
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
              Pipeline Processing Timeline
            </span>
          </div>
          <div style={{ padding: '12px 16px' }}>
            <ProcessingTimeline jobData={mergedData} />
          </div>
        </Cell>
      </motion.div>

      {/* Print Report Template (Visible in @media print) */}
      <PrintReport
        jobData={mergedData}
        claims={claims}
        transcript={transcript}
        ocrData={ocrResults || ocrText}
      />
    </div>
  );
}
