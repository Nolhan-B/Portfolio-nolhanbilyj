const LG_SPAN: Record<number, string> = { 1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3", 4: "lg:col-span-4" };

/** Élargit la dernière carte pour qu'elle termine la ligne : 2 colonnes en `sm`, `columns` en `lg`. */
export function lastCardSpan(count: number, columns: 3 | 4): string {
  const sm = count % 2 === 1 ? "sm:col-span-2" : "";
  const free = (columns - (count % columns)) % columns;
  return `${sm} ${LG_SPAN[free + 1]}`.trim();
}
