export interface GitHubContributor {
  id: number;
  login: string;
  avatar_url: string;
  fullName: string;
  userName: string;
  contributions: number;
  followers: number;
  publicRepos: number;
  publicGists: number;
  type: 'Contributions' | 'Followers' | 'Public-repos' | 'Public-gists';
}