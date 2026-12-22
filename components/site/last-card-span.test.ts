import { expect, it } from "vitest";
import { lastCardSpan } from "./last-card-span";

it.each([
  [12, 4, "lg:col-span-1"],
  [10, 4, "lg:col-span-3"],
  [9, 4, "sm:col-span-2 lg:col-span-4"],
  [6, 3, "lg:col-span-1"],
  [7, 3, "sm:col-span-2 lg:col-span-3"],
  [8, 3, "lg:col-span-2"],
  [1, 3, "sm:col-span-2 lg:col-span-3"],
] as const)("%i cartes sur %i colonnes : %s", (count, columns, expected) => {
  expect(lastCardSpan(count, columns)).toBe(expected);
});
