'use client';

import { useRef, useState } from 'react';
import type { SearchResult } from '@/lib/types';
import { normalizeResult, calcPercentage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
// AlertDialog used for Notifications Blocked guide (instructional/blocking dialog)
// Image save errors now use Sonner toasts exclusively
import { toast } from "sonner";
import Icon from '@/lib/icons';
import { ensurePushSubscription } from '@/lib/notifications';

interface Props {
  result: SearchResult;
  classNum: number;
  hasInstitute: boolean;
  hasFaculty?: boolean;
  facultyText?: string;
  resultTypeText?: string;
}

const grades: { min: number; max: number; title: string; emoji: string; message: string; quote: string }[] = [
  { min: 90, max: 100, title: 'Outstanding!', emoji: '\u{1F3C6}', message: "You're a true genius! Keep reaching for the stars!", quote: '"The future belongs to those who believe in the beauty of their dreams." \u2014 Eleanor Roosevelt' },
  { min: 80, max: 89, title: 'Excellent!', emoji: '\u{1F31F}', message: 'Your hard work and dedication shine brightly!', quote: '"Success is not final, failure is not fatal: it is the courage to continue that counts." \u2014 Winston Churchill' },
  { min: 70, max: 79, title: 'Great Job!', emoji: '\u{1F3AF}', message: 'You are on the right path to greatness! Keep going!', quote: '"The only way to do great work is to love what you do." \u2014 Steve Jobs' },
  { min: 60, max: 69, title: 'Well Done!', emoji: '\u{1F4AA}', message: 'Your efforts are paying off. Consistency is key!', quote: '"Success is the sum of small efforts, repeated day in and day out." \u2014 Robert Collier' },
  { min: 50, max: 59, title: 'Good Effort!', emoji: '\u{1F44D}', message: 'Every step forward is progress. Keep pushing!', quote: '"It does not matter how slowly you go as long as you do not stop." \u2014 Confucius' },
  { min: 40, max: 49, title: 'Keep Trying!', emoji: '\u{1F4C8}', message: 'You passed! Use this as motivation to aim higher!', quote: '"Believe you can and you are halfway there." \u2014 Theodore Roosevelt' },
  { min: 33, max: 39, title: 'Just Passed!', emoji: '\u2728', message: 'You made it through! Next time, give it your all!', quote: '"Failure is the condiment that gives success its flavor." \u2014 Truman Capote' },
  { min: 0, max: 32, title: 'Never Give Up!', emoji: '\u{1F331}', message: 'This is not the end. Every great success has a story of struggle.', quote: '"Our greatest glory is not in never falling, but in rising every time we fall." \u2014 Confucius' },
];

function getGradeInfo(pct: number) {
  return grades.find(g => pct >= g.min && pct <= g.max) || grades[grades.length - 1];
}

export default function IndividualResultCard({ result, classNum, hasInstitute }: Props) {
  const r = normalizeResult(result);
  const pct = parseFloat(calcPercentage(r.obtMarks, r.totalMarks));
  const grade = getGradeInfo(pct);
  const cardRef = useRef<HTMLDivElement>(null);
  const isPass = r.isPass;
  const [origin] = useState(() => typeof window !== 'undefined' ? window.location.origin : '');
  const [showNotificationGuide, setShowNotificationGuide] = useState(false);
  const pendingSaveRef = useRef(false);

  const siteUrl = origin || '';

  const doSaveImage = async () => {
    try {
      if (!cardRef.current) return;
      const { toCanvas, getFontEmbedCSS } = await import('html-to-image');
      let fontEmbedCSS = '';
      try {
        fontEmbedCSS = await getFontEmbedCSS(cardRef.current);
      } catch {
        fontEmbedCSS = '';
      }
      const canvas = await toCanvas(cardRef.current, {
        cacheBust: true,
        fontEmbedCSS,
        pixelRatio: 2,
        style: {
          overflow: 'visible',
          margin: '0',
          width: '750px',
        },
      });
      const link = document.createElement('a');
      link.download = `ResultCard_${r.rollNo}_Class${classNum}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Image saved successfully', { description: `Result card for ${r.rollNo} saved as PNG` });
    } catch (e) {
      console.error('Save image failed:', e);
      toast.error('Could not save image', { description: 'Please try again or use the PDF option instead' });
    }
  };

  const handleSaveImage = async () => {
    const subscribed = await ensurePushSubscription();
    if (subscribed) {
      doSaveImage();
    } else if (Notification.permission === 'denied') {
      pendingSaveRef.current = true;
      setShowNotificationGuide(true);
    } else {
      doSaveImage();
    }
  };

  const shareText = `🎓 Check out my Class ${classNum} result (Roll No: ${r.rollNo}) on ResultSahulat!\n\n📊 Grade: ${r.grade}\n📈 Percentage: ${pct}%\n\nEasily search board exam results for BSEK & BIEK — fast, free, and reliable.\n\n#ResultSahulat #BoardResults #BSEK #BIEK #ExamResults #KarachiBoards #ResultFinder`;
  const encodedShareText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(siteUrl);

  const socialLinks = [
    { name: 'Facebook', icon: 'facebook', color: '#1877F2', url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShareText}` },
    { name: 'X (Twitter)', icon: 'twitter', color: '#000', url: `https://twitter.com/intent/tweet?text=${encodedShareText}&url=${encodedUrl}` },
    { name: 'WhatsApp', icon: 'whatsapp', color: '#25D366', url: `https://wa.me/?text=${encodedShareText}%20${encodedUrl}` },
    { name: 'LinkedIn', icon: 'linkedin', color: '#0A66C2', url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { name: 'Telegram', icon: 'telegram', color: '#0088CC', url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedShareText}` },
  ];

  const handleShare = async (url: string) => {
    try {
      await navigator.clipboard.writeText(shareText);
      toast.info('Share text copied!', { description: 'Result details copied to clipboard' });
    } catch {
      // clipboard not available, still open the share link
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-[1100px] mx-auto my-5 px-3 sm:px-5">
      <div className="w-full overflow-x-auto py-2">
        <div className="min-w-[750px] px-3 mx-auto">
          {/* Landscape Card */}
          <div ref={cardRef} className="bg-secondary-background rounded-base overflow-hidden border-2 border-border shadow-shadow relative w-[750px] mx-auto">
        {/* Watermark */}
        <div className="absolute inset-0 pointer-events-none -z-10 opacity-[0.28]" style={{ background: `url(${origin || '/watermark.jpg'}) center/contain no-repeat` }} />
        {/* Header Row */}
        <div className={`flex items-center justify-between px-7 py-5 text-main-foreground border-b-2 border-border ${isPass ? 'bg-success' : 'bg-danger'}`}>
            <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-base flex items-center justify-center text-3xl border-2 border-border bg-main-foreground/20">
              {grade.emoji}
            </div>
            <div>
              <h2 className="text-lg font-heading leading-tight">{grade.title}</h2>
              <p className="text-xs sm:text-sm opacity-90 font-base mt-0.5">{grade.message}</p>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-block px-4 py-1 rounded-base text-xs sm:text-sm font-heading border-2 border-border ${isPass ? 'bg-white/20 text-main-foreground' : 'bg-white/20 text-main-foreground'}`}>
              {isPass ? 'PASS' : 'FAIL'} &mdash; Class {classNum}
            </span>
            <div className="text-lg sm:text-xl font-heading mt-1">{pct}%</div>
          </div>
        </div>

        {/* Quote */}
        {isPass && (
          <div className="px-5 sm:px-7 py-3 bg-background border-b-2 border-border text-center">
            <p className="text-[11px] sm:text-xs font-base text-foreground/70 italic leading-relaxed">{grade.quote}</p>
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-4 gap-4 px-5 sm:px-7 py-4 bg-secondary-background border-b-2 border-border">
          <div>
            <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">Roll Number</label>
            <span className="text-sm font-base text-foreground">{r.rollNo}</span>
          </div>
          <div>
            <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">Student Name</label>
            <span className="text-sm font-base text-foreground">{r.studentName}</span>
          </div>
          <div>
            <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">Father&apos;s Name</label>
            <span className="text-sm font-base text-foreground">{r.fatherName}</span>
          </div>
          <div>
            <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">DOB</label>
            <span className="text-sm font-base text-foreground">{result.dob || '-'}</span>
          </div>
          {hasInstitute && (
            <div className="col-span-4">
              <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">Institute</label>
              <span className="text-sm font-base text-foreground">{r.instituteCode}{result.instituteName ? ` — ${result.instituteName}` : ''}</span>
            </div>
          )}
        </div>

        {/* Marks Row */}
        <div className="flex items-center justify-center gap-4 px-7 py-4 bg-background border-b-2 border-border flex-nowrap">
          <div className="text-center p-2 sm:p-3 bg-secondary-background rounded-base min-w-[70px] sm:min-w-[90px] border-2 border-border">
            <label className="block text-[10px] text-foreground/60 uppercase mb-0.5 font-heading">Obtained</label>
            <span className="text-base sm:text-lg font-heading text-foreground">{r.obtMarks}</span>
          </div>
          <span className="text-base sm:text-lg text-border font-heading">/</span>
          <div className="text-center p-2 sm:p-3 bg-secondary-background rounded-base min-w-[70px] sm:min-w-[90px] border-2 border-border">
            <label className="block text-[10px] text-foreground/60 uppercase mb-0.5 font-heading">Total</label>
            <span className="text-base sm:text-lg font-heading text-foreground">{r.totalMarks}</span>
          </div>
          <div className="text-center p-2 sm:p-3 bg-main rounded-base min-w-[80px] sm:min-w-[100px] border-2 border-border">
            <label className="block text-[10px] text-main-foreground/80 uppercase mb-0.5 font-heading">Percentage</label>
            <span className="text-base sm:text-lg font-heading text-main-foreground">{pct}%</span>
          </div>
          <div className="text-center p-2 sm:p-3 bg-secondary-background rounded-base min-w-[70px] sm:min-w-[90px] border-2 border-border">
            <label className="block text-[10px] text-foreground/60 uppercase mb-0.5 font-heading">Grade</label>
            <span className="inline-block px-3 py-1 bg-main text-main-foreground rounded-base text-sm sm:text-base font-heading border-2 border-border">{r.grade}</span>
          </div>
        </div>

        {/* Failed Subjects */}
        {r.hasFailed && (
          <div className="px-5 sm:px-7 py-3 bg-danger/10 border-b-2 border-border">
            <div className="flex items-center gap-2 font-heading mb-1.5 text-xs text-foreground">
              <Icon name="alertTriangle" className="text-sm" /> Failed Subjects
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-3 py-1 bg-danger text-main-foreground rounded-base text-xs font-base border-2 border-border">{r.failedSubjects}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 sm:px-7 py-3 bg-background text-center border-t-2 border-border">
          <p className="text-[10px] sm:text-[11px] text-foreground font-base leading-relaxed">
            ResultSahulat &mdash; Result Finder &bull; {origin.replace('https://', '').replace('http://', '')} &bull; Generated on {new Date().toLocaleDateString('en-PK')}
          </p>
        </div>
      </div>
        </div>
      </div>

      {/* Actions */}
      <div className="max-w-[750px] mx-auto mt-5 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
          <Button onClick={handleSaveImage} size="lg">
            <Icon name="download" /> Save as Image
          </Button>
        </div>

        {/* Social Share */}
        <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-heading text-foreground mb-3 flex items-center gap-2">
            <Icon name="share" className="text-main" /> Share your result
          </p>
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
            {socialLinks.map(social => (
              <button
                key={social.name}
                onClick={() => handleShare(social.url)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-base text-sm font-base text-white no-underline border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none cursor-pointer"
                style={{ backgroundColor: social.color }}
              >
                <Icon name={social.icon} className="text-base" style={{ color: '#fff' }} />
                <span className="hidden sm:inline" style={{ color: '#fff' }}>{social.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notification Blocked Guide */}
      <AlertDialog open={showNotificationGuide} onOpenChange={(open) => {
        setShowNotificationGuide(open);
        if (!open && pendingSaveRef.current) {
          pendingSaveRef.current = false;
          doSaveImage();
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="w-14 h-14 mx-auto mb-2 bg-danger rounded-base flex items-center justify-center text-3xl text-main-foreground border-2 border-border">
              <Icon name="bellOff" />
            </div>
            <AlertDialogTitle className="text-center text-lg">Notifications Blocked</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-foreground/70 font-base text-sm space-y-2">
              <p>To allow notifications:</p>
              <div className="text-left space-y-1.5 text-xs">
                <p><strong>Browser:</strong> Site Settings → Notifications → Allow → Reload</p>
                <p><strong>Mobile App:</strong> Settings → Apps → ResultSahulat → Notifications → Allow</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction asChild>
              <Button onClick={() => setShowNotificationGuide(false)}>Got it</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
