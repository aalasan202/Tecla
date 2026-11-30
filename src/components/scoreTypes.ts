import type { NoteMark } from "../engine/lesson";
import type { Notation } from "../music/theory";
import type { Score } from "../music/types";

/** Lo que la lección controla de la partitura sin volver a dibujarla. */
export interface StaffHandle {
  setPlayhead(x: number | null): void;
  scrollTo(x: number, smooth: boolean): void;
}

/** Gestos sobre la partitura (014): toque y arrastre de la línea de tiempo. */
export interface ScoreGestures {
  /** Toque o clic corto. `measure` es el compás bajo el puntero (base 0). */
  onTap(measure: number): void;
  /** Se puede arrastrar ahora; con null el arrastre no hace nada. */
  scrub: {
    /** x de la línea al empezar el arrastre (coordenadas de la partitura). */
    origin(): number;
    /** Límites de la línea durante el arrastre (primera y última nota del rango). */
    min: number;
    max: number;
    /** Empieza un arrastre (pasó el umbral): la interfaz pausa y silencia. */
    onStart(): void;
    /** Se soltó en la x dada. */
    onEnd(x: number): void;
  } | null;
}

export interface StaffProps {
  score: Score;
  marks: Record<number, NoteMark>;
  autoIds: Set<number>;
  showNames: boolean;
  showFingers: boolean;
  notation?: Notation;
  /** Fragmento en bucle que se resalta (compases base 0; `to` null si falta el segundo extremo). */
  loop?: { from: number; to: number | null } | null;
  /** Gestos de toque y arrastre; sin ellos la partitura solo se mira. */
  gestures?: ScoreGestures | null;
  /** El toque elige un compás (cursor de mano). */
  pickable?: boolean;
  /** Tocar en marcha: ni gestos ni desplazamiento. */
  locked?: boolean;
  /** Ajustar al alto del contenedor: recorta el margen vertical y escala (móvil apaisado). */
  fit?: boolean;
  /** La partitura ya está dibujada (la lección no debe empezar antes). */
  onReady?: () => void;
}
