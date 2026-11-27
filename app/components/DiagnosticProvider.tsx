"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { DiagnosticModal } from "./DiagnosticModal";
import { captureAttribution } from "../lib/attribution";

type DiagnosticContextValue = {
  open: () => void;
  close: () => void;
  isOpen: boolean;
};

const DiagnosticContext = createContext<DiagnosticContextValue>({
  open: () => {},
  close: () => {},
  isOpen: false,
});

export function useDiagnostic(): DiagnosticContextValue {
  return useContext(DiagnosticContext);
}

export function DiagnosticProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState(0);

  // Cada abertura remonta o modal — estado limpo sem setState dentro de effect.
  const open = useCallback(() => {
    setSession((s) => s + 1);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <DiagnosticContext.Provider value={{ open, close, isOpen }}>
      {children}
      <DiagnosticModal key={session} isOpen={isOpen} onClose={close} />
    </DiagnosticContext.Provider>
  );
}
