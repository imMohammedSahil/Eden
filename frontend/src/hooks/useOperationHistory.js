/**
 * useOperationHistory.js
 * Persists Eden operation history to localStorage.
 * Deduplicates by id, caps at 50 entries, syncs across tabs.
 * Automatically synchronizes with backend jobs database to purge deleted records.
 */
import { useState, useEffect, useCallback } from 'react';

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

    // Sync with backend jobs database on mount to purge any deleted jobs
    useEffect(() => {
        let isMounted = true;
        fetch('/api/jobs/')
            .then((res) => (res.ok ? res.json() : null))
            .then((backendJobs) => {
                if (!isMounted || !Array.isArray(backendJobs)) return;
                const validIds = new Set(backendJobs.map((j) => String(j.id)));
                setOperations((prev) => {
                    const synced = prev.filter((o) => validIds.has(String(o.id)));
                    if (synced.length !== prev.length) {
                        writeStorage(synced);
                        return synced;
                    }
                    return prev;
                });
            })
            .catch(() => {});
        return () => {
            isMounted = false;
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
