import { TARGET_MS, readingStars } from "./stars";
import { cardKey, type LevelN, type PoolNote, type ReadingContext, type ReadingResult, type RoundAnswer, type RoundKind } from "./types";

export interface RoundOptions {
  level: LevelN;
  kind: RoundKind;
  items: PoolNote[];
  context: ReadingContext;
  /** Reloj en ms (inyectado: `performance.now` en la app, uno falso en los tests). */
  now: () => number;
}

/**
 * Una ronda de lectura rápida (013, research R2): muestra una nota, espera una pulsación,
 * hace una pausa (la interfaz llama a `next()` al acabarla) y sigue hasta la última. Pura.
 */
export class ReadingRound {
  readonly level: LevelN;
  readonly kind: RoundKind;
  readonly context: ReadingContext;
  readonly items: PoolNote[];
  readonly answers: RoundAnswer[] = [];
  private index = 0;
  private shownAt: number;
  private _state: "showing" | "feedback" | "done";
  private readonly now: () => number;

  constructor(opts: RoundOptions) {
    this.level = opts.level;
    this.kind = opts.kind;
    this.context = opts.context;
    this.items = opts.items;
    this.now = opts.now;
    this.shownAt = this.now();
    this._state = this.items.length ? "showing" : "done";
  }

  get state(): "showing" | "feedback" | "done" {
    return this._state;
  }

  /** La nota que se muestra (también durante la pausa); null al terminar. */
  get current(): PoolNote | null {
    return this._state === "done" ? null : this.items[this.index];
  }

  /** Posición de la nota actual (0‑based). */
  get position(): number {
    return this.index;
  }

  /** Solo cuenta la primera pulsación tras mostrarse la nota; acierta con la altura exacta. */
  press(m: number): { counted: boolean; ok: boolean; correct: number } {
    const note = this.current;
    if (!note) return { counted: false, ok: false, correct: -1 };
    if (this._state !== "showing") return { counted: false, ok: false, correct: note.m };
    const ok = m === note.m;
    this.answers.push({ key: cardKey(note), ok, ms: Math.max(0, this.now() - this.shownAt), pressed: m });
    this._state = "feedback";
    return { counted: true, ok, correct: note.m };
  }

  /** Tras la pausa: la siguiente nota o el final. */
  next(): void {
    if (this._state !== "feedback") return;
    this.index++;
    if (this.index >= this.items.length) {
      this._state = "done";
      return;
    }
    this._state = "showing";
    this.shownAt = this.now();
  }

  result(): ReadingResult {
    if (this._state !== "done") throw new Error("La ronda no ha terminado");
    const n = this.answers.length || 1;
    const hits = this.answers.filter((a) => a.ok).length;
    const avgMs = this.answers.reduce((s, a) => s + a.ms, 0) / n;
    const target = TARGET_MS[this.level];

    // difíciles: primero las falladas (más fallos antes), después las lentas (más allá del objetivo)
    const byKey = new Map<string, { misses: number; slowest: number }>();
    for (const a of this.answers) {
      const k = byKey.get(a.key) ?? { misses: 0, slowest: 0 };
      if (!a.ok) k.misses++;
      k.slowest = Math.max(k.slowest, a.ms);
      byKey.set(a.key, k);
    }
    const entries = [...byKey.entries()];
    const missed = entries.filter(([, v]) => v.misses > 0).sort((a, b) => b[1].misses - a[1].misses || b[1].slowest - a[1].slowest);
    const slow = entries.filter(([, v]) => v.misses === 0 && v.slowest > target).sort((a, b) => b[1].slowest - a[1].slowest);
    const hard = [...missed, ...slow].slice(0, 3).map(([k]) => k);

    return { hits, avgMs, stars: readingStars(hits, avgMs, target), score: hits / n, hard };
  }
}
