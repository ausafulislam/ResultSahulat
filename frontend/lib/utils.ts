import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { SearchResult } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface NormalizedResult {
  rollNo: string;
  studentName: string;
  fatherName: string;
  obtMarks: number;
  totalMarks: number;
  grade: string;
  instituteCode: string;
  isPass: boolean;
  resultStatus: string;
  failedSubjects: string[] | string;
  hasFailed: boolean;
  classNum: number;
}

export function normalizeResult(result: SearchResult): NormalizedResult {
  const r: NormalizedResult = {
    rollNo: result.rollNo || '-',
    studentName: result.studentName || '-',
    fatherName: result.fatherName || '-',
    grade: result.grade || '-',
    instituteCode: result.instituteCode || '-',
    obtMarks: result.obtMarks || 0,
    totalMarks: result.totalMarks || 0,
    isPass: false,
    resultStatus: 'Fail',
    failedSubjects: [],
    hasFailed: false,
    classNum: result.classNum,
  };

  const status = String(result.result || '').toLowerCase();
  if (status === 'pass' || status === '1') {
    r.isPass = true;
    r.resultStatus = 'Pass';
  }

  const fs = result.failedSubjects;
  if (fs === 'NULL' || fs === null || fs === undefined || fs === 'None' || fs === '[]' || fs === '' || (Array.isArray(fs) && fs.length === 0)) {
    r.failedSubjects = [];
    r.hasFailed = false;
  } else if (Array.isArray(fs)) {
    r.failedSubjects = fs;
    r.hasFailed = fs.length > 0;
  } else {
    r.failedSubjects = String(fs);
    r.hasFailed = true;
  }

  return r;
}

export function calcPercentage(obtained: number | string, total: number | string): string {
  const o = typeof obtained === 'string' ? parseFloat(obtained) : obtained;
  const t = typeof total === 'string' ? parseFloat(total) : total;
  if (!o || !t || t === 0) return '0.0';
  return ((o / t) * 100).toFixed(1);
}

export function printTableHtml(classNum: number, theadHtml: string, tbodyHtml: string, searchInfoHtml: string) {
  const pw = window.open('', '_blank');
  if (!pw) return;
  pw.document.write(`<!DOCTYPE html><html><head><title>Results - Class ${classNum}</title><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Poppins',sans-serif;padding:15px;background:white}
    .wm{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:0.2;background:url('${window.location.origin}/watermark.jpg') center/contain no-repeat;user-select:none}
    .ph{text-align:center;margin-bottom:25px;padding-bottom:20px;border-bottom:3px solid #000}
    .ph h1{font-size:1.8rem;color:#000;margin-bottom:8px;font-weight:700}
    .ph p{color:#000;font-size:0.95rem;margin-bottom:15px}
    .si{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:15px}
    .si .dt{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;background:white;border-radius:5px;font-size:0.8rem;color:#000;border:2px solid #000}
    .si .dt.hl{background:#5A7EF2;color:white}
    .si .di{display:inline-flex;align-items:center;gap:5px;font-size:0.85rem;color:#000}
    .si .di strong{color:#000}
    table{width:100%;border-collapse:collapse;font-size:0.85rem;border:2px solid #000}
    th,td{border:1px solid #000;padding:12px 10px;text-align:left}
    th{background:#5A7EF2;color:white;font-weight:700;text-transform:uppercase;font-size:0.75rem;letter-spacing:0.5px}
    .sp{display:inline-block;padding:4px 12px;border-radius:5px;font-weight:600;font-size:0.75rem;border:2px solid #000}
    .sp.p{background:#5BC87D;color:#fff}
    .sp.f{background:#E85555;color:#fff}
    .f{margin-top:25px;text-align:center;font-size:0.8rem;color:#000;padding-top:15px;border-top:2px solid #000}
    @media print{body{padding:15px} @page{size:portrait;margin:5mm}}
  </style></head><body>
    <div class="wm"></div>
    <div class="ph">
      <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:2px;color:#5A7EF2;font-weight:700;margin-bottom:8px">ResultSahulat &mdash; ResultFinder</div>
      <h1>Class ${classNum} Results</h1><p>Board of Secondary Education Karachi</p>${searchInfoHtml ? `<div class="si">${searchInfoHtml}</div>` : ''}</div>
    <table><thead>${theadHtml}</thead><tbody>${tbodyHtml}</tbody></table>
    <div class="f"><p>ResultSahulat &mdash; ${window.location.origin.replace('https://','')} &bull; Generated on ${new Date().toLocaleDateString('en-PK')}</p></div>
  </body></html>`);
  pw.document.close();
  setTimeout(() => pw.print(), 500);
}
