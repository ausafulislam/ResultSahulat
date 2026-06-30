import { siteConfig } from './site-config';

const curYear = new Date().getFullYear();

export interface SiteConfig {
  currentYear: number;
  previousYear: number;
}

const defaults: SiteConfig = {
  currentYear: curYear,
  previousYear: curYear - 1,
};

export function getSiteConfig(): SiteConfig {
  return defaults;
}

export function getDefaultYear(config: SiteConfig): number {
  return config.previousYear;
}

export function getAnnouncedYears(config: SiteConfig, classNum: number): number[] {
  const cur = config.currentYear;
  if (classNum === 9 || classNum === 10) {
    const min = siteConfig.yearBseKMin;
    const years: number[] = [];
    for (let y = min; y <= cur; y++) {
      years.push(y);
    }
    return years;
  }
  return [cur];
}

export function isYearAvailable(year: number, classNum: number): boolean {
  const blocked = siteConfig.yearRestrictions[year];
  return !(blocked && blocked[classNum] === true);
}
