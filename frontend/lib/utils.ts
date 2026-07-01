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
  failedSubjects: string[] | string;
  hasFailed: boolean;
  classNum: number;
}

export function normalizeResult(result: SearchResult): NormalizedResult {
  const r: NormalizedResult = {
    rollNo: result.rollNo || '-',
    studentName: result.studentName || '-',
    fatherName: result.fatherName || '-',
    grade: result.grade ?? '-',
    instituteCode: result.instituteCode || '-',
    obtMarks: result.obtMarks || 0,
    totalMarks: result.totalMarks || 0,
    isPass: (result.result || '').toLowerCase() === 'pass',
    failedSubjects: [],
    hasFailed: false,
    classNum: result.classNum,
  };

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


