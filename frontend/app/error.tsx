'use client';

import { Button } from '@/components/ui/button';
import Icon from '@/lib/icons';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-[70vh] px-5">
      <div className="text-center max-w-[600px] p-8 sm:p-10 bg-secondary-background rounded-base border-2 border-border shadow-shadow">
        <div className="w-16 h-16 mx-auto mb-5 bg-main rounded-base flex items-center justify-center text-main-foreground text-3xl border-2 border-border">
          <Icon name="alertTriangle" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-heading text-foreground mb-4">Something Went Wrong</h1>
        <p className="text-foreground/70 text-base sm:text-lg font-base leading-relaxed mb-7">An unexpected error occurred. Please try again.</p>
        <Button onClick={() => reset()} size="lg">
          <Icon name="refresh" /> Try Again
        </Button>
      </div>
    </div>
  );
}
