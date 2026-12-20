'use client';

import * as React from 'react';

export type SaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';

interface UseAutosaveOptions<T> {
  storageKey: string;
  value: T;
  enabled: boolean;
  delayMs?: number;
  onSave: (payload: T) => Promise<void>;
}

/**
 * Reliable debounced autosave with serialized in-flight queue,
 * network-failure retry, sessionStorage crash recovery, and beforeunload guard.
 */
export function useAutosave<T>({
  storageKey,
  value,
  enabled,
  delayMs = 1200,
  onSave,
}: UseAutosaveOptions<T>) {
  const [status, setStatus] = React.useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = React.useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const lastSerializedRef = React.useRef<string>('');
  const pendingRef = React.useRef<T | null>(null);
  const inFlightRef = React.useRef(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = React.useRef(onSave);
  onSaveRef.current = onSave;

  const markBaseline = React.useCallback((baselineValue: T) => {
    lastSerializedRef.current = JSON.stringify(baselineValue);
    pendingRef.current = null;
    setStatus('saved');
    setErrorMessage(null);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // ignore storage quota errors
      }
    }
  }, [storageKey]);

  const flush = React.useCallback(async () => {
    if (inFlightRef.current || !pendingRef.current) return;

    const payload = pendingRef.current;
    const serialized = JSON.stringify(payload);
    pendingRef.current = null;
    inFlightRef.current = true;
    setStatus('saving');
    setErrorMessage(null);

    try {
      await onSaveRef.current(payload);
      lastSerializedRef.current = serialized;
      setLastSavedAt(new Date());
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      }
      if (!pendingRef.current) {
        setStatus('saved');
      }
    } catch (err) {
      pendingRef.current = payload;
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Autosave failed');
    } finally {
      inFlightRef.current = false;
      if (pendingRef.current && !timerRef.current) {
        // Only drain automatically if previous call succeeded
        if (JSON.stringify(pendingRef.current) !== serialized) {
          timerRef.current = setTimeout(() => {
            timerRef.current = null;
            void flush();
          }, 400);
        }
      }
    }
  }, [storageKey]);

  React.useEffect(() => {
    if (!enabled) return;
    const serialized = JSON.stringify(value);
    if (!lastSerializedRef.current) {
      lastSerializedRef.current = serialized;
      return;
    }
    if (serialized === lastSerializedRef.current) return;

    pendingRef.current = value;
    setStatus('unsaved');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(storageKey, serialized);
      } catch {
        // ignore
      }
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void flush();
    }, delayMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [value, enabled, delayMs, flush, storageKey]);

  // Warn before closing tab with unsaved changes
  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (status === 'unsaved' || status === 'saving' || status === 'error') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [status]);

  const readBackup = React.useCallback((): T | null => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }, [storageKey]);

  const clearBackup = React.useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  return {
    status,
    lastSavedAt,
    errorMessage,
    saveNow: flush,
    markBaseline,
    readBackup,
    clearBackup,
  };
}
