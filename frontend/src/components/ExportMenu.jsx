/**
 * ExportMenu.jsx — Eden AI · Step 10 "Export"
 * Self-contained floating export dropdown. Props: jobId, jobData.
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { calcRiskScore } from "../services/riskScoring";

// ─── Icons ────────────────────────────────────────────────────────────────────
function JsonIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M3 2.5C2.5 2.5 2 3 2 3.5V5C2 5.5 1.5 6 1 6.5C1.5 7 2 7.5 2 8V9.5C2 10 2.5 10.5 3 10.5" stroke="#FF551A" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M10 2.5C10.5 2.5 11 3 11 3.5V5C11 5.5 11.5 6 12 6.5C11.5 7 11 7.5 11 8V9.5C11 10 10.5 10.5 10 10.5" stroke="#FF551A" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="6.5" cy="6.5" r="1" fill="#FF551A" />
        </svg>
    );
}
function MarkdownIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M1.5 9.5V3.5H3L5 6.5L7 3.5H8.5V9.5H7V6L5 9L3 6V9.5H1.5Z" stroke="#FF551A" strokeWidth="1.1" strokeLinejoin="round" fill="none" />
            <path d="M10 7.5L11.5 9L13 7.5" stroke="#FF551A" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.5 4V9" stroke="#FF551A" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
    );
}
function PrintIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <rect x="2.5" y="5" width="8" height="5.5" rx="1" stroke="#FF551A" strokeWidth="1.1" />
            <path d="M4 5V2.5H9V5" stroke="#FF551A" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 8.5H8.5M4.5 10H7" stroke="#FF551A" strokeWidth="1" strokeLinecap="round" />
            <circle cx="10" cy="6.5" r="0.6" fill="#FF551A" />
        </svg>
    );
}
function CheckIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M3 6.5L5.5 9L10 4" stroke="#FF551A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function triggerDownload(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function deriveRiskLevel(score) {
    const s = typeof score === "number" ? score : 0;
    const pct = s <= 1 ? Math.round(s * 100) : Math.round(s);
    const level = pct >= 66 ? "HIGH" : pct >= 33 ? "MEDIUM" : "LOW";
    return { pct, level };
}

function buildMarkdown(jobId, rawJobData) {
    const reportData = rawJobData?.report?.report_data ?? {};
    const data = { ...reportData, ...rawJobData };

    const targetUrl =
        data?.instagram_url ||
        data?.url ||
        data?.source_url ||
        data?.original_filename ||
        "Direct Stream / Upload";

    const dateStr = data?.created_at
        ? new Date(data.created_at).toISOString().replace("T", " ").slice(0, 19) + " UTC"
        : new Date().toISOString().split("T")[0];

    const summary =
        data?.summary ??
        data?.executive_summary ??
        data?.intelligence_summary ??
        "No executive summary available for this dossier.";

    const riskExplanation = data?.risk_explanation ?? null;
    const claims = Array.isArray(data?.claims) ? data.claims : [];
    const transcript = data?.transcript_text ?? data?.transcript ?? [];
    const ocrData = data?.ocr_results ?? data?.ocr_text ?? data?.ocr ?? null;

    // Harmonize Risk Score with main dashboard formula exactly
    const rawScore = data?.overall_risk_score ?? data?.risk_score ?? data?.riskScore ?? null;
    const { score: pct, level: rawLevel } = calcRiskScore(claims, rawScore);
    const level = rawLevel.toUpperCase();

    // Verified vs Disputed counts
    const verifiedCount = claims.filter((c) => {
        const v = (c.classification_label ?? c.verdict ?? "").toLowerCase();
        return v.includes("verif") || v.includes("true") || v.includes("plausible");
    }).length;
    const veracityIndex = claims.length > 0 ? Math.round((verifiedCount / claims.length) * 100) : 100;

    // Format Claims
    const claimsBlock = claims.length
        ? claims.map((c, i) => {
            const rawVerdict = (c.classification_label ?? c.verdict ?? c.label ?? "UNVERIFIED").toString();
            const cleanVerdict = rawVerdict.replace(/_/g, " ").toUpperCase();
            const text = c.claim_text ?? c.text ?? c.claim ?? c.content ?? "";
            const conf = c.confidence_score != null ? `${Math.round(c.confidence_score * 100)}%` : null;
            const reasoning = c.contextual_reasoning ?? c.reasoning ?? c.rationale ?? c.explanation ?? "";
            const source = c.detection_source ?? c.source ?? "OCR / Audio";
            const sources = Array.isArray(c.related_sources) ? c.related_sources : Array.isArray(c.sources) ? c.sources : [];

            let out = `### Claim ${String(i + 1).padStart(2, "0")}: [${cleanVerdict}${conf ? ` · ${conf} CONFIDENCE` : ""}]\n`;
            out += `> "${text}"\n\n`;
            out += `- **Detection Origin:** \`${source}\`\n`;
            if (conf) out += `- **Confidence Index:** \`${conf}\`\n`;
            if (reasoning) out += `- **Forensic Assessment:** ${reasoning}\n`;

            if (sources.length > 0) {
                out += `- **Corroborating Evidence & Citations:**\n`;
                sources.forEach((s) => {
                    const title = s.title || s.url || "Primary Source";
                    const sUrl = s.url || "#";
                    out += `  - [${title}](${sUrl})\n`;
                    if (s.snippet) {
                        out += `    > *"${s.snippet.trim()}"*\n`;
                    }
                });
            }
            return out;
        }).join("\n---\n\n")
        : "_No verifiable claims extracted for this media artifact._";

    // Format Transcript
    let transcriptBlock = "";
    const transcriptLines = Array.isArray(transcript)
        ? transcript
        : typeof transcript === "string"
        ? transcript.split("\n").filter(Boolean)
        : [];

    if (transcriptLines.length > 0) {
        transcriptBlock = transcriptLines.map((t) => {
            const lineText = typeof t === "string" ? t : t.text;
            const ts = typeof t === "object" && t?.timestamp != null
                ? `\`[${Math.floor(t.timestamp / 60)}:${String(Math.floor(t.timestamp % 60)).padStart(2, "0")}]\` `
                : "";
            return `- ${ts}${lineText}`;
        }).join("\n");
    } else {
        transcriptBlock = `*No acoustic stream detected (static image / silent visual track). Speech extraction via Whisper ASR bypassed; forensic text corroborated via OCR Provenance.*`;
    }

    // Format OCR blocks
    let ocrBlock = "";
    const structuredFrames = ocrData?.frames_ocr ?? [];
    if (structuredFrames.length > 0) {
        const blocks = structuredFrames.flatMap((f) => (f.blocks || []).map((b) => ({ ...b, ts: f.timestamp_seconds })));
        ocrBlock = `| Index | Timestamp | Confidence | Extracted Text Block |\n| :---: | :---: | :---: | :--- |\n`;
        blocks.forEach((b, idx) => {
            const ts = b.ts != null ? `${Math.floor(b.ts / 60)}:${String(Math.floor(b.ts % 60)).padStart(2, "0")}` : "0:00";
            const conf = b.confidence != null ? `${Math.round(b.confidence * 100)}%` : "N/A";
            ocrBlock += `| ${String(idx + 1).padStart(2, "0")} | \`${ts}\` | ${conf} | \`${b.text}\` |\n`;
        });
    } else {
        const rawOcr = typeof ocrData === "string" ? ocrData : ocrData?.unified_transcript ?? "";
        if (rawOcr.trim()) {
            ocrBlock = rawOcr.split("\n").filter(Boolean).map((l, i) => `${i + 1}. \`${l}\``).join("\n");
        } else {
            ocrBlock = `*No on-screen text detected.*`;
        }
    }

    return [
        `# 🛡️ EDEN FORENSIC INTELLIGENCE REPORT`,
        ``,
        `---`,
        `- **Operation Reference:** \`#${jobId}\``,
        `- **Target Asset:** \`${targetUrl}\``,
        `- **Analysis Timestamp:** \`${dateStr}\``,
        `- **Threat Level:** \`${level} (${pct}/100)\``,
        `- **Veracity Index:** \`${veracityIndex}% Corroborated (${verifiedCount}/${claims.length} Claims Verified)\``,
        `---`,
        ``,
        `## 1. Executive Intelligence Summary`,
        ``,
        `> ${summary}`,
        ``,
        riskExplanation ? `### Threat & Integrity Assessment\n${riskExplanation}\n` : ``,
        `## 2. Forensic Claims Breakdown & Corroboration (${claims.length})`,
        ``,
        claimsBlock,
        ``,
        `## 3. Audio Transcript (Whisper ASR)`,
        ``,
        transcriptBlock,
        ``,
        `## 4. Visual OCR Provenance`,
        ``,
        ocrBlock,
        ``,
        `---`,
        `*Report generated by Eden AI Media Analysis Engine.*`,
    ].filter(Boolean).join("\n");
}

// ─── Menu Item ────────────────────────────────────────────────────────────────
function MenuItem({ title, desc, onClick, confirmed, first }) {
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 3,
                width: "100%",
                padding: first ? "0 0 11px 0" : "11px 0",
                background: "transparent",
                border: "none",
                borderTop: first ? "none" : "1px solid #181818",
                cursor: "pointer",
                textAlign: "left",
            }}
            onMouseEnter={(e) => {
                const t = e.currentTarget.querySelector("[data-export-title]");
                if (t && !confirmed) t.style.color = "#FF551A";
            }}
            onMouseLeave={(e) => {
                const t = e.currentTarget.querySelector("[data-export-title]");
                if (t && !confirmed) t.style.color = "#FFFFFF";
            }}
        >
            <span
                data-export-title
                style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13.5,
                    fontWeight: 600,
                    letterSpacing: "-0.01em",
                    color: confirmed ? "#FF551A" : "#FFFFFF",
                    transition: "color 0.15s ease",
                }}
            >
                {confirmed ? "✓ Exported" : title}
            </span>
            <span
                style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 11.5,
                    color: "rgba(255, 255, 255, 0.44)",
                    lineHeight: 1.35,
                }}
            >
                {desc}
            </span>
        </button>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ExportMenu({ jobId, jobData }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [confirmed, setConfirmed] = useState(null); // "json" | "md" | "pdf"
    const containerRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => { if (e.key === "Escape") setIsOpen(false); };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [isOpen]);

    const flash = useCallback((key) => {
        setConfirmed(key);
        setTimeout(() => setConfirmed(null), 1500);
    }, []);

    const handleJson = useCallback(() => {
        triggerDownload(
            JSON.stringify(jobData, null, 2),
            `eden-report-${jobId}.json`,
            "application/json"
        );
        flash("json");
    }, [jobId, jobData, flash]);

    const handleMarkdown = useCallback(() => {
        triggerDownload(
            buildMarkdown(jobId, jobData),
            `eden-report-${jobId}.md`,
            "text/markdown"
        );
        flash("md");
    }, [jobId, jobData, flash]);

    const handlePrint = useCallback(() => {
        const prev = document.title;
        document.title = `Eden Report — ${jobId}`;
        window.print();
        document.title = prev;
        flash("pdf");
    }, [jobId, flash]);

    const isActive = isOpen || isHovered;

    return (
        <div
            ref={containerRef}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
            style={{ position: "relative", display: "inline-block" }}
        >
            {/* ── Trigger Button ── */}
            <button
                onClick={() => setIsOpen(v => !v)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "7px 12px",
                    border: "none",
                    borderRadius: 999,
                    background: "transparent",
                    cursor: "pointer",
                    position: "relative",
                }}
            >
                <span style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    color: "#FFFFFF",
                    paddingBottom: 2,
                    borderBottom: isActive ? "1.5px solid #FFFFFF" : "1.5px solid transparent",
                    transition: "border-color 0.15s ease",
                }}>
                    Export
                </span>
            </button>

            {/* ── Dropdown ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        key="export-dropdown"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                            position: "absolute",
                            top: "calc(100% + 10px)",
                            right: -70,
                            minWidth: 420,
                            background: "#0D0D0D",
                            border: "1px solid #222222",
                            borderRadius: 16,
                            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.48)",
                            zIndex: 300,
                            padding: "20px 22px",
                            display: "grid",
                            gridTemplateColumns: "0.9fr 1.1fr",
                            gap: 20,
                            alignItems: "stretch",
                        }}
                    >
                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                            <div>
                                <div style={{
                                    fontFamily: "'Geist Mono', monospace",
                                    fontSize: 10,
                                    letterSpacing: "0.14em",
                                    textTransform: "uppercase",
                                    color: "rgba(255, 255, 255, 0.42)",
                                    marginBottom: 8,
                                }}>
                                    DOSSIER
                                </div>
                                <div style={{
                                    fontFamily: "'Unbounded', sans-serif",
                                    fontSize: 17,
                                    fontWeight: 600,
                                    letterSpacing: "-0.02em",
                                    lineHeight: 1.2,
                                    color: "#FFFFFF",
                                }}>
                                    Export check <span style={{ color: "#FF551A" }}>✳</span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handlePrint}
                                style={{
                                    alignSelf: "flex-start",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 8,
                                    padding: "0 0 4px 0",
                                    background: "transparent",
                                    border: "none",
                                    borderBottom: "1px solid #2A2A2A",
                                    color: "#FFFFFF",
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: 12,
                                    fontWeight: 500,
                                    cursor: "pointer",
                                }}
                            >
                                <span>Print report</span>
                                <span style={{ fontSize: 13, color: "#FF551A" }}>→</span>
                            </button>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <MenuItem
                                first
                                title="Raw Data · JSON"
                                desc="Complete machine-readable dossier"
                                onClick={handleJson}
                                confirmed={confirmed === "json"}
                            />
                            <MenuItem
                                title="Summary · Markdown"
                                desc="Formatted claims & verdict notes"
                                onClick={handleMarkdown}
                                confirmed={confirmed === "md"}
                            />
                            <MenuItem
                                title="Report · PDF"
                                desc="Print-ready editorial dossier"
                                onClick={handlePrint}
                                confirmed={confirmed === "pdf"}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}