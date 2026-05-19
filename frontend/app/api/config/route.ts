import { NextResponse } from 'next/server';

export async function GET() {
  const curYear = new Date().getFullYear();
  return NextResponse.json({
    bsekAnnounced: process.env.BSEK_ANNOUNCED === 'true',
    biekAnnounced: process.env.BIEK_ANNOUNCED === 'true',
    resultsAvailable: process.env.RESULTS_AVAILABLE === 'true',
    currentYear: curYear,
    previousYear: curYear - 1,
  });
}
