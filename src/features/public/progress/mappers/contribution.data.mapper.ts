import type { ContributionData } from "../types/progress.selected.type";

type ChartRow = { id: number; name: string; implementation: number };

export const NOT_ATTRIBUTED_NAME = "Not attributed to a donor";

/**
 * Donors' points of implementation plus a last bar with what is implemented but has no donor
 * (e.g. top-down indicators), so that all the bars add up to the total implementation.
 */
export function mapDonorImplementationToChartData(donors: ContributionData[] = [], implementation = 0): ChartRow[] {
  const rows = mapContributionToChartData(donors);
  const attributed = rows.reduce((total, row) => total + row.implementation, 0);
  const notAttributed = Math.round((implementation - attributed) * 100) / 100;
  if (rows.length > 0 && notAttributed > 0) {
    rows.push({ id: -1, name: NOT_ATTRIBUTED_NAME, implementation: notAttributed });
  }
  return rows;
}

export function mapContributionToChartData(list: ContributionData[] = []): ChartRow[] {
  return list.map((c) => ({ id: c.id, name: c.name, implementation: c.contribution }));
}
