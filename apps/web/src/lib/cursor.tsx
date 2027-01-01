import React, { createContext, useContext, useEffect, useState } from 'react';

export type CursorMode = 'custom' | 'system';

const CURSOR_STORAGE_KEY = 'portfolio_cursor';

function readInitialCursor(): CursorMode {
  try {
    const saved = localStorage.getItem(CURSOR_STORAGE_KEY);
    if (saved === 'system' || saved === 'custom') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'custom';
}

interface CursorContextValue {
  cursorMode: CursorMode;
  setCursorMode: (mode: CursorMode) => void;
  toggleCursorMode: () => void;
}

const CursorContext = createContext<CursorContextValue | null>(null);

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [cursorMode, setCursorModeState] =
    useState<CursorMode>(readInitialCursor);

  useEffect(() => {
    try {
      localStorage.setItem(CURSOR_STORAGE_KEY, cursorMode);
    } catch {
      // Ignore storage access errors
    }
  }, [cursorMode]);

  const setCursorMode = (mode: CursorMode) => setCursorModeState(mode);
  const toggleCursorMode = () =>
    setCursorModeState((prev) => (prev === 'custom' ? 'system' : 'custom'));

  return (
    <CursorContext.Provider
      value={{ cursorMode, setCursorMode, toggleCursorMode }}
    >
      {children}
    </CursorContext.Provider>
  );
}

export function useCursorMode(): CursorContextValue {
  const ctx = useContext(CursorContext);
  if (!ctx) {
    throw new Error('useCursorMode must be used inside CursorProvider');
  }
  return ctx;
}
