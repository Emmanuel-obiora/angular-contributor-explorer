export interface ContributorActivity {
  repositoriesContributedTo: {
    name: string;
    fullName: string;
    htmlUrl: string;
    recentCommitsCount: number;
    totalCommitsCount: number;
  }[];
  componentsAndPackages: {
    scope: string; // e.g., "router", "core", "forms", "signals", "button"
    count: number;
  }[];
  featuresAndCommits: {
    sha: string;
    type: string;    // e.g., "feat", "fix", "perf", "refactor"
    scope: string;   // e.g., "router", "compiler", "general"
    summary: string; // Clean commit title
    repo: string;
    date: string;
    url: string;
    repoTotalContributions: number;
  }[];
}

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
