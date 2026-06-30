// ─── One config file — update once per year ───

type ClassYearMap = Record<number, Record<number, boolean>>;

export const siteConfig: {
  yearAvailability: ClassYearMap;
  announcements: string[];
} = {
  yearAvailability: {
    2025: { 9: true, 10: true, 11: true, 12: true },
    2026: { 9: true, 10: true, 11: true, 12: true },
  },
  announcements: [
    '🎉 BSEK Class 10 (Science General) Result Announced — June 30, 2026',
    '📢 BIEK HSC Part I & Part II Annual Exams 2026 — Stay Updated',
    '✅ Check your BSEK Class 9 & 10 results by roll number or name',
    '🔔 Subscribe to notifications for instant result alerts',
  ],
};
