// Contenu du portfolio dans la langue demandée : le français vient de data/projects.ts,
// l'anglais de data/projects.en.ts. Les projets décrits dans leur dépôt GitHub s'y ajoutent (lib/github-projects).

import { experiences, profile, projects42, projectsPro, skills, type Experience, type Project } from "@/data/projects";
import { experiencesEn, profileEn, projectsEn, skillCategoriesEn } from "@/data/projects.en";
import type { Section, SyncedProject } from "@/lib/github-projects/manifest";
import { mergeProjects, sameRepo } from "@/lib/github-projects/merge";

export type Lang = "fr" | "en";
export const langs: Lang[] = ["fr", "en"];

// Un oubli de traduction fait échouer le build plutôt que d'afficher du français sur la version anglaise
const missing = [...projects42, ...projectsPro].map((p) => p.slug).filter((slug) => !projectsEn[slug]);
if (missing.length) throw new Error(`Traduction anglaise manquante pour : ${missing.join(", ")}`);
if (experiencesEn.length !== experiences.length) throw new Error("experiencesEn doit suivre experiences, ligne pour ligne");
const missingSkills = Object.keys(skills).filter((k) => !skillCategoriesEn[k]);
if (missingSkills.length) throw new Error(`Catégorie de compétences non traduite : ${missingSkills.join(", ")}`);

export function getContent(lang: Lang, synced: readonly SyncedProject[] = []) {
  const merged = (written: Project[], section: Section) => {
    const here = synced.filter((s) => s.section === section).map((s) => s.fr);
    // La section choisie dans le dépôt l'emporte : le projet quitte l'autre
    const elsewhere = synced.filter((s) => s.section !== section).map((s) => s.fr);
    return mergeProjects(written.filter((p) => !elsewhere.some((e) => sameRepo(e, p))), here);
  };
  const all42 = merged(projects42, "42");
  const allPro = merged(projectsPro, "realisations");
  if (lang === "fr") {
    return { profile, skills: Object.entries(skills), experiences, projects42: all42, projectsPro: allPro };
  }

  // Le texte anglais du dépôt l'emporte sur celui écrit à la main, comme en français
  const localizeProject = (p: Project): Project => ({
    ...p,
    ...(synced.find((s) => s.fr.links?.github === p.links?.github)?.en ?? projectsEn[p.slug]),
  });
  return {
    profile: { ...profile, ...profileEn },
    skills: Object.entries(skills).map(([cat, items]) => [skillCategoriesEn[cat], items] as [string, string[]]),
    experiences: experiences.map((e, i): Experience => ({ ...e, ...experiencesEn[i] })),
    projects42: all42.map(localizeProject),
    projectsPro: allPro.map(localizeProject),
  };
}

export type Content = ReturnType<typeof getContent>;
