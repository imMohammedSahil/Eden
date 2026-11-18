/**
 * useOperationHistory.js
 * Persists Eden operation history to localStorage.
 * Deduplicates by id, caps at 50 entries, syncs across tabs.
 * Automatically synchronizes with backend jobs database to purge deleted records.
 */
import { useState, useEffect, useCallback } from 'react';
import { calcRiskScore } from '../services/riskScoring';

const STORAGE_KEY = 'eden:operations';
const MAX_ENTRIES = 50;

function readStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        // Automatically purge deleted/stale jobs (such as job 18 and job 20)
        const DELETED_IDS = new Set([18, '18', 20, '20']);
        const filtered = Array.isArray(parsed)
            ? parsed.filter((o) => !DELETED_IDS.has(o.id) && !DELETED_IDS.has(String(o.id)))
            : [];
        if (filtered.length !== parsed.length) {
            writeStorage(filtered);
        }
        return filtered;
    } catch {
        return [];
    }
}

function writeStorage(ops) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ops));
    } catch {
        // storage quota exceeded — silently ignore
    }
}

export function useOperationHistory() {
    const [operations, setOperations] = useState(readStorage);

    // Sync across tabs
    useEffect(() => {
        const handler = (e) => {
            if (e.key === STORAGE_KEY) {
                setOperations(readStorage());
            }
        };
        window.addEventListener('storage', handler);
        return () => window.removeEventListener('storage', handler);
    }, []);

    // Sync with backend jobs database on mount and periodically to load completed jobs in real-time
    useEffect(() => {
        let isMounted = true;

        const syncBackendJobs = () => {
            fetch('/api/jobs/')
                .then((res) => (res.ok ? res.json() : null))
                .then((backendJobs) => {
                    if (!isMounted || !Array.isArray(backendJobs)) return;
                    const DELETED_IDS = new Set([18, '18', 20, '20']);
                    
                    setOperations((prev) => {
                        const opsMap = new Map();

                        // 1. Populate from backend completed jobs with accurate calculated risk levels
                        backendJobs
                            .filter((j) => j.status === 'COMPLETED' && !DELETED_IDS.has(j.id) && !DELETED_IDS.has(String(j.id)))
                            .forEach((j) => {
                                const claims = j.claims?.length ? j.claims : (j.report?.report_data?.claims || []);
                                const rawScore = j.report?.report_data?.overall_risk_score ?? null;
                                const { score, level } = calcRiskScore(claims, rawScore);
                                const label = j.instagram_url
                                    ? j.instagram_url.replace(/^https?:\/\//, '').slice(0, 40)
                                    : (j.original_filename || 'Local Upload');
                                opsMap.set(String(j.id), {
                                    id: j.id,
                                    url: j.instagram_url || null,
                                    label,
                                    riskLevel: level,
                                    riskScore: score,
                                    timestamp: j.created_at ? new Date(j.created_at).getTime() : Date.now(),
                                });
                            });

                        // 2. Preserve any local custom metadata, but ensure completed backend status ALWAYS WINS over stale 'pending'
                        prev.forEach((o) => {
                            const idStr = String(o.id);
                            if (!DELETED_IDS.has(o.id) && !DELETED_IDS.has(idStr)) {
                                if (opsMap.has(idStr)) {
                                    const backendOp = opsMap.get(idStr);
                                    opsMap.set(idStr, {
                                        ...o,
                                        ...backendOp,
                                        riskLevel: backendOp.riskLevel,
                                        riskScore: backendOp.riskScore,
                                    });
                                } else {
                                    // In-flight active jobs currently processing
                                    opsMap.set(idStr, o);
                                }
                            }
                        });

                        // 3. Sort newest first (highest ID first)
                        const merged = Array.from(opsMap.values())
                            .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0))
                            .slice(0, MAX_ENTRIES);

                        writeStorage(merged);
                        return merged;
                    });
                })
                .catch(() => {});
        };

        syncBackendJobs();
        const interval = setInterval(syncBackendJobs, 4000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    const addOperation = useCallback((op) => {
        setOperations((prev) => {
            // Move to top if already exists (dedup), otherwise prepend
            const filtered = prev.filter((o) => o.id !== op.id && String(o.id) !== String(op.id));
            const next = [op, ...filtered].slice(0, MAX_ENTRIES);
            writeStorage(next);
            return next;
        });
    }, []);

    const updateOperation = useCallback((id, patch) => {
        setOperations((prev) => {
            const next = prev.map((o) => (o.id === id || String(o.id) === String(id) ? { ...o, ...patch } : o));
            writeStorage(next);
            return next;
        });
    }, []);

    const removeOperation = useCallback((id) => {
        setOperations((prev) => {
            const next = prev.filter((o) => o.id !== id && String(o.id) !== String(id));
            writeStorage(next);
            return next;
        });
    }, []);

    const clearHistory = useCallback(() => {
        writeStorage([]);
        setOperations([]);
    }, []);

    return { operations, addOperation, updateOperation, removeOperation, clearHistory };
}
