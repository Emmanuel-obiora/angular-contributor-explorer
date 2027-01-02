export interface RepoContributorSummary {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  contributions: number;
  html_url: string;
}

export interface RepositoryDetails {
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  stars: number;
  forks: number;
  openIssues: number;
  mainLanguage: string | null;
  contributorsPageUrl: string;
  contributors: RepoContributorSummary[];
}