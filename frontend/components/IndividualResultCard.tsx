'use client';

import { useRef, useState, useCallback } from 'react';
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
import Icon from '@/lib/icons';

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

function buildPrintHtml(r: ReturnType<typeof normalizeResult>, pct: number, grade: (typeof grades)[number], classNum: number, hasInstitute: boolean, isPass: boolean, siteUrl: string) {
  return `<!DOCTYPE html><html><head><title>Result Card - Class ${classNum}</title><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Poppins',sans-serif;padding:15px;background:white;display:flex;flex-direction:column;align-items:center;min-height:100vh}
    .wm{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:0.28;background:url('${siteUrl}/watermark.jpg') center/contain no-repeat;user-select:none}
    .pc{max-width:900px;width:100%;background:white;border:2px solid #000;border-radius:5px;overflow:hidden;box-shadow:4px 4px 0 0 #000;margin:auto}
    .ch{background:${isPass ? 'linear-gradient(135deg,#2D8F4F,#3DAF65,#5BC87D)' : 'linear-gradient(135deg,#CC3333,#E85555)'};padding:20px 30px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #000}
    .cl{display:flex;align-items:center;gap:16px}
    .cl .emoji{font-size:2.8rem;line-height:1}
    .cl .ct h2{font-size:1.3rem;font-weight:700;color:#fff}
    .cl .ct p{font-size:0.8rem;color:#fff;opacity:0.9;margin-top:2px}
    .cr{text-align:right}
    .cr .rb{display:inline-block;padding:6px 18px;background:rgba(255,255,255,0.2);border-radius:5px;font-size:0.9rem;font-weight:700;border:2px solid #000;color:#fff;margin-bottom:4px}
    .cr .pctg{display:block;font-size:1.1rem;font-weight:700;color:#fff;margin-top:4px}
    .qt{padding:14px 30px;background:#FFF3E0;border-bottom:2px solid #000;text-align:center;font-style:italic;font-size:0.82rem;color:#000;font-weight:500}
    .mi{padding:18px 30px;background:white;border-bottom:2px solid #000;display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px}
    .mi .ii label{display:block;font-size:0.65rem;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:3px;font-weight:700;color:#000}
    .mi .ii .v{font-size:0.9rem;font-weight:500;color:#000}
    .ms{padding:16px 30px;background:#F8FAFF;border-bottom:2px solid #000;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap}
    .ms .mi2{text-align:center;padding:10px 18px;background:white;border-radius:5px;min-width:80px;border:2px solid #000}
    .ms .mi2 label{display:block;font-size:0.6rem;text-transform:uppercase;margin-bottom:2px;font-weight:700;color:#000}
    .ms .mi2 .mv{font-size:1.1rem;font-weight:700;color:#000}
    .ms .hi .mv{color:#5A7EF2}
    .ms .sep{font-size:1.2rem;font-weight:700;color:#000}
    .ms .gb{display:inline-block;padding:5px 14px;background:#5A7EF2;color:#fff;border-radius:5px;font-size:1rem;font-weight:700;border:2px solid #000}
    ${r.hasFailed ? `.fs{padding:12px 30px;background:#E85555;border-bottom:2px solid #000}.fs .fh{display:flex;align-items:center;gap:8px;font-weight:600;margin-bottom:6px;font-size:0.85rem;color:#fff}.fs .fl{display:flex;flex-wrap:wrap;gap:6px}.fs .fl .fi2{padding:4px 10px;background:rgba(255,255,255,0.2);border-radius:5px;font-size:0.78rem;font-weight:500;color:#fff;border:2px solid #000}` : ''}
    .cf{padding:12px 30px;background:white;text-align:center}
    .cf .ft{font-size:0.72rem;color:#000}
    @media print{body{padding:10px;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pc{box-shadow:none}.wm{opacity:0.25}}
  </style></head><body>
    <div class="wm"></div>
    <div class="pc">
      <div class="ch">
        <div class="cl">
          <div class="emoji">${grade.emoji}</div>
          <div class="ct"><h2>${grade.title}</h2><p>${grade.message}</p></div>
        </div>
        <div class="cr">
          <div class="rb">${isPass ? 'PASS' : 'FAIL'} &mdash; Class ${classNum}</div>
          <span class="pctg">${pct}%</span>
        </div>
      </div>
      ${isPass ? `<div class="qt">${grade.quote}</div>` : ''}
      <div class="mi">
        <div class="ii"><label>Roll Number</label><div class="v">${r.rollNo}</div></div>
        <div class="ii"><label>Student Name</label><div class="v">${r.studentName}</div></div>
        <div class="ii"><label>Father\u2019s Name</label><div class="v">${r.fatherName}</div></div>
        ${hasInstitute ? `<div class="ii"><label>Institute</label><div class="v">${r.instituteCode}</div></div>` : '<div class="ii"></div>'}
      </div>
      <div class="ms">
        <div class="mi2"><label>Obtained</label><div class="mv">${r.obtMarks}</div></div>
        <div class="sep">/</div>
        <div class="mi2"><label>Total</label><div class="mv">${r.totalMarks}</div></div>
        <div class="mi2 hi"><label>Percentage</label><div class="mv">${pct}%</div></div>
        <div class="mi2"><label>Grade</label><div class="gb">${r.grade}</div></div>
      </div>
      ${r.hasFailed ? `<div class="fs"><div class="fh"><svg style="width:1rem;flex-shrink:0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>Failed Subjects</div><div class="fl"><span class="fi2">${r.failedSubjects}</span></div></div>` : ''}
      <div class="cf"><p class="ft">ResultSahulat &mdash; Result Finder &bull; ${siteUrl.replace('https://','')}</p></div>
    </div>
  </body></html>`;
}

export default function IndividualResultCard({ result, classNum, hasInstitute }: Props) {
  const r = normalizeResult(result);
  const pct = parseFloat(calcPercentage(r.obtMarks, r.totalMarks));
  const grade = getGradeInfo(pct);
  const cardRef = useRef<HTMLDivElement>(null);
  const isPass = r.isPass;
  const [origin] = useState(() => typeof window !== 'undefined' ? window.location.origin : '');
  const [showPdfTip, setShowPdfTip] = useState(false);
  const [showImageError, setShowImageError] = useState(false);
  const [showPopupError, setShowPopupError] = useState(false);

  const siteUrl = origin || '';

  const handleSaveImage = async () => {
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
          width: '900px',
        },
      });
      const link = document.createElement('a');
      link.download = `ResultCard_${r.rollNo}_Class${classNum}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('Save image failed:', e);
      setShowImageError(true);
    }
  };

  const doPrint = useCallback(() => {
    setShowPdfTip(false);
    const pw = window.open('', '_blank');
    if (!pw) { setShowPopupError(true); return; }
    pw.document.write(buildPrintHtml(r, pct, grade, classNum, hasInstitute, isPass, siteUrl));
    pw.document.close();
    setTimeout(() => pw.print(), 500);
  }, [r, pct, grade, classNum, hasInstitute, isPass, siteUrl]);

  const shareText = `🎓 Check out my Class ${classNum} result on ResultSahulat!\n\n📊 Grade: ${r.grade}\n📈 Percentage: ${pct}%\n\nEasily search board exam results for BSEK & BIEK — fast, free, and reliable.\n\n#ResultSahulat #BoardResults #BSEK #BIEK #ExamResults #KarachiBoards #ResultFinder`;
  const encodedShareText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(siteUrl);

  const socialLinks = [
    { name: 'Facebook', icon: 'facebook', color: '#1877F2', url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShareText}` },
    { name: 'X (Twitter)', icon: 'twitter', color: '#000', url: `https://twitter.com/intent/tweet?text=${encodedShareText}&url=${encodedUrl}` },
    { name: 'WhatsApp', icon: 'whatsapp', color: '#25D366', url: `https://wa.me/?text=${encodedShareText}%20${encodedUrl}` },
    { name: 'LinkedIn', icon: 'linkedin', color: '#0A66C2', url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { name: 'Telegram', icon: 'telegram', color: '#0088CC', url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedShareText}` },
  ];

  return (
    <div className="max-w-[1100px] mx-auto my-5 px-3 sm:px-5">
      <div className="w-full overflow-x-auto py-2">
        <div className="min-w-[900px] px-3 mx-auto">
          {/* Landscape Card */}
          <div ref={cardRef} className="bg-secondary-background rounded-base overflow-hidden border-2 border-border shadow-shadow relative w-[900px] mx-auto">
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
          {hasInstitute ? (
            <div>
              <label className="block text-[10px] text-foreground/60 uppercase tracking-wider mb-1 font-heading">Institute</label>
              <span className="text-sm font-base text-foreground">{r.instituteCode}</span>
            </div>
          ) : <div />}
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
      <div className="max-w-[900px] mx-auto mt-5 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
          <Button onClick={handleSaveImage} size="lg">
            <Icon name="download" /> Save as Image
          </Button>
          <Button onClick={() => setShowPdfTip(true)} variant="neutral" size="lg">
            <Icon name="printer" /> Print PDF
          </Button>
        </div>

        {/* Social Share */}
        <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-heading text-foreground mb-3 flex items-center gap-2">
            <Icon name="share" className="text-main" /> Share your result
          </p>
          <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
            {socialLinks.map(social => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-base text-sm font-base text-white no-underline border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
                style={{ backgroundColor: social.color }}
              >
                <Icon name={social.icon} className="text-base" style={{ color: '#fff' }} />
                <span className="hidden sm:inline" style={{ color: '#fff' }}>{social.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* PDF Tip Dialog */}
      <AlertDialog open={showPdfTip} onOpenChange={setShowPdfTip}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="w-14 h-14 mx-auto mb-2 bg-background rounded-base flex items-center justify-center text-3xl text-foreground border-2 border-border">
              <Icon name="printer" />
            </div>
            <AlertDialogTitle className="text-center text-lg">Print as PDF</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-foreground/70 font-base text-sm">
              When the print window opens, click on <strong>&quot;Destination&quot;</strong> and select <strong>&quot;Save as PDF&quot;</strong> to download.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction asChild>
              <Button onClick={doPrint}><Icon name="printer" /> Continue</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Image Save Error Dialog */}
      <AlertDialog open={showImageError} onOpenChange={setShowImageError}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="w-14 h-14 mx-auto mb-2 bg-danger rounded-base flex items-center justify-center text-3xl text-main-foreground border-2 border-border">
              <Icon name="alertTriangle" />
            </div>
            <AlertDialogTitle className="text-center text-lg">Save Failed</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-foreground/70 font-base text-sm">
              Could not save image. Please try again or use the PDF option instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction asChild>
              <Button onClick={() => setShowImageError(false)}>OK</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Popup Error Dialog */}
      <AlertDialog open={showPopupError} onOpenChange={setShowPopupError}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="w-14 h-14 mx-auto mb-2 bg-danger rounded-base flex items-center justify-center text-3xl text-main-foreground border-2 border-border">
              <Icon name="alertTriangle" />
            </div>
            <AlertDialogTitle className="text-center text-lg">Popup Blocked</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-foreground/70 font-base text-sm">
              Please allow popups in your browser settings to print the result card.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction asChild>
              <Button onClick={() => setShowPopupError(false)}>OK</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
