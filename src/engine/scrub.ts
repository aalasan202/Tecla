/**
 * Reglas puras del control de la partitura con el dedo o el ratón (014): cuándo un gesto es un
 * arrastre y dónde queda la línea de tiempo mientras se arrastra.
 */

/** px de pantalla; la especificación pide 8–10 (en móvil el dedo tiembla más). */
export const DRAG_THRESHOLD = 10;

/** El puntero se ha movido lo bastante para que el gesto sea un arrastre y no un toque. */
export function isDrag(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= DRAG_THRESHOLD;
}

/**
 * x de la línea de tiempo (coordenadas de la partitura) durante un arrastre: la partitura sigue al
 * dedo, así que arrastrar a la derecha (dx > 0) retrocede. `scale` es la escala de dibujo.
 */
export function scrubX(x0: number, dx: number, scale: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x0 - dx / scale));
}
