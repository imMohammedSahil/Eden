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
