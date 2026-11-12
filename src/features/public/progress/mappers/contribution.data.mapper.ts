import type { ContributionData } from "../types/progress.selected.type";

type ChartRow = { id: number; name: string; implementation: number };

export function mapContributionToChartData(list: ContributionData[] = []): ChartRow[] {
  return list.map((c) => ({ id: c.id, name: c.name, implementation: c.contribution }));
}

/**
 * Share of each contributor across all the KPAs, adding up to 100.
 * Each KPA reports the points of implementation of its contributors
 * (`agencies_implementation` / `donors_implementation`); a KPA weighs as many measures as it has.
 */
type KpaContributions = {
  total?: number;
  agencies_implementation?: ContributionData[];
  donors_implementation?: ContributionData[];
};

export function aggregateContributorsByKpa(kpas: KpaContributions[], key: "agencies" | "donors"): ChartRow[] {
  const points = new Map<number, ChartRow>();
  for (const kpa of kpas ?? []) {
    const measures = Number(kpa?.total ?? 0);
    for (const c of kpa?.[`${key}_implementation`] ?? []) {
      const value = Number(c.contribution ?? 0) * measures;
      const existing = points.get(c.id);
      if (existing) existing.implementation += value;
      else points.set(c.id, { id: c.id, name: c.name, implementation: value });
    }
  }

  const rows = Array.from(points.values()).filter((row) => row.implementation > 0);
  const total = rows.reduce((sum, row) => sum + row.implementation, 0);
  if (total <= 0) return [];

  // Work in hundredths of a percent and give the rounding leftover to the largest remainders
  const exact = rows.map((row) => (row.implementation / total) * 10000);
  const shares = exact.map((value) => Math.floor(value + 1e-9));
  let missing = 10000 - shares.reduce((sum, value) => sum + value, 0);
  const byRemainder = exact.map((value, index) => ({ index, remainder: value - shares[index] })).sort((a, b) => b.remainder - a.remainder);
  for (const { index } of byRemainder) {
    if (missing <= 0) break;
    shares[index] += 1;
    missing -= 1;
  }

  return rows.map((row, index) => ({ ...row, implementation: shares[index] / 100 })).filter((row) => row.implementation > 0);
}
