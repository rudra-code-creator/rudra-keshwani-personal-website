import { GITHUB_USERNAME } from "@/lib/github-contributions";

export type GithubProfile = {
  login: string;
  name: string | null;
  bio: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  profileUrl: string;
};

type ApiUser = {
  login: string;
  name: string | null;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
};

export async function getGithubProfile(username = GITHUB_USERNAME): Promise<GithubProfile | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      next: { revalidate: 86400 },
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "rudra-keshwani-personal-website",
      },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as ApiUser;
    return {
      login: data.login,
      name: data.name,
      bio: data.bio,
      followers: data.followers,
      following: data.following,
      publicRepos: data.public_repos,
      profileUrl: data.html_url,
    };
  } catch {
    return null;
  }
}
