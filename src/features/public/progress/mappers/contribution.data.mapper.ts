import type { ContributionData } from "../types/progress.selected.type";

type ChartRow = { id: number; name: string; implementation: number };

export function mapContributionToChartData(list: ContributionData[] = []): ChartRow[] {
  return list.map((c) => ({ id: c.id, name: c.name, implementation: c.contribution }));
}
