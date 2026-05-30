'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { usePwa } from '@/lib/pwa';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from '@/components/ui/drawer';

export default function InstallDrawer() {
  const { handleInstall, isStandalone, canInstall } = usePwa();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (isStandalone || canInstall !== true) return;
    const timer = setTimeout(() => setOpen(true), 15000);
    return () => clearTimeout(timer);
  }, [mounted, isStandalone, canInstall]);

  if (!mounted || isStandalone || canInstall !== true) return null;

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="inset-x-0 bottom-0 rounded-t-base">
        <DrawerTitle className="sr-only">Install ResultSahulat App</DrawerTitle>
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 sm:gap-8 px-6 sm:px-8 py-5 sm:py-6">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <Image
              src="/logo.svg"
              alt="ResultSahulat App"
              width={40}
              height={40}
              className="rounded-[10px] border-2 border-border shadow-shadow shrink-0"
            />
            <div>
              <p className="text-sm font-heading text-foreground m-0">Get ResultSahulat App</p>
              <p className="text-xs text-foreground/60 m-0 mt-0.5">Install for quick access to board exam results.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto sm:ml-auto">
            <button
              onClick={async () => {
                await handleInstall();
                setOpen(false);
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 text-sm font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
            >
              Install
            </button>
            <DrawerClose asChild>
              <button className="w-full sm:w-auto flex items-center justify-center px-5 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                Maybe Later
              </button>
            </DrawerClose>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
