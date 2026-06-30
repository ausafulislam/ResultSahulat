export const siteConfig = {
  // BSEK (class 9, 10): oldest available year
  // BIEK (class 11, 12): current year only (unchanged)
  yearBseKMin: 2011,

  // Block specific year/class combos when results not yet announced
  // Add entry when new year starts, remove when results announced
  yearRestrictions: {} as Record<number, Record<number, true>>,
  // Example: { 2026: { 9: true, 10: true } }

  announcements: [
    '✅ BSEK Class 9 & 10 results available now',
    '🔔 Subscribe to notifications for instant result alerts',
  ],
};
