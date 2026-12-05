/**
 * useOperationHistory.js
 * Persists Eden operation history to localStorage.
 * Deduplicates by id, caps at 50 entries, syncs across tabs.
 * Automatically synchronizes with backend jobs database to purge deleted records.
 */
import { useState, useEffect, useCallback } from 'react';
import { calcRiskScore } from '../services/riskScoring';
import { getJobs, DEMO_DOSSIERS } from '../services/api';

const isValidOpId = (id) => {
    const s = String(id);
    if (s.startsWith('demo-')) return true;
    const n = Number(id);
    return Number.isFinite(n) && n >= 19 && s !== '20';
};

const opSortKey = (id) => {
    const s = String(id);
    if (s.startsWith('demo-')) return [0, -(Number(s.replace('demo-', '')) || 0)];
    return [1, -(Number(id) || 0)];
};

const compareOps = (a, b) => {
    const [ga, na] = opSortKey(a.id);
    const [gb, nb] = opSortKey(b.id);
    return ga !== gb ? ga - gb : na - nb;
};

const getFullMediaUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http') || url.startsWith('/examples/')) return url;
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
        // Keep bundled demo dossiers and verified operations (#19+, excluding #20)
        const filtered = Array.isArray(parsed)
            ? parsed.filter((o) => isValidOpId(o.id))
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

function mapBackendJobToOp(j) {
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
    const thumbAsset = assets.find((a) => a.asset_type === 'THUMBNAIL');
    const videoAsset = assets.find((a) => a.asset_type === 'VIDEO');
    const frameAsset = assets.find((a) => a.asset_type === 'FRAME_DIRECTORY');
    const rawThumb =
        imageAsset?.file_url ||
        thumbAsset?.file_url ||
        frameAsset?.metadata?.frames?.[0]?.thumbnail_url ||
        null;
    return {
        id: j.id,
        url: j.instagram_url || null,
        label,
        leadClaim,
        riskLevel: level,
        riskScore: score,
        thumbnailUrl: getFullMediaUrl(rawThumb),
        videoUrl: getFullMediaUrl(videoAsset?.file_url || null),
        timestamp: j.created_at ? new Date(j.created_at).getTime() : Date.now(),
    };
}

export function useOperationHistory() {
    const [operations, setOperations] = useState(() => {
        const stored = readStorage();
        if (stored.length > 0) return stored;
        return DEMO_DOSSIERS.map(mapBackendJobToOp).sort(compareOps);
    });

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

                        // 1. Populate from backend completed jobs + bundled demo dossiers
                        backendJobs
                            .filter((j) => j.status === 'COMPLETED' && isValidOpId(j.id))
                            .forEach((j) => {
                                opsMap.set(String(j.id), mapBackendJobToOp(j));
                            });

                        // 2. Preserve any local custom metadata, but ensure completed backend status ALWAYS WINS over stale 'pending'
                        prev.forEach((o) => {
                            const idStr = String(o.id);
                            if (isValidOpId(o.id)) {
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

                        // 3. Keep bundled demo dossiers first, then newest backend jobs
                        const merged = Array.from(opsMap.values())
                            .sort(compareOps)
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
