import { describe, expect, it } from "vitest";
import { loadSyncedProjects } from "./load";

const text = { tagline: "T", description: "D", highlights: [] };
const manifest = JSON.stringify({ section: "42", period: "2026-07", stack: ["C"], tags: ["systemes"], fr: text, en: text });
const repo = (name: string, extra = {}) => ({
  name, html_url: `https://github.com/N/${name}`, default_branch: "main", fork: false, archived: false, private: false, ...extra,
});

/** Faux GitHub : `files` associe un dépôt au contenu, ou au code d'erreur, de son portfolio.json. */
function fakeGithub(repos: unknown, files: Record<string, string | number> = {}, listStatus = 200) {
  const calls: { url: string; headers: Headers }[] = [];
  const fetch = async (url: string, init?: RequestInit) => {
    calls.push({ url, headers: new Headers(init?.headers) });
    if (url.startsWith("https://api.github.com/")) return new Response(JSON.stringify(repos), { status: listStatus });
    const file = files[url.split("/")[4]] ?? 404;
    return typeof file === "number" ? new Response("", { status: file }) : new Response(file);
  };
  return { fetch, calls };
}

describe("loadSyncedProjects", () => {
  it("ne garde que les dépôts qui ont un portfolio.json", async () => {
    const { fetch } = fakeGithub([repo("Avec"), repo("Sans")], { Avec: manifest });
    expect((await loadSyncedProjects("N", { fetch })).map((p) => p.fr.title)).toEqual(["Avec"]);
  });

  it("ignore un fichier invalide, le signale, et garde les autres", async () => {
    const { fetch } = fakeGithub([repo("Casse"), repo("Bon")], { Casse: "{", Bon: manifest });
    const warnings: string[] = [];
    const projects = await loadSyncedProjects("N", { fetch, warn: (m) => warnings.push(m) });
    expect(projects.map((p) => p.fr.title)).toEqual(["Bon"]);
    expect(warnings).toEqual(["[portfolio] Casse/portfolio.json ignoré : JSON illisible"]);
  });

  it("ne lit ni les forks, ni les dépôts archivés ou privés", async () => {
    const { fetch, calls } = fakeGithub([repo("F", { fork: true }), repo("A", { archived: true }), repo("P", { private: true })]);
    expect(await loadSyncedProjects("N", { fetch })).toEqual([]);
    expect(calls).toHaveLength(1);
  });

  it("lit la branche par défaut du dépôt", async () => {
    const { fetch, calls } = fakeGithub([repo("R", { default_branch: "develop" })]);
    await loadSyncedProjects("N", { fetch });
    expect(calls[1].url).toBe("https://raw.githubusercontent.com/N/R/develop/portfolio.json");
  });

  it("n'envoie le jeton qu'à l'API", async () => {
    const { fetch, calls } = fakeGithub([repo("R")]);
    await loadSyncedProjects("N", { fetch, token: "jeton-de-test" });
    expect(calls.map((c) => c.headers.get("authorization"))).toEqual(["Bearer jeton-de-test", null]);
  });

  it("échoue si la liste des dépôts ou un fichier est en panne", async () => {
    await expect(loadSyncedProjects("N", { fetch: fakeGithub([], {}, 403).fetch })).rejects.toThrow("403");
    await expect(loadSyncedProjects("N", { fetch: fakeGithub([repo("R")], { R: 500 }).fetch })).rejects.toThrow("500 pour R");
  });
});
