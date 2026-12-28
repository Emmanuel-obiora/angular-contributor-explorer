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
}

export interface ContributorsResponse {
  data: Contributor[];
  fetchedAt: string;
}