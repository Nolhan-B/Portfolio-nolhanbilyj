import { parseManifest, type SyncedProject } from "./manifest";

export const REFRESH_SECONDS = 3600;
const TIMEOUT_MS = 8000;
const PAGE_SIZE = 100;

type Repo = { name: string; html_url: string; default_branch: string; fork: boolean; archived: boolean; private: boolean };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export type LoadOptions = {
  fetch?: Fetch;
  /** Facultatif : relève la limite de l'API GitHub (60 requêtes par heure sans jeton). */
  token?: string;
  warn?: (message: string) => void;
};

/**
 * Projets décrits par un portfolio.json dans les dépôts publics de `user`.
 * Un fichier absent ou invalide est ignoré ; une panne de GitHub lève une
 * erreur, pour que l'appelant garde la dernière version affichée.
 */
export async function loadSyncedProjects(user: string, options: LoadOptions = {}): Promise<SyncedProject[]> {
  const { fetch: fetchFn = fetch, token, warn = console.warn } = options;
  const get = (url: string, headers: Record<string, string> = {}) =>
    fetchFn(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS), next: { revalidate: REFRESH_SECONDS } });

  const response = await get(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=${PAGE_SIZE}`, {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  if (!response.ok) throw new Error(`GitHub a répondu ${response.status} à la liste des dépôts`);
  const repos = ((await response.json()) as Repo[]).filter((r) => !r.fork && !r.archived && !r.private);

  const projects = await Promise.all(
    repos.map(async (repo): Promise<SyncedProject[]> => {
      const file = await get(
        `https://raw.githubusercontent.com/${user}/${repo.name}/${encodeURIComponent(repo.default_branch)}/portfolio.json`,
      );
      if (file.status === 404) return [];
      if (!file.ok) throw new Error(`GitHub a répondu ${file.status} pour ${repo.name}`);
      const result = parseManifest(await file.text(), { name: repo.name, url: repo.html_url });
      if (result.ok) return [result.project];
      warn(`[portfolio] ${repo.name}/portfolio.json ignoré : ${result.errors.join(" ; ")}`);
      return [];
    }),
  );
  return projects.flat();
}
