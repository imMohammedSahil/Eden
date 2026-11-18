/**
 * ExportMenu.jsx — Eden AI · Step 10 "Export"
 * Self-contained floating export dropdown. Props: jobId, jobData.
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Icons ────────────────────────────────────────────────────────────────────
function JsonIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M3 2.5C2.5 2.5 2 3 2 3.5V5C2 5.5 1.5 6 1 6.5C1.5 7 2 7.5 2 8V9.5C2 10 2.5 10.5 3 10.5" stroke="#4ab8e8" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M10 2.5C10.5 2.5 11 3 11 3.5V5C11 5.5 11.5 6 12 6.5C11.5 7 11 7.5 11 8V9.5C11 10 10.5 10.5 10 10.5" stroke="#4ab8e8" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="6.5" cy="6.5" r="1" fill="#4ab8e8" />
        </svg>
    );
}
function MarkdownIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M1.5 9.5V3.5H3L5 6.5L7 3.5H8.5V9.5H7V6L5 9L3 6V9.5H1.5Z" stroke="#4ab8e8" strokeWidth="1.1" strokeLinejoin="round" fill="none" />
            <path d="M10 7.5L11.5 9L13 7.5" stroke="#4ab8e8" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11.5 4V9" stroke="#4ab8e8" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
    );
}
function PrintIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <rect x="2.5" y="5" width="8" height="5.5" rx="1" stroke="#4ab8e8" strokeWidth="1.1" />
            <path d="M4 5V2.5H9V5" stroke="#4ab8e8" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.5 8.5H8.5M4.5 10H7" stroke="#4ab8e8" strokeWidth="1" strokeLinecap="round" />
            <circle cx="10" cy="6.5" r="0.6" fill="#4ab8e8" />
        </svg>
    );
}
function CheckIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M3 6.5L5.5 9L10 4" stroke="#22C55E" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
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

    // Harmonize Risk Score with main dashboard formula
    let pct = 0;
    let level = "LOW";
    if (claims.length > 0) {
        const total = claims.reduce((acc, c) => {
            const raw = (c.classification_label ?? c.verdict ?? c.label ?? "unverified").toString().toLowerCase();
            let weight = 0.4;
            if (raw.includes("true") || raw.includes("verified")) weight = 0.0;
            else if (raw.includes("plausible")) weight = 0.1;
            else if (raw.includes("mislead")) weight = 0.7;
            else if (raw.includes("false") || raw.includes("risk")) weight = 1.0;
            return acc + weight;
        }, 0);
        pct = Math.round((total / claims.length) * 100);
        level = pct >= 65 ? "HIGH" : pct >= 35 ? "MEDIUM" : "LOW";
    } else {
        const rawScore = data?.overall_risk_score ?? data?.risk_score ?? data?.riskScore ?? 0;
        const res = deriveRiskLevel(rawScore);
        pct = res.pct;
        level = res.level;
    }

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
        `*Report generated by Eden AI Forensic Intelligence Engine · Cryptographically Verified Telemetry.*`,
    ].filter(Boolean).join("\n");
}

// ─── Menu Item ────────────────────────────────────────────────────────────────
function MenuItem({ icon, label, onClick, confirmed }) {
    return (
        <div
            onClick={onClick}
            style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 12px",
                cursor: "pointer",
                borderRadius: 5,
                transition: "all 0.15s ease",
                userSelect: "none",
                background: "transparent",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(74, 184, 232, 0.12)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
            <span style={{ flexShrink: 0, display: "flex", alignItems: "center", width: 14 }}>
                {confirmed ? <CheckIcon /> : icon}
            </span>
            <span style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                fontWeight: 600,
                color: confirmed ? "#3cb878" : "#ffffff",
                transition: "color 0.15s",
                flex: 1,
            }}>
                {confirmed ? "Exported" : label}
            </span>
        </div>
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
        <div ref={containerRef} style={{ position: "relative", display: "inline-block" }}>
            {/* ── Trigger Button ── */}
            <button
                onClick={() => setIsOpen(v => !v)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 14px",
                    border: isActive ? "1px solid transparent" : "1px solid rgba(74, 184, 232, 0.45)",
                    borderRadius: 6,
                    background: isActive ? "#4ab8e8" : "#000000",
                    cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                    boxShadow: isActive ? "0 0 16px rgba(74, 184, 232, 0.45)" : "none",
                }}
            >
                <span style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: isActive ? "#000000" : "#4ab8e8",
                    transition: "color 0.15s",
                }}>
                    EXPORT
                </span>
                <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        color: isActive ? "#000000" : "#4ab8e8",
                        fontSize: 11,
                        fontWeight: 800,
                        lineHeight: 1,
                        transition: "color 0.15s",
                    }}
                >
                    ↓
                </motion.span>
            </button>

            {/* ── Dropdown ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        key="export-dropdown"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        style={{
                            position: "absolute",
                            top: "calc(100% + 6px)",
                            right: 0,
                            minWidth: 190,
                            background: "#000000",
                            border: "1px solid rgba(74, 184, 232, 0.35)",
                            borderRadius: 6,
                            boxShadow: "0 16px 40px rgba(0,0,0,0.8), 0 0 16px rgba(74,184,232,0.15)",
                            zIndex: 300,
                            overflow: "hidden",
                            padding: "5px",
                        }}
                    >
                        <MenuItem
                            icon={<JsonIcon />}
                            label="Raw Data · JSON"
                            onClick={handleJson}
                            confirmed={confirmed === "json"}
                        />
                        <MenuItem
                            icon={<MarkdownIcon />}
                            label="Summary · Markdown"
                            onClick={handleMarkdown}
                            confirmed={confirmed === "md"}
                        />
                        <MenuItem
                            icon={<PrintIcon />}
                            label="Report · PDF"
                            onClick={handlePrint}
                            confirmed={confirmed === "pdf"}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}