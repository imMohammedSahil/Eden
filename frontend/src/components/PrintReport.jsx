/**
 * PrintReport.jsx — Eden Truth Desk · Editorial Verification Report
 * Minimalist editorial dossier matching Eden's light editorial theme for A4 / PDF export.
 */
import React from 'react';
import { calcRiskScore } from '../services/riskScoring';
import { STAGE_LABELS, fmtMs, normalizeTimings } from './ProcessingTimeline';

const VERDICT_STYLES = {
    verified: {
        label: 'Verified',
        color: '#15803D',
        bg: '#F0FDF4',
        border: '#BBF7D0',
    },
    plausible: {
        label: 'Plausible',
        color: '#0369A1',
        bg: '#F0F9FF',
        border: '#BAE6FD',
    },
    unverifiable: {
        label: 'Unverified',
        color: '#854D0E',
        bg: '#FEFCE8',
        border: '#FDE68A',
    },
    misleading: {
        label: 'Misleading',
        color: '#FF551A',
        bg: '#FFF4EF',
        border: '#FDBA74',
    },
    false: {
        label: 'False',
        color: '#B91C1C',
        bg: '#FEF2F2',
        border: '#FECACA',
    },
};

function getVerdictInfo(claim = {}) {
    const raw = (
        claim.classification ??
        claim.classification_label ??
        claim.label ??
        'unverifiable'
    )
        .toString()
        .toLowerCase();

    if (raw.includes('true') || raw.includes('verified')) return VERDICT_STYLES.verified;
    if (raw.includes('plausible')) return VERDICT_STYLES.plausible;
    if (raw.includes('mislead')) return VERDICT_STYLES.misleading;
    if (raw.includes('false') || raw.includes('risk')) return VERDICT_STYLES.false;
    return VERDICT_STYLES.unverifiable;
}

function getFullUrl(url) {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
        return url;
    }
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    const mediaPath = cleanPath.startsWith('/media/') ? cleanPath : `/media${cleanPath}`;
    const apiHost = import.meta.env.VITE_API_BASE_URL
        ? import.meta.env.VITE_API_BASE_URL.replace('/api', '')
        : 'http://localhost:8000';
    return `${apiHost}${mediaPath}`;
}

