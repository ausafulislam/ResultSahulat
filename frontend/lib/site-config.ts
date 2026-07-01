export const siteConfig = {
  // BSEK (class 9, 10): oldest available year
  // BIEK (class 11, 12): current year only (unchanged)
  yearBseKMin: 2011,

  // Block specific year/class combos when results not yet announced
  // Add entry when new year starts, remove when results announced
  yearRestrictions: {} as Record<number, Record<number, true>>,
  // Example: { 2026: { 9: true, 10: true } }

  announcements: [
    '✅ Class 10 (Gen Sci) 2026 Results Available',
    '🔔 Subscribe for instant result alerts',
  ],
};
