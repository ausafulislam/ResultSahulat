'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import Icon from '@/lib/icons';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
  children?: ReactNode;
}

export default function PdfTipDialog({ open, onOpenChange, onContinue, children }: Props) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 z-50 w-8 h-8 flex items-center justify-center rounded-base border-2 border-border bg-background text-foreground hover:bg-secondary-background cursor-pointer"
          aria-label="Close"
        >
          <Icon name="x" className="text-base" />
        </button>
        <AlertDialogHeader>
          <div className="w-14 h-14 mx-auto mb-2 bg-background rounded-base flex items-center justify-center text-3xl text-foreground border-2 border-border">
            <Icon name="printer" />
          </div>
          <AlertDialogTitle className="text-center text-lg">Save as PDF Tip</AlertDialogTitle>
          <AlertDialogDescription className="text-center text-foreground/70 font-base text-sm">
            {children || 'When the print window opens, click on "Destination" and select "Save as PDF" to download.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-center pb-6">
          <AlertDialogAction asChild>
            <Button onClick={onContinue}><Icon name="printer" /> Continue</Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
