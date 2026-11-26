import type { ContributionData } from "../types/progress.selected.type";

type ChartRow = { id: number; name: string; implementation: number };

/** Label of the bar with the implementation nobody can be credited with (footnote explains it under the chart). */
export const NOT_APPLICABLE_NAME = "Not applicable*";

/**
 * Points of implementation of each donor/agency plus a last "Not applicable*" bar with what is
 * implemented but has no donor or agency (Top-Down indicators), so that all the bars add up
 * to the total implementation.
 */
export function mapImplementationToChartData(contributors: ContributionData[] = [], implementation = 0): ChartRow[] {
  const rows = mapContributionToChartData(contributors);
  const attributed = rows.reduce((total, row) => total + row.implementation, 0);
  const notApplicable = Math.round((implementation - attributed) * 100) / 100;
  if (rows.length > 0 && notApplicable > 0) {
    rows.push({ id: -1, name: NOT_APPLICABLE_NAME, implementation: notApplicable });
  }
  return rows;
}

/** True when the chart has the "Not applicable*" bar, so its footnote must be shown. */
export function hasNotApplicable(rows: ChartRow[]): boolean {
  return rows.some((row) => row.name === NOT_APPLICABLE_NAME);
}

export function mapContributionToChartData(list: ContributionData[] = []): ChartRow[] {
  return list.map((c) => ({ id: c.id, name: c.name, implementation: c.contribution }));
}
