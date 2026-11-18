/**
 * PrintReport.jsx — Eden AI · Multi-Modal Automated Misinformation Analysis Report
 * Clean, publication-grade academic and forensic dossier designed for A4 / PDF export.
 * Formatted strictly with IEEE research paper terminology:
 *  - "Eden: A Multi-Modal AI Orchestration Engine for Automated Misinformation Analysis"
 *  - Verification Scoring and Classification
 *  - Multi-Modal Extraction: Optical Character Recognition (OCR) and Automatic Speech Recognition (ASR)
 *  - Semantic Analysis and Claim Verification
 *  - Supporting Evidence & Corroboration
 */
import React from 'react';

const VERDICT_STYLES = {
    verified: {
        label: 'VERIFIED TRUE',
        color: '#15803d',
        bg: '#f0fdf4',
        border: '#86efac',
    },
    plausible: {
        label: 'PLAUSIBLE',
        color: '#0369a1',
        bg: '#f0f9ff',
        border: '#7dd3fc',
    },
    unverifiable: {
        label: 'UNVERIFIED',
        color: '#b45309',
        bg: '#fffbeb',
        border: '#fde68a',
    },
    misleading: {
        label: 'MISLEADING',
        color: '#c2410c',
        bg: '#fff7ed',
        border: '#fed7aa',
    },
    false: {
        label: 'FALSE / DISPUTED',
        color: '#b91c1c',
        bg: '#fef2f2',
        border: '#fca5a5',
    },
};

function getVerdictInfo(claim = {}) {
    const raw = (
        claim.classification ??
        claim.classification_label ??
        claim.label ??
        'unverifiable'
    ).toString().toLowerCase();

    if (raw.includes('true') || raw.includes('verified')) return VERDICT_STYLES.verified;
    if (raw.includes('plausible')) return VERDICT_STYLES.plausible;
    if (raw.includes('mislead')) return VERDICT_STYLES.misleading;
    if (raw.includes('false') || raw.includes('risk')) return VERDICT_STYLES.false;
    return VERDICT_STYLES.unverifiable;
}

