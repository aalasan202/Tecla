import type { CourseItem } from "../course/types";

/**
 * Camino de cada intento para las estadísticas (013, research R13). No se guarda: se deduce de
 * la clave, así que los intentos antiguos se clasifican igual que los nuevos. Puro.
 */
export type Category = "lessons" | "technique" | "reading" | "songs";

/** En el orden en que se muestran. */
export const CATEGORIES: readonly Category[] = ["lessons", "technique", "reading", "songs"];

export const CATEGORY_LABEL: Record<Category, string> = { lessons: "Lecciones", technique: "Técnica", reading: "Lectura", songs: "Canciones" };

/** `itemType` dice de qué tipo es un elemento del Curso (null si ya no existe). */
export function categoryOf(key: string, itemType: (itemId: string) => CourseItem["type"] | null = () => null): Category {
  if (key.startsWith("song:")) return "songs";
  if (key.startsWith("course:reading:")) return "reading";
  if (key.startsWith("course:test:")) return "lessons";
  if (!key.startsWith("course:")) return "lessons";
  switch (itemType(key.slice(7))) {
    case "scale":
    case "independence":
      return "technique";
    case "reading":
      return "reading";
    case "song":
      return "songs";
    default:
      return "lessons";
  }
}
