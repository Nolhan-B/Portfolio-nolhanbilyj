import { expect, it } from "vitest";
import { parseManifest } from "@/lib/github-projects/manifest";
import { getContent } from "./content";

const flyIn = (section: string) => {
  const text = (lang: string) => ({ tagline: `${lang} du dépôt`, description: "D", highlights: [] });
  const result = parseManifest(
    JSON.stringify({ section, period: "2026-04", stack: ["Python"], tags: ["systemes"], fr: text("fr"), en: text("en") }),
    { name: "Fly-in", url: "https://github.com/Nolhan-B/Fly-in" },
  );
  if (!result.ok) throw new Error(result.errors.join());
  return result.project;
};
const find = (list: { slug: string; tagline: string }[]) => list.filter((p) => p.slug === "fly-in").map((p) => p.tagline);

it("affiche le texte du dépôt dans chaque langue, sans doublon", () => {
  expect(find(getContent("fr", [flyIn("42")]).projects42)).toEqual(["fr du dépôt"]);
  expect(find(getContent("en", [flyIn("42")]).projects42)).toEqual(["en du dépôt"]);
});

it("déplace le projet dans la section choisie par le dépôt", () => {
  const content = getContent("en", [flyIn("realisations")]);
  expect(find(content.projects42)).toEqual([]);
  expect(find(content.projectsPro)).toEqual(["en du dépôt"]);
});

it("garde les textes écrits à la main sans projet GitHub", () => {
  expect(getContent("en").projects42).toHaveLength(getContent("fr").projects42.length);
  expect(find(getContent("en").projects42)[0]).not.toBe(find(getContent("fr").projects42)[0]);
});
