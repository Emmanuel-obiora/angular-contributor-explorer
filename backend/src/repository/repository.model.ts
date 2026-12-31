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
