import { describe, expect, it } from "vitest";
import { parseManifest, slugOf } from "./manifest";

const repo = { name: "Mon_Projet", url: "https://github.com/Nolhan-B/Mon_Projet" };
const text = { tagline: "Accroche", description: "Description", highlights: ["Point"] };
const valid = { section: "42", period: "2026-07", stack: ["Rust"], tags: ["systemes"], fr: text, en: text };

const parse = (changes: Record<string, unknown> = {}) => parseManifest(JSON.stringify({ ...valid, ...changes }), repo);
const project = (changes: Record<string, unknown> = {}) => {
  const result = parse(changes);
  if (!result.ok) throw new Error(result.errors.join(" ; "));
  return result.project;
};
const errors = (changes: Record<string, unknown>) => {
  const result = parse(changes);
  return result.ok ? [] : result.errors;
};

describe("parseManifest", () => {
  it("complète un fichier minimal avec le nom et l'adresse du dépôt", () => {
    expect(project()).toEqual({
      section: "42",
      fr: {
        slug: "mon-projet", title: "Mon_Projet", featured: false, period: "Juil. 2026", context: "42",
        stack: ["Rust"], tags: ["systemes"], links: { github: repo.url }, ...text,
      },
      en: { period: "Jul. 2026", context: "42", ...text },
    });
  });

  it.each([
    ["2026-05/2026-07", "Mai — Juil. 2026", "May — Jul. 2026"],
    ["2025-12/2026-01", "Déc. 2025 — Janv. 2026", "Dec. 2025 — Jan. 2026"],
    ["2026-05/2026-05", "Mai 2026", "May 2026"],
    ["2026-09/", "Sept. 2026 — en cours", "Sept. 2026 — ongoing"],
  ])("écrit la période %s dans les deux langues", (period, fr, en) => {
    expect(project({ period }).fr.period).toBe(fr);
    expect(project({ period }).en.period).toBe(en);
  });

  it("marque en cours un projet sans date de fin, et seulement lui", () => {
    expect(project({ period: "2026-09/" }).fr.status).toBe("en-cours");
    expect(project().fr.status).toBeUndefined();
  });

  it.each(["2026", "2026-13", "2026-00", "2026-07/2026-05", "juillet 2026", 2026, undefined])("refuse la période %s", (period) => {
    expect(errors({ period })).toHaveLength(1);
  });

  it("reprend le titre, la mise en avant, le site et le contexte donnés", () => {
    const { fr, en } = project({
      title: "Titre", featured: true, site: "https://exemple.fr", section: "realisations", fr: { ...text, context: "En équipe" },
    });
    expect(fr).toMatchObject({ title: "Titre", featured: true, context: "En équipe", links: { site: "https://exemple.fr" } });
    expect(en.context).toBe("Personal project");
  });

  it.each(["javascript:alert(1)", "http://exemple.fr", "exemple.fr", 3])("refuse le site %s", (site) => {
    expect(errors({ site })).toEqual(["site : adresse https"]);
  });

  it.each([
    [{ section: "perso" }], [{ tags: [] }], [{ tags: ["inconnu"] }], [{ stack: [] }], [{ stack: "Rust" }],
    [{ featured: "oui" }], [{ title: " " }], [{ en: undefined }], [{ fr: { ...text, tagline: "" } }], [{ fr: { ...text, highlights: [1] } }],
  ])("refuse %j", (changes) => {
    expect(errors(changes)).toHaveLength(1);
  });

  it("liste toutes les erreurs à la fois", () => {
    expect(errors({ section: "x", stack: [], en: null })).toHaveLength(3);
  });

  it.each(["", "{", "null", "[]", '"texte"'])("refuse le contenu %j sans planter", (raw) => {
    expect(parseManifest(raw, repo).ok).toBe(false);
  });
});

it.each([["ft_transcendence", "ft-transcendence"], ["The-Answer-Protocol", "the-answer-protocol"], ["_a_", "a"]])("slug de %s", (name, slug) => {
  expect(slugOf(name)).toBe(slug);
});
