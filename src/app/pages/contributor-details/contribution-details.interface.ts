export interface ContributionSegment {
  label: string;
  percentage: number;
  color: string;
}

export interface StatCard {
  id: number;
  name: string;
  value: number | undefined;
}