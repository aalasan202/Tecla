import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Intento en curso (015): una práctica en marcha o en pausa, una ronda de lectura o una prueba de
 * nivel empezada. Lo declaran las pantallas y lo leen el logotipo de inicio y la pantalla encendida.
 * Solo en memoria.
 */
export interface AttemptInfo {
  active: boolean;
  /** Pausa la práctica al preguntar antes de salir (solo Escuchar y Aprender). */
  pause?: () => void;
}

const live: AttemptInfo[] = [];
const listeners = new Set<() => void>();
const NONE: AttemptInfo = { active: false };
let snapshot: AttemptInfo = NONE;

function update(): void {
  const active = live.some((a) => a.active);
  const pause = [...live].reverse().find((a) => a.pause)?.pause;
  snapshot = active || pause ? { active, ...(pause ? { pause } : {}) } : NONE;
  listeners.forEach((f) => f());
}

/** Registra un intento; devuelve la baja. Activo si alguno lo está; pausa la del último que la tiene. */
export function registerAttempt(info: AttemptInfo): () => void {
  const entry = { ...info };
  live.push(entry);
  update();
  return () => {
    const i = live.indexOf(entry);
    if (i >= 0) live.splice(i, 1);
    update();
  };
}

export function currentAttempt(): AttemptInfo {
  return snapshot.active ? snapshot : NONE;
}

export function subscribeAttempt(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** La pantalla declara si tiene un intento en curso mientras está montada. */
export function useAttemptInProgress(active: boolean, pause?: () => void): void {
  const latest = useRef(pause);
  latest.current = pause;
  const hasPause = pause !== undefined;
  useEffect(() => registerAttempt({ active, ...(hasPause ? { pause: () => latest.current?.() } : {}) }), [active, hasPause]);
}

export function useCurrentAttempt(): AttemptInfo {
  return useSyncExternalStore(subscribeAttempt, currentAttempt);
}