function fmtTimestamp(seconds) {
    if (seconds == null || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${mins}:${secs}`;
}

function SectionHeading({ eyebrow, title, rightMeta }) {
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                borderBottom: '1px solid #0B0B0B',
                paddingBottom: 6,
                marginBottom: 14,
                breakInside: 'avoid',
                breakAfter: 'avoid',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span
                    style={{
                        fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                        fontSize: 9,
                        fontWeight: 600,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: '#FF551A',
                    }}
                >
                    {eyebrow}
                </span>
                <h2
                    style={{
                        margin: 0,
                        fontSize: 14,
                        fontWeight: 600,
                        letterSpacing: '-0.02em',
                        color: '#0B0B0B',
                    }}
                >
                    {title}
                </h2>
            </div>
            {rightMeta && (
                <span
                    style={{
                        fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                        fontSize: 8.5,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: '#78756E',
                    }}
                >
                    {rightMeta}
                </span>
            )}
        </div>
    );
}

export default function PrintReport({ jobData, claims = [], transcript, ocrData }) {
    const data = { ...(jobData?.report?.report_data ?? {}), ...jobData };

    const jobId = data?.id ?? '00';
    const isUpload = Boolean(data?.is_upload);
    const instagramUrl = data?.instagram_url || data?.url || data?.source_url || '';
    const originalFile = data?.original_filename || '';
    const targetUrl = isUpload
        ? originalFile || 'Local Media Upload'
        : instagramUrl || originalFile || 'Direct Media Submission';

    const platform = isUpload
        ? 'Local Upload'
        : instagramUrl.includes('instagram')
            ? 'Instagram'
            : instagramUrl.includes('tiktok')
                ? 'TikTok'
                : instagramUrl.includes('youtube')
                    ? 'YouTube'
                    : 'Web Media';

    const dateStr = data?.created_at
        ? new Date(data.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          })
        : new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          });

    // Media preview image resolution (image upload or extracted video frame thumbnail)
    const assets = Array.isArray(data?.media_assets) ? data.media_assets : [];
    const imageAsset = assets.find((a) => a.asset_type === 'IMAGE');
    const frameAsset = assets.find((a) => a.asset_type === 'FRAME');
    const videoAsset = assets.find((a) => a.asset_type === 'VIDEO');
    const audioAsset = assets.find((a) => a.asset_type === 'AUDIO');

    const rawPreviewUrl =
        imageAsset?.file_url ??
        frameAsset?.metadata?.frames?.[0]?.thumbnail_url ??
        data?.thumbnail_url ??
        null;
    const previewImageUrl = getFullUrl(rawPreviewUrl);
    const isAudioOnly = Boolean(audioAsset) && !videoAsset && !imageAsset && !previewImageUrl;

    // Risk score & veracity
    const rawScore = data?.overall_risk_score ?? data?.risk_score ?? data?.riskScore ?? null;
    const { score: scorePct, level } = calcRiskScore(claims, rawScore);
    const riskColor =
        level === 'Low' ? '#15803D' : level === 'Medium' ? '#B45309' : '#DC2626';

    const verifiedCount = claims.filter((c) => {
        const raw = (c.classification ?? c.classification_label ?? c.label ?? '')
            .toString()
            .toLowerCase();
        return raw.includes('true') || raw.includes('verified') || raw.includes('plausible');
    }).length;
    const veracityPct =
        claims.length > 0 ? Math.round((verifiedCount / claims.length) * 100) : 100;

    const summary =
        data?.summary ??
        data?.executive_summary ??
        data?.intelligence_summary ??
        'Automated editorial verification evaluated the submitted media, extracted on-screen text and speech, and cross-referenced claims against primary sources.';

    const riskExplanation = data?.risk_explanation ?? null;

    // Classification distribution
    const counts = claims.reduce((acc, c) => {
        const v = getVerdictInfo(c).label;
        acc[v] = (acc[v] ?? 0) + 1;
        return acc;
    }, {});

    const CATEGORIES = ['Verified', 'Plausible', 'Unverified', 'Misleading', 'False'];

    // OCR blocks
    const structuredFrames = ocrData?.frames_ocr ?? [];
    let ocrBlocks = [];
    if (structuredFrames.length > 0) {
        ocrBlocks = structuredFrames.flatMap((f) =>
            (f.blocks || []).map((b) => ({ ...b, ts: f.timestamp_seconds }))
        );
    } else {
        const rawOcr = typeof ocrData === 'string' ? ocrData : ocrData?.unified_transcript ?? '';
        if (rawOcr.trim()) {
            ocrBlocks = rawOcr
                .split('\n')
                .filter(Boolean)
                .map((text) => ({ text, confidence: null, ts: null }));
        }
    }

    // Transcript segments (ASR)
    let transcriptSegments = [];
    if (Array.isArray(transcript)) {
        transcriptSegments = transcript;
    } else if (typeof transcript === 'object' && transcript !== null) {
        transcriptSegments = transcript.segments || [];
    } else if (typeof transcript === 'string' && transcript.trim()) {
        transcriptSegments = [{ text: transcript, start: 0, end: 0 }];
    }

    const detectedModalities =
        data?.analysis_type === 'AUDIO' || transcriptSegments.length > 0
            ? 'Visual OCR · Speech ASR'
            : 'Visual OCR';

    // Check Timeline
    const timings = normalizeTimings(data);
    const totalMs = timings ? timings.reduce((a, t) => a + t.duration_ms, 0) : 0;

    return (
        <div
            className="print-only-report"
            style={{
                background: '#FFFFFF',
                color: '#0B0B0B',
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                fontSize: 10.5,
                lineHeight: 1.6,
                boxSizing: 'border-box',
                position: 'relative',
            }}
        >
            {/* ── 1. Editorial Masthead ── */}
            <header
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #E4E2DD',
                    paddingBottom: 10,
                    marginBottom: 20,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                        style={{
                            fontWeight: 700,
                            fontSize: 15,
                            letterSpacing: '-0.03em',
                            color: '#0B0B0B',
                        }}
                    >
                        EDEN<span style={{ color: '#FF551A' }}>*</span>
                    </span>
                    <span
                        style={{
                            fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                            fontSize: 8.5,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: '#78756E',
                        }}
                    >
                        Truth Desk · Verification Report
                    </span>
                </div>
                <div
                    style={{
                        fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                        fontSize: 8.5,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: '#78756E',
                    }}
                >
                    Report #{jobId} · {dateStr}
                </div>
            </header>

            {/* ── 2. Editorial Title & Source Line ── */}
            <div style={{ marginBottom: 20 }}>
                <h1
                    style={{
                        margin: '0 0 6px 0',
                        fontSize: 22,
                        fontWeight: 600,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.15,
                        color: '#0B0B0B',
                    }}
                >
                    Fact-Check &amp; Risk Analysis
                </h1>
                <div
                    style={{
                        fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                        fontSize: 9,
                        color: '#78756E',
                        wordBreak: 'break-all',
                    }}
                >
                    <span style={{ color: '#FF551A', fontWeight: 600 }}>{platform.toUpperCase()}</span>
                    {' · '}
                    <span style={{ color: '#0B0B0B' }}>{targetUrl}</span>
                </div>
            </div>

            {/* ── 3. Hero Split: Media Image + Editorial Summary & Key Metrics ── */}
            <section
                style={{
                    display: 'grid',
                    gridTemplateColumns: previewImageUrl || isAudioOnly ? '195px 1fr' : '1fr',
                    gap: 20,
                    alignItems: 'stretch',
                    marginBottom: 24,
                    breakInside: 'avoid',
                }}
            >
                {(previewImageUrl || isAudioOnly) && (
                    <div
                        style={{
                            border: '1px solid #E4E2DD',
                            background: '#F5F4F1',
                            padding: 8,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                        }}
                    >
                        {previewImageUrl ? (
                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: '#0B0B0B',
                                    overflow: 'hidden',
                                }}
                            >
                                <img
                                    src={previewImageUrl}
                                    alt="Submitted media"
                                    style={{
                                        width: '100%',
                                        height: 'auto',
                                        maxHeight: 220,
                                        objectFit: 'contain',
                                        display: 'block',
                                    }}
                                />
                            </div>
                        ) : (
                            <div
                                style={{
                                    flex: 1,
                                    minHeight: 120,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 9,
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    color: '#78756E',
                                }}
                            >
                                Audio Track
                            </div>
                        )}
                        <div
                            style={{
                                marginTop: 6,
                                fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                                fontSize: 8,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                color: '#78756E',
                                display: 'flex',
                                justifyContent: 'space-between',
                            }}
                        >
                            <span>Source Media</span>
                            <span>{platform}</span>
                        </div>
                    </div>
                )}

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 14,
                    }}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <div
                                style={{
                                    fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                                    fontSize: 8.5,
                                    fontWeight: 600,
                                    letterSpacing: '0.12em',
                                    textTransform: 'uppercase',
                                    color: '#FF551A',
                                    marginBottom: 4,
                                }}
                            >
                                Editorial Summary
                            </div>
                            <p style={{ margin: 0, fontSize: 10.5, lineHeight: 1.65, color: '#272623' }}>
                                {summary}
                            </p>
                        </div>

                        {riskExplanation && (
                            <div
                                style={{
                                    borderLeft: '2px solid #FF551A',
                                    paddingLeft: 10,
                                    fontSize: 10,
                                    lineHeight: 1.55,
                                    color: '#4A4843',
                                }}
                            >
                                <strong style={{ color: '#0B0B0B' }}>Risk Assessment: </strong>
                                {riskExplanation}
                            </div>
                        )}
                    </div>

                    {/* Minimalist 4-Metric Strip */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            borderTop: '1px solid #E4E2DD',
                            borderBottom: '1px solid #E4E2DD',
                            padding: '10px 0',
                            gap: 10,
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 8,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: '#78756E',
                                    marginBottom: 2,
                                }}
                            >
                                Risk Score
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: riskColor }}>
                                {scorePct}/100 · {level}
                            </div>
                        </div>

                        <div>
                            <div
                                style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 8,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: '#78756E',
                                    marginBottom: 2,
                                }}
                            >
                                Supported
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#0B0B0B' }}>
                                {veracityPct}% ({verifiedCount}/{claims.length})
                            </div>
                        </div>

                        <div>
                            <div
                                style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 8,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: '#78756E',
                                    marginBottom: 2,
                                }}
                            >
                                Claims Checked
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#0B0B0B' }}>
                                {claims.length}
                            </div>
                        </div>

                        <div>
                            <div
                                style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 8,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: '#78756E',
                                    marginBottom: 2,
                                }}
                            >
                                Modalities
                            </div>
                            <div style={{ fontSize: 11, fontWeight: 600, color: '#0B0B0B' }}>
                                {detectedModalities}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 4. Verdict Breakdown ── */}
            <section style={{ marginBottom: 24, breakInside: 'avoid' }}>
                <SectionHeading
                    eyebrow="01"
                    title="Verdict Breakdown"
                    rightMeta={`${claims.length} ${claims.length === 1 ? 'claim' : 'claims'} total`}
                />
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, 1fr)',
                        gap: 8,
                    }}
                >
                    {CATEGORIES.map((cat) => {
                        const count = counts[cat] ?? 0;
                        const vCfg =
                            Object.values(VERDICT_STYLES).find((v) => v.label === cat) ||
                            VERDICT_STYLES.unverifiable;
                        const pct = claims.length > 0 ? Math.round((count / claims.length) * 100) : 0;

                        return (
                            <div
                                key={cat}
                                style={{
                                    border: `1px solid ${count > 0 ? vCfg.border : '#E4E2DD'}`,
                                    background: count > 0 ? vCfg.bg : '#FAFAF8',
                                    padding: '8px 10px',
                                }}
                            >
                                <div
                                    style={{
                                        fontFamily: "'Geist Mono', monospace",
                                        fontSize: 8,
                                        fontWeight: 600,
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        color: count > 0 ? vCfg.color : '#9C9890',
                                        marginBottom: 3,
                                    }}
                                >
                                    {cat}
                                </div>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'baseline',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: 15,
                                            fontWeight: 700,
                                            color: count > 0 ? vCfg.color : '#9C9890',
                                        }}
                                    >
                                        {count}
                                    </span>
                                    <span
                                        style={{
                                            fontFamily: "'Geist Mono', monospace",
                                            fontSize: 8.5,
                                            color: '#78756E',
                                        }}
                                    >
                                        {pct}%
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── 5. Claims & Verification ── */}
            <section style={{ marginBottom: 24 }}>
                <SectionHeading
                    eyebrow="02"
                    title="Claims &amp; Evidence"
                    rightMeta={`${claims.length} extracted`}
                />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {claims.map((claim, idx) => {
                        const vInfo = getVerdictInfo(claim);
                        const statement = claim.claim_text ?? claim.text ?? claim.claim ?? '';
                        const reasoning =
                            claim.contextual_reasoning ?? claim.reasoning ?? claim.rationale ?? null;
                        const conf =
                            claim.confidence_score != null
                                ? Math.round(claim.confidence_score * 100)
                                : null;
                        const sources = Array.isArray(claim.related_sources)
                            ? claim.related_sources
                            : [];

                        return (
                            <article
                                key={idx}
                                style={{
                                    border: '1px solid #E4E2DD',
                                    borderLeft: `3px solid ${vInfo.color}`,
                                    padding: '10px 14px',
                                    background: '#FFFFFF',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 6,
                                        breakAfter: 'avoid',
                                    }}
                                >
                                    <span
                                        style={{
                                            fontFamily: "'Geist Mono', monospace",
                                            fontSize: 8.5,
                                            fontWeight: 600,
                                            letterSpacing: '0.1em',
                                            color: '#78756E',
                                        }}
                                    >
                                        CLAIM {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {conf != null && (
                                            <span
                                                style={{
                                                    fontFamily: "'Geist Mono', monospace",
                                                    fontSize: 8.5,
                                                    color: '#78756E',
                                                }}
                                            >
                                                {conf}% confidence
                                            </span>
                                        )}
                                        <span
                                            style={{
                                                fontFamily: "'Geist Mono', monospace",
                                                fontSize: 8,
                                                fontWeight: 700,
                                                letterSpacing: '0.08em',
                                                textTransform: 'uppercase',
                                                padding: '2px 7px',
                                                background: vInfo.bg,
                                                color: vInfo.color,
                                                border: `1px solid ${vInfo.border}`,
                                            }}
                                        >
                                            {vInfo.label}
                                        </span>
                                    </div>
                                </div>

                                <div
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: '#0B0B0B',
                                        lineHeight: 1.5,
                                        marginBottom: reasoning ? 6 : 0,
                                    }}
                                >
                                    &ldquo;{statement}&rdquo;
                                </div>

                                {reasoning && (
                                    <div
                                        style={{
                                            fontSize: 9.8,
                                            color: '#3D3B37',
                                            lineHeight: 1.55,
                                            background: '#F9F8F6',
                                            padding: '7px 10px',
                                            marginBottom: sources.length > 0 ? 8 : 0,
                                        }}
                                    >
                                        {reasoning}
                                    </div>
                                )}

                                {sources.length > 0 && (
                                    <div
                                        style={{
                                            borderTop: '1px solid #EFECE6',
                                            paddingTop: 6,
                                            marginTop: 4,
                                        }}
                                    >
                                        <div
                                            style={{
                                                fontFamily: "'Geist Mono', monospace",
                                                fontSize: 8,
                                                letterSpacing: '0.08em',
                                                textTransform: 'uppercase',
                                                color: '#78756E',
                                                marginBottom: 6,
                                            }}
                                        >
                                            Sources ({sources.length})
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            {sources.map((src, sIdx) => (
                                                <div
                                                    key={sIdx}
                                                    style={{
                                                        fontSize: 8.8,
                                                        lineHeight: 1.5,
                                                        color: '#4A4843',
                                                        overflowWrap: 'anywhere',
                                                        breakInside: 'avoid',
                                                    }}
                                                >
                                                    <div style={{ fontWeight: 600, color: '#0B0B0B' }}>
                                                        {src.title || src.url}
                                                    </div>
                                                    {src.url && src.title && (
                                                        <div
                                                            style={{
                                                                fontFamily: "'Geist Mono', monospace",
                                                                fontSize: 8,
                                                                color: '#78756E',
                                                                marginTop: 1,
                                                                marginBottom: src.snippet ? 3 : 0,
                                                            }}
                                                        >
                                                            {src.url}
                                                        </div>
                                                    )}
                                                    {src.snippet && (
                                                        <div style={{ color: '#66635C', marginTop: 2 }}>
                                                            {src.snippet}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* ── 6. Spoken Words (Transcript) ── */}
            {transcriptSegments.length > 0 && (
                <section style={{ marginBottom: 24 }}>
                    <SectionHeading
                        eyebrow="03"
                        title="Spoken Words"
                        rightMeta={`${transcriptSegments.length} segments`}
                    />
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
                            background: '#FAFAF8',
                            border: '1px solid #E4E2DD',
                            padding: '10px 12px',
                        }}
                    >
                        {transcriptSegments.map((seg, sIdx) => (
                            <div key={sIdx} style={{ display: 'flex', gap: 10, fontSize: 9.5 }}>
                                <span
                                    style={{
                                        fontFamily: "'Geist Mono', monospace",
                                        fontSize: 8.5,
                                        color: '#FF551A',
                                        flexShrink: 0,
                                        minWidth: 36,
                                    }}
                                >
                                    {fmtTimestamp(seg.start)}
                                </span>
                                <span style={{ color: '#272623' }}>{seg.text}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── 7. On-Screen Text (OCR) ── */}
            {ocrBlocks.length > 0 && (
                <section style={{ marginBottom: 24 }}>
                    <SectionHeading
                        eyebrow={transcriptSegments.length > 0 ? '04' : '03'}
                        title="On-Screen Text"
                        rightMeta={
                            structuredFrames.length > 0
                                ? `${structuredFrames.length} ${structuredFrames.length === 1 ? 'frame' : 'frames'} · ${ocrBlocks.length} ${ocrBlocks.length === 1 ? 'line' : 'lines'}`
                                : `${ocrBlocks.length} ${ocrBlocks.length === 1 ? 'line' : 'lines'}`
                        }
                    />
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '5px 16px',
                            background: '#FAFAF8',
                            border: '1px solid #E4E2DD',
                            padding: '10px 12px',
                        }}
                    >
                        {ocrBlocks.map((b, bIdx) => (
                            <div key={bIdx} style={{ display: 'flex', gap: 8, fontSize: 9.3 }}>
                                <span
                                    style={{
                                        fontFamily: "'Geist Mono', monospace",
                                        fontSize: 8.5,
                                        color: '#FF551A',
                                        flexShrink: 0,
                                    }}
                                >
                                    {fmtTimestamp(b.ts)}
                                </span>
                                <span style={{ color: '#272623', wordBreak: 'break-word' }}>
                                    {b.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── 8. Check Timeline ── */}
            {timings && totalMs > 0 && (
                <section style={{ marginBottom: 16, breakInside: 'avoid' }}>
                    <SectionHeading
                        eyebrow={
                            transcriptSegments.length > 0 && ocrBlocks.length > 0
                                ? '05'
                                : transcriptSegments.length > 0 || ocrBlocks.length > 0
                                  ? '04'
                                  : '03'
                        }
                        title="Check Timeline"
                        rightMeta={`Completed in ${fmtMs(totalMs)}`}
                    />
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            border: '1px solid #E4E2DD',
                            background: '#FAFAF8',
                            padding: '10px 12px',
                        }}
                    >
                        {timings.map((t, i) => {
                            const pct = Math.max(Math.round((t.duration_ms / totalMs) * 100), 2);
                            const label =
                                STAGE_LABELS[t.stage] ??
                                t.stage.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

                            return (
                                <div key={`${t.stage}-${i}`}>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: 3,
                                        }}
                                    >
                                        <span style={{ fontSize: 9.5, fontWeight: 500, color: '#0B0B0B' }}>
                                            {label}
                                        </span>
                                        <span
                                            style={{
                                                fontFamily: "'Geist Mono', monospace",
                                                fontSize: 8.5,
                                                color: '#78756E',
                                            }}
                                        >
                                            {pct}% · <strong style={{ color: '#FF551A' }}>{fmtMs(t.duration_ms)}</strong>
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            height: 4,
                                            background: '#E8E5DF',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: `${pct}%`,
                                                height: '100%',
                                                background: '#FF551A',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* ── 9. Fixed Bottom Print Footer (Every Page) ── */}
            <footer
                className="print-page-footer"
                style={{
                    background: '#FFFFFF',
                    paddingTop: 4,
                    paddingBottom: 2,
                    fontFamily: "'Geist Mono', 'IBM Plex Mono', monospace",
                    fontSize: 8,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#78756E',
                }}
            >
                <div
                    style={{
                        width: '100%',
                        height: 1,
                        background: '#D8D5CE',
                        marginBottom: 8,
                    }}
                />
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <div>
                        EDEN<span style={{ color: '#FF551A' }}>*</span> · TRUTH DESK VERIFICATION REPORT
                    </div>
                    <div>
                        REPORT #{jobId} · {dateStr}
                    </div>
                </div>
            </footer>
        </div>
    );
}
