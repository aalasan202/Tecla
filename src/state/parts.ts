import { createStore } from "./store";

/** Estrellas por parte de las piezas largas (013, research R11), aparte de las de la pieza. */
export type PartsBySong = Record<string, { bars: number; best: number[] }>;

export interface PartsData {
  songs: PartsBySong;
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const star = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) ? Math.max(0, Math.min(3, Math.round(x))) : 0);

export function validParts(raw: unknown): PartsBySong {
  const out: PartsBySong = {};
  if (!isObj(raw)) return out;
  for (const [id, v] of Object.entries(raw))
    if (isObj(v) && typeof v.bars === "number" && v.bars > 0 && Array.isArray(v.best)) out[id] = { bars: v.bars, best: v.best.map(star) };
  return out;
}

export const parts = createStore<PartsData>("tecla-parts", { songs: {} }, undefined, (v) => ({ songs: validParts(v.songs) }));

/** Estrellas guardadas de las partes; vacío si la pieza cambió de número de compases. */
export function partStars(songId: string, bars: number, data: PartsBySong = parts.get().songs): number[] {
  const e = data[songId];
  return e && e.bars === bars ? e.best : [];
}

/** Guarda las estrellas de la parte `k` (1‑based) si mejoran. */
export function recordPartStars(songId: string, bars: number, k: number, stars: number): void {
  parts.set(({ songs }) => {
    const best = [...partStars(songId, bars, songs)];
    while (best.length < k) best.push(0);
    if (best[k - 1] >= stars && songs[songId]?.bars === bars) return {};
    best[k - 1] = Math.max(best[k - 1], star(stars));
    return { songs: { ...songs, [songId]: { bars, best } } };
  });
}

/** Al borrar una pieza importada (FR, caso límite). */
export function forgetParts(songId: string): void {
  parts.set(({ songs }) => {
    if (!(songId in songs)) return {};
    const next = { ...songs };
    delete next[songId];
    return { songs: next };
  });
}
