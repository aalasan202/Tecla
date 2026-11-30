/** Cambio que importa en los teclados MIDI conectados (015): quedarse sin ninguno o recuperar uno. */
export type LinkChange = "lost" | "back" | null;

/** «lost» al pasar de algún teclado a ninguno; «back» al pasar de ninguno a alguno; si no, null. */
export function linkChange(prev: readonly string[], next: readonly string[]): LinkChange {
  if (prev.length > 0 && next.length === 0) return "lost";
  if (prev.length === 0 && next.length > 0) return "back";
  return null;
}
