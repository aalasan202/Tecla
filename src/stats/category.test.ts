import { describe, expect, it } from "vitest";
import { CATEGORIES, categoryOf } from "./category";
import type { CourseItem } from "../course/types";

const TYPES: Record<string, CourseItem["type"]> = {
  "l-pentagrama": "lesson",
  "consejo-postura": "tip",
  "escala-g-R": "scale",
  "indep-2a": "independence",
  "lectura-3": "reading",
  "hito-oda": "song",
};
const itemType = (id: string) => TYPES[id] ?? null;

describe("categoryOf: camino de cada intento (013, research R13)", () => {
  it.each([
    ["song:oda2", "songs"],
    ["song:imp-123", "songs"],
    ["course:reading:3", "reading"],
    ["course:test:2", "lessons"],
    ["course:test:u2", "lessons"],
    ["course:l-pentagrama", "lessons"],
    ["course:escala-g-R", "technique"],
    ["course:indep-2a", "technique"],
    ["course:lectura-3", "reading"],
    ["course:hito-oda", "songs"],
    ["course:desconocido", "lessons"],
  ] as const)("%s → %s", (key, cat) => {
    expect(categoryOf(key, itemType)).toBe(cat);
  });

  it("los cuatro caminos, en el orden en que se muestran", () => {
    expect(CATEGORIES).toEqual(["lessons", "technique", "reading", "songs"]);
  });
});
