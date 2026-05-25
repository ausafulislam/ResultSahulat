import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Icon from '@/lib/icons';

export const metadata: Metadata = {
  title: 'Page Not Found | ResultSahulat',
  description: 'The page you are looking for does not exist or has been moved. Search for your BSEK or BIEK board exam results.',
};

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen px-5">
      <div className="text-center max-w-[600px] p-8 sm:p-10 bg-secondary-background rounded-base border-2 border-border shadow-shadow">
        <div className="w-16 h-16 mx-auto mb-5 bg-main rounded-base flex items-center justify-center text-main-foreground text-3xl border-2 border-border">
          <Icon name="search" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-heading text-foreground mb-4">Oops! Page Not Found</h1>
        <p className="text-foreground/70 text-base sm:text-lg font-base leading-relaxed mb-7">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <div className="flex gap-4 justify-center flex-wrap max-sm:flex-col">
          <Link href="/">
            <Button size="lg"><Icon name="home" /> Go Home</Button>
          </Link>
          <Link href="/#classSection">
            <Button variant="neutral" size="lg"><Icon name="search" /> Search Results</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
