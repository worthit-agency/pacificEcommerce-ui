export interface ContributionData {
  id: number;
  name: string;
  contribution: number;
}

export interface BeneficiariesData {
  name: string;
  beneficiaries: any[];
}

export interface ProgressSelectedData {
  name: string;
  implementation: number;
  resource: number;
  beneficiaries?: BeneficiariesData[] | any[];
  agencies?: ContributionData[];
  donors?: ContributionData[];
  /** Points of the implementation each agency accounts for: they add up to what agencies explain of it */
  agencies_implementation?: ContributionData[];
  /** Points of the implementation each donor accounts for: they add up to what donors explain of it */
  donors_implementation?: ContributionData[];
  /** Share of the budget provided by each donor: adds up to 100 */
  donors_budget?: (ContributionData & { amount: number })[];
}
