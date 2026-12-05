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
