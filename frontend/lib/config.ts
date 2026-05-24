export interface SiteConfig {
  bsekAnnounced: boolean;
  biekAnnounced: boolean;
  resultsAvailable: boolean;
  currentYear: number;
  previousYear: number;
}

const curYear = new Date().getFullYear();

const defaults: SiteConfig = {
  bsekAnnounced: true,
  biekAnnounced: true,
  resultsAvailable: true,
  currentYear: curYear,
  previousYear: curYear - 1,
};

export function getSiteConfig(): SiteConfig {
  return defaults;
}

export function getDefaultYear(config: SiteConfig): number {
  return config.previousYear;
}

export function getAnnouncedYears(config: SiteConfig, isBsek: boolean): number[] {
  const announced = isBsek ? config.bsekAnnounced : config.biekAnnounced;
  return announced ? [config.currentYear, config.previousYear] : [config.previousYear];
}
