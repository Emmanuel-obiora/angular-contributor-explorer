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
