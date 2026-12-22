import { describe, expect, it } from "vitest";
import type { Project } from "@/data/projects";
import { mergeProjects } from "./merge";

const p = (slug: string, period: string, extra: Partial<Project> = {}): Project => ({
  slug, title: slug, featured: false, period, context: "42", tagline: "", description: "", highlights: [], stack: [], tags: [], ...extra,
});
const slugs = (list: Project[]) => list.map((x) => x.slug);

describe("mergeProjects", () => {
  const written = [p("a", "Juil. — Août 2026"), p("b", "Mai 2026"), p("c", "2025")];

  it("rend la liste écrite à la main telle quelle sans projet GitHub", () => {
    expect(mergeProjects(written, [])).toEqual(written);
  });

  it.each([
    ["Sept. 2026 — en cours", ["new", "a", "b", "c"]],
    ["Juin 2026", ["a", "new", "b", "c"]],
    ["Mai 2026", ["a", "b", "new", "c"]],
    ["Janv. 2024", ["a", "b", "c", "new"]],
  ])("place un nouveau projet de %s selon sa date", (period, expected) => {
    expect(slugs(mergeProjects(written, [p("new", period)]))).toEqual(expected);
  });

  it("compare la date avec les seuls projets du même type de carte", () => {
    const list = [p("grand", "2024", { featured: true }), p("petit", "2025")];
    expect(slugs(mergeProjects(list, [p("new", "Mai 2026")]))).toEqual(["grand", "new", "petit"]);
  });

  it("met à jour un projet déjà écrit à sa place, en gardant slug, captures et site", () => {
    const old = p("ancien", "2025", { images: ["/x.webp"], links: { github: "https://github.com/N/Repo", site: "https://s.fr" } });
    const [, updated, ...rest] = mergeProjects([written[0], old], [
      p("repo", "Juin 2026", { title: "Nouveau", links: { github: "https://github.com/n/repo" } }),
    ]);
    expect(rest).toEqual([]);
    expect(updated).toMatchObject({ slug: "ancien", title: "Nouveau", images: ["/x.webp"], links: { site: "https://s.fr" } });
  });

  it("ne modifie pas la liste reçue", () => {
    mergeProjects(written, [p("a", "2020"), p("new", "2030")]);
    expect(slugs(written)).toEqual(["a", "b", "c"]);
    expect(written[0].period).toBe("Juil. — Août 2026");
  });
});
