"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

// ============================================
// Types
// ============================================

interface TransitionContextType {
  isTransitioning: boolean;
  pendingHref: string | null;
  startTransition: (href: string) => void;
  completeTransition: () => void;
}

// ============================================
// Context
// ============================================

const TransitionContext = createContext<TransitionContextType | null>(null);

// ============================================
// Provider
// ============================================

export function TransitionProvider({ children }: { children: ReactNode }) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const busyRef = useRef(false);

  const startTransition = useCallback((href: string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setPendingHref(href);
    setIsTransitioning(true);
  }, []);

  const completeTransition = useCallback(() => {
    if (!busyRef.current) return;
    busyRef.current = false;
    setPendingHref(null);
    setIsTransitioning(false);
  }, []);

  return (
    <TransitionContext.Provider
      value={{ isTransitioning, pendingHref, startTransition, completeTransition }}
    >
      {children}
    </TransitionContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useTransition() {
  const context = useContext(TransitionContext);
  if (!context) {
    throw new Error("useTransition must be used within a TransitionProvider");
  }
  return context;
}
