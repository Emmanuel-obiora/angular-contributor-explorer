export interface Contributor {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  contributions: number;
  type: string;
  followers: number;
  public_repos: number;
  public_gists: number;
  bio: string | null;
  company: string | null;
  location: string | null;
  created_at: string | null;
}

export interface ContributorActivity {
  repositoriesContributedTo: {
    name: string;
    fullName: string;
    htmlUrl: string;
    recentCommitsCount: number;
    totalCommitsCount: number;
  }[];
  componentsAndPackages: {
    scope: string;
    count: number;
  }[];
  featuresAndCommits: {
    sha: string;
    type: string;
    scope: string;
    summary: string;
    repo: string;
    date: string;
    url: string;
    repoTotalContributions: number;
  }[];
}

export interface UserDetails extends Contributor {
  activity: ContributorActivity;
}
