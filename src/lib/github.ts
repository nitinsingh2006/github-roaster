export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
  html_url: string;
}

export interface GitHubRepo {
  name: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string;
  description: string | null;
}

export interface GitHubEvent {
  type: string;
  created_at: string;
  repo: { name: string };
}

export interface GitHubData {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  recentEvents: GitHubEvent[];
  languages: { name: string; percentage: number }[];
}

export async function fetchGitHubData(username: string): Promise<GitHubData> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
  };

  const baseUrl = `https://api.github.com/users/${encodeURIComponent(username)}`;

  const [profileRes, reposRes, eventsRes] = await Promise.all([
    fetch(baseUrl, { headers }),
    fetch(`${baseUrl}/repos?per_page=100&sort=updated&type=owner`, { headers }),
    fetch(`${baseUrl}/events/public?per_page=10`, { headers }),
  ]);

  if (profileRes.status === 404) {
    throw new Error("USER_NOT_FOUND");
  }
  if (profileRes.status === 403) {
    throw new Error("RATE_LIMITED");
  }
  if (!profileRes.ok) {
    throw new Error("API_ERROR");
  }

  const profile: GitHubProfile = await profileRes.json();

  const repos: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];
  const recentEvents: GitHubEvent[] = eventsRes.ok ? await eventsRes.json() : [];

  const langMap: Record<string, number> = {};
  for (const repo of repos) {
    if (repo.language) {
      langMap[repo.language] = (langMap[repo.language] || 0) + 1;
    }
  }
  const totalLangRepos = Object.values(langMap).reduce((a, b) => a + b, 0);
  const languages = Object.entries(langMap)
    .map(([name, count]) => ({
      name,
      percentage: Math.round((count / totalLangRepos) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);

  return { profile, repos, recentEvents, languages };
}
