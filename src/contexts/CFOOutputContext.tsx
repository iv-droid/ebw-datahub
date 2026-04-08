/**
 * CFOOutputContext
 * 
 * Stores the last CFO Agent output in memory for immediate access
 * by the Documents panel before data is persisted to DB.
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type PersistState = {
  draftId: string | null;
  targetUserId: string | null;
  error: string | null;
  lastAttemptAt: string | null;
};

interface CFOOutputContextType {
  // NOTE: intentionally permissive for emergency interop between
  // different analysis sources that can render into the Documents panel.
  lastOutput: any | null;
  setLastOutput: (output: any | null) => void;
  clearOutput: () => void;

  // Persistence state (for auto-save + recovery)
  persistState: PersistState;
  setPersistState: (state: Partial<PersistState>) => void;
  clearPersistState: () => void;
}

const CFOOutputContext = createContext<CFOOutputContextType | null>(null);

export function CFOOutputProvider({ children }: { children: ReactNode }) {
  const [lastOutput, setLastOutputState] = useState<any | null>(null);
  const [persistState, setPersistStateState] = useState<PersistState>({
    draftId: null,
    targetUserId: null,
    error: null,
    lastAttemptAt: null,
  });

  const setLastOutput = useCallback((output: any | null) => {
    console.log('[CFOOutputContext] Setting last output:', output ? 'has data' : 'null');
    setLastOutputState(output);
  }, []);

  const clearOutput = useCallback(() => {
    setLastOutputState(null);
  }, []);

  const setPersistState = useCallback((state: Partial<PersistState>) => {
    setPersistStateState((prev) => ({
      ...prev,
      ...state,
      lastAttemptAt: new Date().toISOString(),
    }));
  }, []);

  const clearPersistState = useCallback(() => {
    setPersistStateState({
      draftId: null,
      targetUserId: null,
      error: null,
      lastAttemptAt: null,
    });
  }, []);

  return (
    <CFOOutputContext.Provider
      value={{
        lastOutput,
        setLastOutput,
        clearOutput,
        persistState,
        setPersistState,
        clearPersistState,
      }}
    >
      {children}
    </CFOOutputContext.Provider>
  );
}

export function useCFOOutput() {
  const context = useContext(CFOOutputContext);
  if (!context) {
    throw new Error('useCFOOutput must be used within a CFOOutputProvider');
  }
  return context;
}

// Safe hook that doesn't throw if provider is missing
export function useCFOOutputSafe() {
  const context = useContext(CFOOutputContext);
  return context;
}
