/**
 * useOperationHistory.js
 * Persists Eden operation history to localStorage.
 * Deduplicates by id, caps at 50 entries, syncs across tabs.
 * Automatically synchronizes with backend jobs database to purge deleted records.
 */
import { useState, useEffect, useCallback } from 'react';
import { calcRiskScore } from '../services/riskScoring';
import { getJobs } from '../services/api';

const getFullMediaUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    const mediaPath = cleanPath.startsWith('/media/') ? cleanPath : `/media${cleanPath}`;
    const apiHost = import.meta.env.VITE_API_BASE_URL
        ? import.meta.env.VITE_API_BASE_URL.replace('/api', '')
        : 'http://localhost:8000';
    return `${apiHost}${mediaPath}`;
};

const STORAGE_KEY = 'eden:operations';
const MAX_ENTRIES = 50;

function readStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        // Only keep verified operations (#19, #21, #22) and purge everything older
        const filtered = Array.isArray(parsed)
            ? parsed.filter((o) => Number(o.id) >= 19 && o.id !== 20 && String(o.id) !== '20')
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
            getJobs()
                .then((backendJobs) => {
                    if (!isMounted || !Array.isArray(backendJobs)) return;
                    
                    setOperations((prev) => {
                        const opsMap = new Map();
                        const backendAllIds = new Set(backendJobs.map((j) => String(j.id)));

                        // 1. Populate from backend completed jobs with accurate calculated risk levels
                        backendJobs
                            .filter((j) => j.status === 'COMPLETED' && Number(j.id) >= 19 && j.id !== 20 && String(j.id) !== '20')
                            .forEach((j) => {
                                const claims = j.claims?.length ? j.claims : (j.report?.report_data?.claims || []);
                                const rawScore = j.report?.report_data?.overall_risk_score ?? null;
                                const { score, level } = calcRiskScore(claims, rawScore);
                                const label = j.instagram_url
                                    ? j.instagram_url.replace(/^https?:\/\//, '').replace(/\/$/, '')
                                    : (j.original_filename || 'Local Upload');
                                const firstClaim = claims[0];
                                const leadClaim =
                                    firstClaim?.claim_text ||
                                    firstClaim?.statement ||
                                    firstClaim?.claim ||
                                    firstClaim?.text ||
                                    j.report?.report_data?.summary ||
                                    null;
                                const assets = Array.isArray(j.media_assets) ? j.media_assets : [];
                                const imageAsset = assets.find((a) => a.asset_type === 'IMAGE');
                                const videoAsset = assets.find((a) => a.asset_type === 'VIDEO');
                                const frameAsset = assets.find((a) => a.asset_type === 'FRAME_DIRECTORY');
                                const rawThumb =
                                    imageAsset?.file_url ||
                                    frameAsset?.metadata?.frames?.[0]?.thumbnail_url ||
                                    null;
                                opsMap.set(String(j.id), {
                                    id: j.id,
                                    url: j.instagram_url || null,
                                    label,
                                    leadClaim,
                                    riskLevel: level,
                                    riskScore: score,
                                    thumbnailUrl: getFullMediaUrl(rawThumb),
                                    videoUrl: getFullMediaUrl(videoAsset?.file_url || null),
                                    timestamp: j.created_at ? new Date(j.created_at).getTime() : Date.now(),
                                });
                            });

                        // 2. Preserve any local custom metadata, but ensure completed backend status ALWAYS WINS over stale 'pending'
                        prev.forEach((o) => {
                            const idStr = String(o.id);
                            if (Number(o.id) >= 19 && o.id !== 20 && String(o.id) !== '20') {
                                if (opsMap.has(idStr)) {
                                    const backendOp = opsMap.get(idStr);
                                    opsMap.set(idStr, {
                                        ...o,
                                        ...backendOp,
                                        riskLevel: backendOp.riskLevel,
                                        riskScore: backendOp.riskScore,
                                    });
                                } else if (o.riskLevel === 'pending' && !backendAllIds.has(idStr)) {
                                    // Genuine in-flight job not yet returned by backend
                                    opsMap.set(idStr, o);
                                }
                                // Otherwise: deleted or failed in backend -> purge from localStorage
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
