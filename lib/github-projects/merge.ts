import type { Project } from "@/data/projects";

const MONTH_PREFIXES = ["jan", "fév", "mar", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];

/** Fin d'une période écrite en français (« Mai — Juin 2026 »), en mois ; +∞ si elle est en cours. */
function endOf(period: string): number {
  const text = period.toLowerCase();
  if (/en cours|aujourd'hui/.test(text)) return Infinity;
  const last = [...text.matchAll(/(?:(\p{L}+)\.?\s+)?(\d{4})/gu)].at(-1);
  if (!last) return -Infinity;
  const month = MONTH_PREFIXES.findIndex((m) => last[1]?.startsWith(m));
  return Number(last[2]) * 12 + (month === -1 ? 11 : month);
}

export const sameRepo = (a: Project, b: Project) =>
  a.slug === b.slug ||
  (a.links?.github !== undefined && a.links.github.toLowerCase() === b.links?.github?.toLowerCase());

/**
 * Ajoute les projets lus sur GitHub à une liste écrite à la main. Un projet
 * déjà présent est mis à jour à sa place et garde ses captures ; un nouveau
 * s'insère avant le premier projet plus ancien du même type de carte.
 */
export function mergeProjects(written: readonly Project[], synced: readonly Project[]): Project[] {
  const result = [...written];
  for (const project of synced) {
    const index = result.findIndex((p) => sameRepo(p, project));
    if (index !== -1) {
      const { slug, images, links } = result[index];
      result[index] = { ...project, slug, images, links: { ...links, ...project.links } };
      continue;
    }
    const older = result.findIndex((p) => p.featured === project.featured && endOf(p.period) < endOf(project.period));
    result.splice(older === -1 ? result.length : older, 0, project);
  }
  return result;
}
