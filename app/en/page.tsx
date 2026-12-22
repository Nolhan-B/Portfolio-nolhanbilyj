import type { Metadata } from "next";
import Site from "@/components/site/Site";
import { ui } from "@/data/ui";
import { syncedProjects } from "@/lib/github-projects";

// Une heure : les projets lus sur GitHub se mettent à jour sans redéployer
export const revalidate = 3600;

export const metadata: Metadata = {
  title: ui.en.meta.title,
  description: ui.en.meta.description,
  alternates: { canonical: "/en", languages: { fr: "/", en: "/en", "x-default": "/" } },
  openGraph: { title: ui.en.meta.title, description: ui.en.meta.description, locale: "en_US", alternateLocale: "fr_FR", type: "website", url: "/en" },
};

export default async function HomeEn() {
  return <Site lang="en" synced={await syncedProjects()} />;
}
