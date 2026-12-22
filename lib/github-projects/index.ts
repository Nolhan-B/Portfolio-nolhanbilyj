import "server-only";

import { loadSyncedProjects } from "./load";
import type { SyncedProject } from "./manifest";

const GITHUB_USER = "Nolhan-B";

/**
 * Projets à afficher en plus de ceux de data/projects.ts. Si GitHub ne répond
 * pas : pendant le build, le site se construit sans eux ; en ligne, l'erreur
 * remonte et Next garde la dernière page générée.
 */
export async function syncedProjects(): Promise<SyncedProject[]> {
  try {
    return await loadSyncedProjects(GITHUB_USER, { token: process.env.GITHUB_TOKEN });
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("[portfolio] GitHub injoignable, build avec les seuls projets écrits à la main :", error);
    return [];
  }
}
