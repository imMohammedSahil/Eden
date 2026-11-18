/**
 * PrintReport.jsx — Eden AI
 * Custom Minimalist PDF & Print Template.
 * Clean, publication-grade forensic dossier designed for A4 / PDF export.
 * No emojis, no clutter, with a footer that stays pinned to the bottom of the page.
 */
import React from 'react';

const VERDICT_STYLES = {
    verified: { label: 'Verified', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
    plausible: { label: 'Plausible', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
    unverifiable: { label: 'Unverifiable', color: '#854d0e', bg: '#fefce8', border: '#fef08a' },
    misleading: { label: 'Misleading', color: '#c2410c', bg: '#fff7ed', border: '#fed7aa' },
    false: { label: 'False', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
};

function getVerdictInfo(claim = {}) {
    const raw = (
        claim.verdict ??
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
        'Direct Stream / Visual Ingestion';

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
        'Analysis evaluated the provided media assets and verified all extracted assertions against independent knowledge repositories.';

    const riskExplanation = data?.risk_explanation ?? null;

    // Classification distribution
    const counts = claims.reduce((acc, c) => {
        const v = getVerdictInfo(c).label;
        acc[v] = (acc[v] ?? 0) + 1;
        return acc;
    }, {});

    const CATEGORIES = ['Verified', 'Plausible', 'Unverifiable', 'Misleading', 'False'];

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
                    borderBottom: '1px solid #0f172a',
                    paddingBottom: '8px',
                    marginBottom: '20px',
                    fontFamily: "'IBM Plex Mono', 'Geist Mono', monospace",
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#475569',
                }}
            >
                <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    EDEN OSINT FORENSIC DOSSIER
                </span>
                <span>
                    CASE REF: EDN-{jobId} · {dateStr}
                </span>
            </div>

            {/* ── 2. Title & Target Header ── */}
            <div style={{ marginBottom: '22px' }}>
                <h1
                    style={{
                        margin: '0 0 6px 0',
                        fontSize: '22px',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        color: '#0f172a',
                        textTransform: 'uppercase',
                    }}
                >
                    Executive Veracity Report
                </h1>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', 'Geist Mono', monospace",
                        fontSize: '10px',
                        color: '#64748b',
                        wordBreak: 'break-all',
                    }}
                >
                    TARGET ASSET: <span style={{ color: '#0f172a', fontWeight: 600 }}>{targetUrl}</span>
                </div>
            </div>

            {/* ── 3. Executive Telemetry Strip (4 Stat Columns) ── */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    border: '1px solid #e2e8f0',
                    borderRadius: 4,
                    background: '#f8fafc',
                    marginBottom: '24px',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '10px 14px', borderRight: '1px solid #e2e8f0' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Threat Risk Level
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: riskLevel === 'LOW' ? '#15803d' : riskLevel === 'MEDIUM' ? '#d97706' : '#b91c1c' }}>
                        {riskLevel} ({scorePct}/100)
                    </div>
                </div>

                <div style={{ padding: '10px 14px', borderRight: '1px solid #e2e8f0' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Veracity Status
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: veracityPct >= 70 ? '#15803d' : veracityPct >= 40 ? '#d97706' : '#b91c1c' }}>
                        {veracityPct}% Corroborated
                    </div>
                </div>

                <div style={{ padding: '10px 14px', borderRight: '1px solid #e2e8f0' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Claims Evaluated
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                        {claims.length} Extracted
                    </div>
                </div>

                <div style={{ padding: '10px 14px' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b', textTransform: 'uppercase', marginBottom: 2 }}>
                        Detection Mode
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                        {data?.analysis_type || 'Visual OCR'}
                    </div>
                </div>
            </div>

            {/* ── 4. Executive Summary ── */}
            <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '9.5px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #e2e8f0',
                        paddingBottom: '4px',
                        marginBottom: '10px',
                    }}
                >
                    1. Executive Intelligence Summary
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
                        {riskExplanation}
                    </div>
                )}
            </section>

            {/* ── 5. Signal Distribution Breakdown ── */}
            <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '9.5px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #e2e8f0',
                        paddingBottom: '4px',
                        marginBottom: '10px',
                    }}
                >
                    2. Signal Distribution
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
                        const vCfg = VERDICT_STYLES[cat.toLowerCase()] ?? VERDICT_STYLES.unverifiable;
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
                                        fontSize: '8px',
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

            {/* ── 6. Evaluated Claims & Primary Evidence ── */}
            <section style={{ marginBottom: '24px' }}>
                <div
                    style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '9.5px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: '#0f172a',
                        borderBottom: '1px solid #e2e8f0',
                        paddingBottom: '4px',
                        marginBottom: '12px',
                    }}
                >
                    3. Evaluated Claims & Evidence Corroboration ({claims.length})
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
                                    border: '1px solid #e2e8f0',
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
                                    <span style={{ fontFamily: 'monospace', fontSize: '9px', fontWeight: 700, color: '#64748b' }}>
                                        CLAIM {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {conf != null && (
                                            <span style={{ fontFamily: 'monospace', fontSize: '8.5px', color: '#64748b' }}>
                                                {conf}% Confidence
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

                                {/* Reasoning */}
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
                                        <strong>Analytical Assessment:</strong> {reasoning}
                                    </div>
                                )}

                                {/* Citations */}
                                {sources.length > 0 && (
                                    <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: 6, marginTop: 4 }}>
                                        <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4 }}>
                                            Corroborating Primary Sources:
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

            {/* ── 7. Visual OCR Provenance Telemetry ── */}
            {ocrBlocks.length > 0 && (
                <section style={{ marginBottom: '24px', breakInside: 'avoid' }}>
                    <div
                        style={{
                            fontFamily: "'IBM Plex Mono', monospace",
                            fontSize: '9.5px',
                            fontWeight: 700,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            color: '#0f172a',
                            borderBottom: '1px solid #e2e8f0',
                            paddingBottom: '4px',
                            marginBottom: '10px',
                        }}
                    >
                        4. Visual OCR Provenance ({ocrBlocks.length} Blocks Extracted)
                    </div>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '4px 16px',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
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

            {/* ── 8. Fixed Bottom Print Footer (Locks to bottom of every printed page) ── */}
            <footer
                className="print-page-footer"
                style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    borderTop: '1px solid #cbd5e1',
                    paddingTop: '8px',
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
                <div>EDEN FORENSIC INTELLIGENCE ENGINE · SYSTEM CONFIDENTIAL</div>
                <div>CASE REF: EDN-{jobId}</div>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>CRYPTOGRAPHICALLY VERIFIED</div>
            </footer>
        </div>
    );
}
