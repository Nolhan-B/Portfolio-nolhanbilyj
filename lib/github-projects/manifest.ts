// Lecture d'un fichier portfolio.json : règles pures, sans réseau.

import type { Project, ProjectTag } from "@/data/projects";
import type { ProjectText } from "@/data/projects.en";

export type Section = "42" | "realisations";

/** Un projet décrit dans son dépôt, prêt à rejoindre une section du portfolio. */
export type SyncedProject = {
  section: Section;
  fr: Project;
  en: ProjectText;
};

export type ManifestResult = { ok: true; project: SyncedProject } | { ok: false; errors: string[] };

const TAGS: ProjectTag[] = ["web", "backend", "ia", "systemes", "mobile", "devops"];
const MONTHS = {
  fr: ["Janv.", "Fév.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."],
  en: ["Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.", "Jul.", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."],
};
const ONGOING = { fr: "en cours", en: "ongoing" };
const DEFAULT_CONTEXT = {
  "42": { fr: "42", en: "42" },
  realisations: { fr: "Projet personnel", en: "Personal project" },
};

type Lang = "fr" | "en";
type YearMonth = { year: number; month: number };
type Period = { start: YearMonth; end: YearMonth | null };
type Json = Record<string, unknown>;

const isJson = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const isTextList = (v: unknown): v is string[] => Array.isArray(v) && v.every(isText);

/** « 2026-07 », « 2026-05/2026-07 », ou « 2026-09/ » pour un projet en cours. */
function parsePeriod(value: unknown): Period | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(0[1-9]|1[0-2])(?:(\/)(?:(\d{4})-(0[1-9]|1[0-2]))?)?$/.exec(value.trim());
  if (!match) return null;
  const start = { year: Number(match[1]), month: Number(match[2]) };
  if (!match[3]) return { start, end: start };
  if (!match[4]) return { start, end: null };
  const end = { year: Number(match[4]), month: Number(match[5]) };
  return end.year * 12 + end.month < start.year * 12 + start.month ? null : { start, end };
}

function formatPeriod({ start, end }: Period, lang: Lang): string {
  const name = (d: YearMonth) => MONTHS[lang][d.month - 1];
  const full = (d: YearMonth) => `${name(d)} ${d.year}`;
  if (!end) return `${full(start)} — ${ONGOING[lang]}`;
  if (start.year !== end.year) return `${full(start)} — ${full(end)}`;
  return start.month === end.month ? full(start) : `${name(start)} — ${full(end)}`;
}

function httpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/** ft_transcendence → ft-transcendence : même forme que les slugs de data/projects.ts. */
export const slugOf = (repo: string) => repo.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Vérifie tout le fichier avant de l'accepter : les erreurs sont listées ensemble. */
export function parseManifest(raw: string, repo: { name: string; url: string }): ManifestResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ["JSON illisible"] };
  }
  if (!isJson(data)) return { ok: false, errors: ["le fichier doit contenir un objet"] };

  const errors: string[] = [];
  const check = (valid: boolean, message: string) => {
    if (!valid) errors.push(message);
  };

  const section = data.section;
  check(section === "42" || section === "realisations", "section : « 42 » ou « realisations »");
  check(
    isTextList(data.tags) && data.tags.length > 0 && data.tags.every((t) => (TAGS as string[]).includes(t)),
    `tags : au moins un parmi ${TAGS.join(", ")}`,
  );
  check(isTextList(data.stack) && data.stack.length > 0, "stack : au moins une technologie");
  check(data.featured === undefined || typeof data.featured === "boolean", "featured : true ou false");
  check(data.title === undefined || isText(data.title), "title : texte non vide");
  const period = parsePeriod(data.period);
  check(period !== null, "period : « 2026-07 », « 2026-05/2026-07 » ou « 2026-09/ »");
  const site = data.site === undefined ? undefined : httpsUrl(data.site);
  check(site !== null, "site : adresse https");

  for (const lang of ["fr", "en"] as const) {
    const text = data[lang];
    if (!isJson(text)) {
      errors.push(`${lang} : textes manquants`);
      continue;
    }
    check(isText(text.tagline), `${lang}.tagline : texte manquant`);
    check(isText(text.description), `${lang}.description : texte manquant`);
    check(isTextList(text.highlights), `${lang}.highlights : liste de textes`);
    check(text.context === undefined || isText(text.context), `${lang}.context : texte non vide`);
  }
  if (errors.length) return { ok: false, errors };

  const textOf = (lang: Lang): ProjectText => {
    const text = data[lang] as Json;
    return {
      period: formatPeriod(period!, lang),
      context: (text.context as string | undefined) ?? DEFAULT_CONTEXT[section as Section][lang],
      tagline: text.tagline as string,
      description: text.description as string,
      highlights: text.highlights as string[],
    };
  };

  return {
    ok: true,
    project: {
      section: section as Section,
      fr: {
        slug: slugOf(repo.name),
        title: (data.title as string | undefined) ?? repo.name,
        featured: data.featured === true,
        ...(period!.end ? {} : { status: "en-cours" as const }),
        stack: data.stack as string[],
        tags: data.tags as ProjectTag[],
        links: { github: repo.url, ...(site ? { site } : {}) },
        ...textOf("fr"),
      },
      en: textOf("en"),
    },
  };
}
