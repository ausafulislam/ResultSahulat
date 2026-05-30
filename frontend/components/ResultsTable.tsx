'use client';

import { useMemo, useState, useCallback, useRef } from 'react';
import type { SearchResult } from '@/lib/types';
import { normalizeResult, calcPercentage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
// Popup errors now use Sonner toasts exclusively
import { toast } from "sonner";
import Icon from '@/lib/icons';
import PdfTipDialog from '@/components/PdfTipDialog';
import { ensurePushSubscription } from '@/lib/notifications';

interface Props {
  results: SearchResult[];
  hasInstitute: boolean;
  searchDetailsHtml: string;
  classNum: number;
  totalResults: number;
  showPdfBtn?: boolean;
  hasFaculty?: boolean;
  facultyText?: string;
  resultTypeText?: string;
}

type SortOption = 'marks-desc' | 'marks-asc' | 'name-asc' | 'name-desc' | 'roll-asc' | 'roll-desc' | 'pct-desc' | 'pct-asc';

export default function ResultsTable({ results, hasInstitute, searchDetailsHtml, classNum, totalResults, showPdfBtn }: Props) {
  const [sortBy, setSortBy] = useState<SortOption>('marks-desc');
  const [showPdfConfirm, setShowPdfConfirm] = useState(false);
  const [showNotificationGuide, setShowNotificationGuide] = useState(false);
  const pendingPrintRef = useRef(false);

  const sortedResults = useMemo(() => {
    const copy = [...results];
    const withNorm = copy.map(r => ({ raw: r, norm: normalizeResult(r), pct: parseFloat(calcPercentage(r.obtMarks || 0, r.totalMarks || 0)) }));
    switch (sortBy) {
      case 'marks-desc':
        withNorm.sort((a, b) => (b.norm.obtMarks || 0) - (a.norm.obtMarks || 0));
        break;
      case 'marks-asc':
        withNorm.sort((a, b) => (a.norm.obtMarks || 0) - (b.norm.obtMarks || 0));
        break;
      case 'name-asc':
        withNorm.sort((a, b) => a.norm.studentName.localeCompare(b.norm.studentName));
        break;
      case 'name-desc':
        withNorm.sort((a, b) => b.norm.studentName.localeCompare(a.norm.studentName));
        break;
      case 'roll-asc':
        withNorm.sort((a, b) => parseInt(a.norm.rollNo) - parseInt(b.norm.rollNo));
        break;
      case 'roll-desc':
        withNorm.sort((a, b) => parseInt(b.norm.rollNo) - parseInt(a.norm.rollNo));
        break;
      case 'pct-desc':
        withNorm.sort((a, b) => b.pct - a.pct);
        break;
      case 'pct-asc':
        withNorm.sort((a, b) => a.pct - b.pct);
        break;
    }
    return withNorm;
  }, [results, sortBy]);

  const handlePdfDownload = async () => {
    const subscribed = await ensurePushSubscription();
    if (subscribed) {
      setShowPdfConfirm(true);
    } else if (Notification.permission === 'denied') {
      pendingPrintRef.current = true;
      setShowNotificationGuide(true);
    } else {
      setShowPdfConfirm(true);
    }
  };

  const doPrint = useCallback(() => {
    setShowPdfConfirm(false);
    const origin = window.location.origin;
    const pw = window.open('', '_blank');
    if (!pw) {
      toast.error('Popup blocked', { description: 'Please allow popups in your browser settings to print results' });
      return;
    }
    const table = document.getElementById('resultsTable');
    if (!table) return;
    const thead = table.querySelector('thead')?.innerHTML || '';
    let rowsHtml = '';
    sortedResults.forEach((item, idx) => {
      const r = item.norm;
      const pct = item.pct;
      const isFail = !r.isPass;
      let rh = `<tr${isFail ? ' bgcolor="#E85555"' : ''}>`;
      rh += `<td style="text-align:center;font-weight:600;${isFail ? 'color:#fff' : ''}">${idx + 1}</td>`;
      rh += `<td style="font-weight:600;${isFail ? 'color:#fff' : ''}">${r.rollNo}</td>`;
      rh += `<td${isFail ? ' style="color:#fff"' : ''}>${r.studentName}${r.hasFailed ? `<br><small style="font-size:0.7rem;opacity:0.9">\u2716 ${r.failedSubjects}</small>` : ''}</td>`;
      rh += `<td${isFail ? ' style="color:#fff"' : ''}>${r.fatherName}</td>`;
      if (hasInstitute) rh += `<td${isFail ? ' style="color:#fff"' : ''}>${r.instituteCode}</td>`;
      rh += `<td${isFail ? ' style="color:#fff"' : ''}><strong>${r.obtMarks}</strong>/${r.totalMarks}</td>`;
      rh += `<td style="text-align:center">${r.grade}</td>`;
      rh += `<td style="text-align:center">${r.isPass ? '<span class="sp p">Pass</span>' : '<span class="sp f">Fail</span>'}</td>`;
      rh += `<td${isFail ? ' style="color:#fff"' : ''}>${pct}%</td>`;
      rh += '</tr>';
      rowsHtml += rh;
    });
    pw.document.write(`<!DOCTYPE html><html><head><title>Results - Class ${classNum}</title><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet"><style>
      *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Poppins',sans-serif;padding:15px;background:white}
    .wm{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:0.28;background:url('${origin}/watermark.jpg') center/contain no-repeat;user-select:none}
      .ph{text-align:center;margin-bottom:25px;padding-bottom:20px;border-bottom:3px solid #000}
      .ph h1{font-size:1.8rem;margin-bottom:8px;font-weight:700}
      .ph p{color:#000;font-size:0.95rem;margin-bottom:15px}
      .si{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:15px}
      .si .dt{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;background:white;border-radius:5px;font-size:0.8rem;border:2px solid #000}
      .si .dt.hl{background:#5A7EF2;color:white}
      .si .di{display:inline-flex;align-items:center;gap:5px;font-size:0.85rem}
      .si .di strong{color:#000}
      table{width:100%;border-collapse:collapse;font-size:0.85rem;border:2px solid #000}
      th,td{border:1px solid #000;padding:12px 10px;text-align:left}
      th{background:#5A7EF2;font-weight:700;text-transform:uppercase;font-size:0.75rem;letter-spacing:0.5px;color:#fff}
      .sp{display:inline-block;padding:4px 12px;border-radius:5px;font-weight:600;font-size:0.75rem;border:2px solid #000}
      .sp.p{background:#5BC87D;color:#fff}
      .sp.f{background:#E85555;color:#fff}
      .f{margin-top:25px;text-align:center;font-size:0.8rem;color:#000;padding-top:15px;border-top:2px solid #000}
      @media print{body{padding:10px;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:white} @page{size:portrait;margin:5mm}}
    </style></head><body>
      <div class="wm"></div>
      <div class="ph">
        <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:2px;color:#5A7EF2;font-weight:700;margin-bottom:8px">ResultSahulat &mdash; ResultFinder</div>
        <h1>Class ${classNum} Results</h1><p>Board of Secondary Education Karachi</p>${searchDetailsHtml ? `<div class="si">${searchDetailsHtml}</div>` : ''}</div>
      <table><thead>${thead}</thead><tbody>${rowsHtml}</tbody></table>
      <div class="f"><p>ResultSahulat &mdash; ${origin.replace('https://','')} &bull; Generated on ${new Date().toLocaleDateString('en-PK')}</p></div>
    </body></html>`);
    pw.document.close();
    setTimeout(() => pw.print(), 500);
  }, [classNum, hasInstitute, searchDetailsHtml, sortedResults]);

  const sortOptions: { value: SortOption; label: string; icon: string }[] = [
    { value: 'marks-desc', label: 'Marks: Highest', icon: 'arrowUp' },
    { value: 'marks-asc', label: 'Marks: Lowest', icon: 'arrowDown' },
    { value: 'name-asc', label: 'Name: A-Z', icon: 'sortAlphaAsc' },
    { value: 'name-desc', label: 'Name: Z-A', icon: 'sortAlphaDesc' },
    { value: 'roll-asc', label: 'Roll: Ascending', icon: 'sortNumAsc' },
    { value: 'roll-desc', label: 'Roll: Descending', icon: 'sortNumDesc' },
    { value: 'pct-desc', label: 'Percentage: High', icon: 'arrowUp' },
    { value: 'pct-asc', label: 'Percentage: Low', icon: 'arrowDown' },
  ];

  return (
    <div className="max-w-[1100px] mx-auto my-5 px-3 sm:px-5">
      {searchDetailsHtml && (
        <div className="mb-4 sm:mb-5 bg-secondary-background rounded-base p-4 sm:p-5 border-2 border-border shadow-shadow flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-5">
          <div className="flex-1 min-w-0" dangerouslySetInnerHTML={{ __html: searchDetailsHtml }} />
          {showPdfBtn && (
            <Button onClick={handlePdfDownload} variant="neutral" size="lg" className="shrink-0 w-full sm:w-auto">
              <Icon name="cloudDownload" /> Download PDF
            </Button>
          )}
        </div>
      )}

      <div className="mb-4 sm:mb-5 bg-secondary-background rounded-base border-2 border-border shadow-shadow p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-base text-foreground">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-background rounded-base border-2 border-border">
            <Icon name="fileText" className="text-main" /> <strong>{totalResults}</strong> results
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-background rounded-base border-2 border-border">
            <Icon name={sortedResults.length > 0 && !sortedResults[0].norm.isPass ? 'arrowUp' : 'arrowDown'} className="text-main" />
            Sorted
          </span>
        </div>
        <div className="sm:ml-auto w-full sm:w-auto min-w-[200px]">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  <span className="flex items-center gap-2"><Icon name={opt.icon} className="text-main" /> {opt.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow overflow-x-auto max-w-full">
        <table id="resultsTable" className="w-full border-collapse min-w-[900px]">
          <thead className="bg-main">
            <tr>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">#</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Roll No</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Name</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Father</th>
              {hasInstitute && <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Institute</th>}
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Marks</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Grade</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">Status</th>
              <th className="p-3 sm:p-[16px_14px] text-left text-[10px] sm:text-xs font-heading text-main-foreground uppercase tracking-wider border-b-2 border-border border-r-2 border-border last:border-r-0">%</th>
            </tr>
          </thead>
          <tbody>
            {sortedResults.map(({ norm: r, pct }, idx) => {
              const isFail = !r.isPass;
              return (
                <tr key={idx} className={`border-b-2 border-border transition-colors last:border-b-0 ${isFail ? 'bg-danger text-main-foreground' : 'hover:bg-background'}`}>
                  <td className={`p-2 sm:p-[14px] text-xs sm:text-sm font-base border-r-2 border-border last:border-r-0 text-center ${isFail ? 'text-main-foreground' : 'text-foreground/60'}`}>{idx + 1}</td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm font-base border-r-2 border-border last:border-r-0">{r.rollNo}</td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm border-r-2 border-border last:border-r-0">
                    {r.studentName}
                    {r.hasFailed && (
                      <div className="text-[10px] sm:text-[11px] mt-0.5 opacity-80 flex items-center gap-1">
                        <Icon name="xCircle" /> {r.failedSubjects}
                      </div>
                    )}
                  </td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm border-r-2 border-border last:border-r-0">{r.fatherName}</td>
                  {hasInstitute && <td className="p-2 sm:p-[14px] text-xs sm:text-sm border-r-2 border-border last:border-r-0">{r.instituteCode}</td>}
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm font-base border-r-2 border-border last:border-r-0"><strong>{r.obtMarks}</strong>/{r.totalMarks}</td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm border-r-2 border-border last:border-r-0"><span className="inline-block px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-base text-[10px] sm:text-xs font-base border border-border bg-background text-foreground">{r.grade}</span></td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm border-r-2 border-border last:border-r-0">
                    <span className={`inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-base text-[10px] sm:text-xs font-base border-2 border-border ${r.isPass ? 'bg-success text-main-foreground' : 'bg-danger text-main-foreground'}`}>
                      {r.isPass ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                  <td className="p-2 sm:p-[14px] text-xs sm:text-sm font-base border-r-2 border-border last:border-r-0">{pct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <PdfTipDialog
        open={showPdfConfirm}
        onOpenChange={setShowPdfConfirm}
        onContinue={doPrint}
      >
        When the print window opens, click on <strong>&quot;Destination&quot;</strong> and select <strong>&quot;Save as PDF&quot;</strong> to download your results.
      </PdfTipDialog>

      {/* Notification Blocked Guide */}
      <AlertDialog open={showNotificationGuide} onOpenChange={(open) => {
        setShowNotificationGuide(open);
        if (!open && pendingPrintRef.current) {
          pendingPrintRef.current = false;
          setShowPdfConfirm(true);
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
