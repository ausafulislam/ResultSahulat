import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/lib/icons';
import InstallPrompt from '@/components/InstallPrompt';
import PushNotificationManager from '@/components/PushNotificationManager';

export default function Footer() {
  return (
    <footer className="bg-secondary-background border-t-2 border-border">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-8 sm:mb-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 text-xl font-heading text-main no-underline mb-3">
              <Image src="/logo.svg" alt="ResultSahulat - Board Exam Result Portal" width="32" height="32" className="h-8 w-auto rounded-base border-2 border-border" loading="lazy" />
              <span className="text-foreground">Result<span className="text-main">Sahulat</span></span>
            </Link>
            <p className="text-foreground/60 text-sm leading-relaxed font-base max-w-[250px]">
              Fast and reliable board result search for BSEK and BIEK students across Karachi.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-heading text-foreground mb-3 uppercase tracking-wider">Quick Links</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2">
              {[
                { href: '/class9', label: 'Class 9' },
                { href: '/class10', label: 'Class 10' },
                { href: '/class11', label: 'Class 11' },
                { href: '/class12', label: 'Class 12' },
                { href: '/gazettes', label: 'Gazettes' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Boards */}
          <div>
            <h4 className="text-sm font-heading text-foreground mb-3 uppercase tracking-wider">Boards</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2">
              <li>
                <a href="https://www.bsek.edu.pk" target="_blank" rel="noopener noreferrer" className="text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                  BSEK — Board of Secondary Education Karachi
                </a>
              </li>
              <li>
                <a href="https://www.biek.edu.pk" target="_blank" rel="noopener noreferrer" className="text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                  BIEK — Board of Intermediate Education Karachi
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-heading text-foreground mb-3 uppercase tracking-wider">Connect</h4>
            <div className="flex flex-col gap-2">
              <a href="https://www.linkedin.com/in/ausafulislam" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                <Icon name="linkedin" className="text-lg" /> LinkedIn
              </a>
              <a href="https://github.com/ausafulislam" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                <Icon name="github" className="text-lg" /> GitHub
              </a>
              <a href={process.env.NEXT_PUBLIC_FEEDBACK_URL || "https://forms.gle/16xocSnH1T8tqgRb7"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-foreground/60 text-sm font-base no-underline hover:text-main transition-colors">
                <Icon name="feedback" className="text-lg" /> Feedback
              </a>
            </div>
          </div>
        </div>

        <PushNotificationManager />

        <InstallPrompt />

        <div className="h-px bg-border mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-foreground/50 text-xs font-base">
            &copy; {new Date().getFullYear()} ResultSahulat. All rights reserved.
          </p>
          <p className="text-foreground/50 text-xs font-base">
            Built by{' '}
            <a href="https://www.linkedin.com/in/ausafulislam" target="_blank" rel="noopener noreferrer" className="text-main font-heading no-underline hover:underline">
              ausafulislam
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
