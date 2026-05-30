'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { toast } from "sonner";
import Icon from '@/lib/icons';
import { usePwa } from '@/lib/pwa';

export default function InstallPrompt() {
  const { handleInstall, isStandalone, canInstall } = usePwa();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  const onInstall = async () => {
    const outcome = await handleInstall();
    if (outcome === 'accepted') {
      toast.success('App installed!', { description: 'ResultSahulat is now available on your device' });
    }
  };

  if (!mounted || isStandalone || canInstall !== true) return null;

  return (
    <div className="bg-background border-2 border-border rounded-base shadow-shadow px-4 sm:px-5 py-3 sm:py-3.5 mb-6 sm:mb-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3">
          <Image src="/logo.svg" alt="ResultSahulat App" width={36} height={36} className="shrink-0 rounded-base border-2 border-border" />
          <div className="text-center sm:text-left">
            <p className="text-sm font-heading text-foreground m-0">Get ResultSahulat App</p>
            <p className="text-xs text-foreground/60 m-0 mt-0.5">Fast and easy access to board exam results</p>
          </div>
        </div>
        <button
          onClick={onInstall}
          className="flex items-center gap-2 px-4 py-1.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
        >
          <Icon name="download" className="text-sm" />
          Install
        </button>
      </div>
    </div>
  );
}
