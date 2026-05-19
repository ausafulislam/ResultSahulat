export interface SiteConfig {
  bsekAnnounced: boolean;
  biekAnnounced: boolean;
  resultsAvailable: boolean;
  currentYear: number;
  previousYear: number;
}

const defaults: SiteConfig = {
  bsekAnnounced: true,
  biekAnnounced: true,
  resultsAvailable: true,
  currentYear: new Date().getFullYear(),
  previousYear: new Date().getFullYear() - 1,
};

let cached: SiteConfig | null = null;

export async function getSiteConfig(): Promise<SiteConfig> {
  if (cached) return cached;
  try {
    const res = await fetch('/api/config', { cache: 'no-store' });
    if (!res.ok) return defaults;
    cached = await res.json();
    return cached!;
  } catch {
    return defaults;
  }
}

export function getDefaultYear(config: SiteConfig, isBsek: boolean): number {
  if (isBsek) {
    return config.bsekAnnounced ? config.currentYear : config.previousYear;
  }
  return config.biekAnnounced ? config.currentYear : config.previousYear;
}

export function getAnnouncedYears(config: SiteConfig, isBsek: boolean): number[] {
  const announced = isBsek ? config.bsekAnnounced : config.biekAnnounced;
  return announced ? [config.currentYear, config.previousYear] : [config.previousYear];
}
