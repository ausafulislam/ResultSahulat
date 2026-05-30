'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaContextValue {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isIOS: boolean;
  isStandalone: boolean;
  canInstall: boolean | null;
  handleInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

const PwaContext = createContext<PwaContextValue>({
  deferredPrompt: null,
  isIOS: false,
  isStandalone: true,
  canInstall: false,
  handleInstall: async () => 'unavailable' as const,
});

function getIsIOS(): boolean {
  if (typeof window === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !('MSStream' in window);
}

function getIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches || ('standalone' in window.navigator && (window.navigator as Navigator & { standalone?: boolean }).standalone === true);
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS] = useState(getIsIOS);
  const [isStandalone] = useState(getIsStandalone);
  const [canInstall, setCanInstall] = useState<boolean | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (isStandalone) {
      queueMicrotask(() => setCanInstall(false));
      return;
    }

    let resolved = false;

    const handler = (e: Event) => {
      e.preventDefault();
      if (resolved) return;
      resolved = true;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const onInstalled = () => {
      setCanInstall(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        setCanInstall(false);
      }
    }, 15000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', onInstalled);
      clearTimeout(timer);
    };
  }, [isStandalone]);

  const handleInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (result.outcome === 'accepted') {
      setCanInstall(false);
    }
    return result.outcome;
  }, [deferredPrompt]);

  return (
    <PwaContext.Provider value={{ deferredPrompt, isIOS, isStandalone, canInstall, handleInstall }}>
      {children}
    </PwaContext.Provider>
  );
}

export function usePwa() {
  return useContext(PwaContext);
}