export default function PrintReport({ jobData, claims = [], transcript, ocrData }) {
    const data = { ...(jobData?.report?.report_data ?? {}), ...jobData };

    const jobId = data?.id ?? '00';
    const targetUrl =
        data?.instagram_url ||
        data?.url ||
        data?.source_url ||
        data?.original_filename ||
        'Direct Multi-Modal Stream';

    const dateStr = data?.created_at
        ? new Date(data.created_at).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        : new Date().toISOString().split('T')[0];

    // Derive mathematically grounded risk score matching main dashboard
    let scorePct = 0;
    let riskLevel = 'LOW';
    if (claims && claims.length > 0) {
        const total = claims.reduce((acc, c) => {
            const raw = (
                c.classification ??
                c.classification_label ??
                c.label ??
                'unverified'
            ).toString().toLowerCase();
            let weight = 0.4; // unverified default
            if (raw.includes('true') || raw.includes('verified')) weight = 0.0;
            else if (raw.includes('plausible')) weight = 0.1;
            else if (raw.includes('mislead')) weight = 0.7;
            else if (raw.includes('false') || raw.includes('risk')) weight = 1.0;
            return acc + weight;
        }, 0);
        scorePct = Math.round((total / claims.length) * 100);
        riskLevel = scorePct >= 65 ? 'HIGH' : scorePct >= 35 ? 'MEDIUM' : 'LOW';
    } else {
        const rawScore = data?.overall_risk_score ?? data?.risk_score ?? data?.riskScore ?? 0;
        scorePct = rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);
        riskLevel = scorePct >= 65 ? 'HIGH' : scorePct >= 35 ? 'MEDIUM' : 'LOW';
    }

    // Corroborated Veracity Percentage
    const verifiedCount = claims.filter((c) => {
        const raw = (c.classification ?? c.classification_label ?? c.label ?? '').toString().toLowerCase();
        return raw.includes('true') || raw.includes('verified') || raw.includes('plausible');
    }).length;
    const veracityPct = claims.length > 0 ? Math.round((verifiedCount / claims.length) * 100) : 100;

    const summary =
        data?.summary ??
        data?.executive_summary ??
        data?.intelligence_summary ??
        'Multi-modal automated pipeline evaluated the provided media assets, segmented visual and acoustic features, and cross-referenced all extracted claims against independent primary knowledge repositories.';

    const riskExplanation = data?.risk_explanation ?? null;

    // Classification distribution
    const counts = claims.reduce((acc, c) => {
        const v = getVerdictInfo(c).label;
        acc[v] = (acc[v] ?? 0) + 1;
        return acc;
    }, {});

    const CATEGORIES = ['VERIFIED TRUE', 'PLAUSIBLE', 'UNVERIFIED', 'MISLEADING', 'FALSE / DISPUTED'];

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
            ocrBlocks = rawOcr.split('\n').filter(Boolean).map((text) => ({ text, confidence: null, ts: null }));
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

    const detectedModalities = data?.analysis_type === 'AUDIO' ? 'Visual OCR, Audio ASR' : 'Visual OCR';

    return (
        <div
            className="print-only-report"
            style={{
                background: '#ffffff',
                color: '#0f172a',
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif",
                fontSize: '11px',
                lineHeight: 1.6,
                padding: '24px 32px 48px',
                boxSizing: 'border-box',
                minHeight: '100%',
                position: 'relative',
            }}
        >
            {/* ── 1. Top Meta Bar ── */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1.5px solid #0f172a',
                    paddingBottom: '8px',
                    marginBottom: '20px',
                    fontFamily: "'IBM Plex Mono', 'Geist Mono', monospace",
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#475569',
                }}
            >
                <span style={{ fontWeight: 800, color: '#0f172a' }}>
                    EDEN: MULTI-MODAL AI ORCHESTRATION ENGINE · ANALYSIS REPORT
                </span>
                <span>
                    REPORT REF: #{jobId} · {dateStr}
                </span>
            </div>

            {/* ── 2. Title & Target Header ── */}
            <div style={{ marginBottom: '22px' }}>
                <h1
                    style={{
                        margin: '0 0 6px 0',
                        fontSize: '20px',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        color: '#0f172a',
                        textTransform: 'uppercase',
                    }}
                >
                    Multi-Modal Claim Verification & Risk Analysis Report
                </h1>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', 'Geist Mono', monospace",
                        fontSize: '9.5px',
                        color: '#64748b',
                        wordBreak: 'break-all',
                    }}
                >
                    INGESTION TARGET: <span style={{ color: '#0f172a', fontWeight: 600 }}>{targetUrl}</span>
                </div>
            </div>

            {/* ── 3. Executive Telemetry Strip (4 Stat Columns) ── */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    border: '1px solid #cbd5e1',
                    borderRadius: 4,
                    background: '#f8fafc',
                    marginBottom: '24px',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '10px 14px', borderRight: '1px solid #cbd5e1' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Deceptive Risk Score (θc)
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: riskLevel === 'LOW' ? '#15803d' : riskLevel === 'MEDIUM' ? '#d97706' : '#b91c1c' }}>
                        {riskLevel} ({scorePct}/100)
                    </div>
                </div>

                <div style={{ padding: '10px 14px', borderRight: '1px solid #cbd5e1' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Classification Veracity Ratio
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: veracityPct >= 70 ? '#15803d' : veracityPct >= 40 ? '#d97706' : '#b91c1c' }}>
                        {veracityPct}% Corroborated
                    </div>
                </div>

                <div style={{ padding: '10px 14px', borderRight: '1px solid #cbd5e1' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Extracted Claims
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                        {claims.length} Propositions
                    </div>
                </div>

                <div style={{ padding: '10px 14px' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Detected Modalities
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                        {detectedModalities}
                    </div>
                </div>
            </div>

            {/* ── 4. Section I: Verification Scoring & Intelligence Summary ── */}
            <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '10px',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #cbd5e1',
                        paddingBottom: '4px',
                        marginBottom: '10px',
                    }}
                >
                    I. Verification Scoring & Intelligence Summary
                </div>
                <p style={{ margin: '0 0 10px 0', fontSize: '11px', lineHeight: 1.7, color: '#1e293b' }}>
                    {summary}
                </p>
                {riskExplanation && (
                    <div
                        style={{
                            padding: '8px 12px',
                            background: '#f8fafc',
                            borderLeft: '3px solid #0f172a',
                            fontSize: '10px',
                            lineHeight: 1.6,
                            color: '#334155',
                        }}
                    >
                        <strong>Risk Assessment & Content Advisory:</strong> {riskExplanation}
                    </div>
                )}
            </section>

            {/* ── 5. Section II: Claim Classification Distribution ── */}
            <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '10px',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #cbd5e1',
                        paddingBottom: '4px',
                        marginBottom: '10px',
                    }}
                >
                    II. Claim Classification Distribution
                </div>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, 1fr)',
                        gap: 8,
                    }}
                >
                    {CATEGORIES.map((cat) => {
                        const count = counts[cat] ?? 0;
                        const vCfg = Object.values(VERDICT_STYLES).find(v => v.label === cat) || VERDICT_STYLES.unverifiable;
                        return (
                            <div
                                key={cat}
                                style={{
                                    border: `1px solid ${count > 0 ? vCfg.border : '#e2e8f0'}`,
                                    background: count > 0 ? vCfg.bg : '#ffffff',
                                    borderRadius: 3,
                                    padding: '6px 8px',
                                    textAlign: 'center',
                                }}
                            >
                                <div
                                    style={{
                                        fontFamily: 'monospace',
                                        fontSize: '7.5px',
                                        fontWeight: 700,
                                        color: count > 0 ? vCfg.color : '#94a3b8',
                                        textTransform: 'uppercase',
                                        marginBottom: 2,
                                    }}
                                >
                                    {cat}
                                </div>
                                <div
                                    style={{
                                        fontSize: '14px',
                                        fontWeight: 800,
                                        color: count > 0 ? vCfg.color : '#94a3b8',
                                    }}
                                >
                                    {count}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── 6. Section III: Semantic Analysis & Claim Verification ── */}
            <section style={{ marginBottom: '24px' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '10px',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #cbd5e1',
                        paddingBottom: '4px',
                        marginBottom: '12px',
                    }}
                >
                    III. Semantic Analysis & Claim Verification ({claims.length} Extracted Claims)
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {claims.map((claim, idx) => {
                        const vInfo = getVerdictInfo(claim);
                        const statement = claim.claim_text ?? claim.text ?? claim.claim ?? '';
                        const reasoning = claim.contextual_reasoning ?? claim.reasoning ?? claim.rationale ?? null;
                        const conf = claim.confidence_score != null ? Math.round(claim.confidence_score * 100) : null;
                        const sources = Array.isArray(claim.related_sources) ? claim.related_sources : [];

                        return (
                            <div
                                key={idx}
                                style={{
                                    border: '1px solid #cbd5e1',
                                    borderLeft: `3px solid ${vInfo.color}`,
                                    borderRadius: 4,
                                    padding: '10px 14px',
                                    background: '#fafafa',
                                    breakInside: 'avoid',
                                }}
                            >
                                {/* Claim Header */}
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 6,
                                    }}
                                >
                                    <span style={{ fontFamily: 'monospace', fontSize: '9px', fontWeight: 800, color: '#334155' }}>
                                        CLAIM PROPOSITION {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {conf != null && (
                                            <span style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b' }}>
                                                Confidence: {conf}%
                                            </span>
                                        )}
                                        <span
                                            style={{
                                                fontSize: '8.5px',
                                                fontWeight: 800,
                                                letterSpacing: '0.06em',
                                                textTransform: 'uppercase',
                                                padding: '2px 6px',
                                                borderRadius: 3,
                                                background: vInfo.bg,
                                                color: vInfo.color,
                                                border: `1px solid ${vInfo.border}`,
                                            }}
                                        >
                                            {vInfo.label}
                                        </span>
                                    </div>
                                </div>

                                {/* Claim text */}
                                <div
                                    style={{
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        color: '#0f172a',
                                        lineHeight: 1.5,
                                        marginBottom: reasoning ? 6 : 0,
                                    }}
                                >
                                    &ldquo;{statement}&rdquo;
                                </div>

                                {/* Semantic Reasoning */}
                                {reasoning && (
                                    <div
                                        style={{
                                            fontSize: '10px',
                                            color: '#334155',
                                            lineHeight: 1.55,
                                            background: '#ffffff',
                                            padding: '6px 10px',
                                            borderRadius: 3,
                                            border: '1px solid #f1f5f9',
                                            marginBottom: sources.length > 0 ? 8 : 0,
                                        }}
                                    >
                                        <strong>Semantic Assessment & Verification Rationale:</strong> {reasoning}
                                    </div>
                                )}

                                {/* Citations */}
                                {sources.length > 0 && (
                                    <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: 6, marginTop: 4 }}>
                                        <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#64748b', textTransform: 'uppercase', marginBottom: 4, fontWeight: 700 }}>
                                            Supporting Evidence & Citations:
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                            {sources.slice(0, 2).map((src, sIdx) => (
                                                <div key={sIdx} style={{ fontSize: '9px', color: '#475569' }}>
                                                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{src.title || src.url}</span>
                                                    {src.snippet && (
                                                        <span style={{ color: '#64748b', marginLeft: 4 }}>
                                                            &mdash; {src.snippet.slice(0, 140)}...
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── 7. Section IV: Multi-Modal Extraction: Optical Character Recognition (OCR) ── */}
            {ocrBlocks.length > 0 && (
                <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                    <div
                        style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: '10px',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            color: '#0f172a',
                            borderBottom: '1px solid #cbd5e1',
                            paddingBottom: '4px',
                            marginBottom: '10px',
                        }}
                    >
                        IV. Multi-Modal Extraction: Optical Character Recognition (OCR) Provenance ({ocrBlocks.length} Blocks)
                    </div>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '4px 16px',
                            background: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: 4,
                            padding: '8px 12px',
                        }}
                    >
                        {ocrBlocks.slice(0, 8).map((b, bIdx) => (
                            <div key={bIdx} style={{ display: 'flex', gap: 6, fontSize: '9.5px' }}>
                                <span style={{ fontFamily: 'monospace', color: '#64748b', flexShrink: 0 }}>
                                    [{b.ts != null ? `${Math.floor(b.ts / 60)}:${String(Math.floor(b.ts % 60)).padStart(2, '0')}` : '0:00'}]
                                </span>
                                <span style={{ color: '#1e293b', wordBreak: 'break-word' }}>
                                    {b.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── 8. Section V: Multi-Modal Extraction: Automatic Speech Recognition (ASR) (if present) ── */}
            {transcriptSegments.length > 0 && (
                <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                    <div
                        style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: '10px',
                            fontWeight: 800,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            color: '#0f172a',
                            borderBottom: '1px solid #cbd5e1',
                            paddingBottom: '4px',
                            marginBottom: '10px',
                        }}
                    >
                        V. Multi-Modal Extraction: Automatic Speech Recognition (ASR) Transcript
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            background: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: 4,
                            padding: '8px 12px',
                        }}
                    >
                        {transcriptSegments.slice(0, 6).map((seg, sIdx) => (
                            <div key={sIdx} style={{ display: 'flex', gap: 8, fontSize: '9.5px' }}>
                                <span style={{ fontFamily: 'monospace', color: '#64748b', flexShrink: 0 }}>
                                    [{seg.start != null ? `${Math.floor(seg.start / 60)}:${String(Math.floor(seg.start % 60)).padStart(2, '0')}` : '0:00'}]
                                </span>
                                <span style={{ color: '#1e293b' }}>
                                    {seg.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── 9. Fixed Bottom Print Footer ── */}
            <footer
                className="print-page-footer"
                style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    borderTop: '1px solid #cbd5e1',
                    paddingTop: '8px',
                    paddingBottom: '12px',
                    paddingLeft: '32px',
                    paddingRight: '32px',
                    background: '#ffffff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '8px',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#64748b',
                }}
            >
                <div>EDEN: MULTI-MODAL AI ORCHESTRATION ENGINE FOR AUTOMATED MISINFORMATION ANALYSIS</div>
                <div>REPORT REF: #{jobId}</div>
            </footer>
        </div>
    );
}
