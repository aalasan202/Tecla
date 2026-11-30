import { describe, expect, it } from "vitest";
import { ReadingRound } from "./round";
import type { PoolNote } from "./types";

const clock = () => {
  const c = { t: 0, now: () => c.t };
  return c;
};
const G = (m: number): PoolNote => ({ m, clef: "G" });
/** 20 notas alternando Do4 y Re4. */
const ITEMS = Array.from({ length: 20 }, (_, i) => G(i % 2 ? 62 : 60));

function play(r: ReadingRound, c: { t: number }, answer: (n: PoolNote, i: number) => { m: number; ms: number }) {
  for (let i = 0; i < 20; i++) {
    const n = r.current!;
    const a = answer(n, i);
    c.t += a.ms;
    r.press(a.m);
    r.next();
  }
}

describe("ReadingRound (013, US1)", () => {
  it("empieza mostrando la primera nota; un acierto pasa a feedback", () => {
    const c = clock();
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: c.now });
    expect(r.state).toBe("showing");
    expect(r.current).toEqual(G(60));
    c.t = 800;
    expect(r.press(60)).toEqual({ counted: true, ok: true, correct: 60 });
    expect(r.state).toBe("feedback");
  });

  it("otra tecla, también la misma nota en otra octava, es fallo y dice cuál era", () => {
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: () => 0 });
    expect(r.press(72)).toEqual({ counted: true, ok: false, correct: 60 });
  });

  it("las pulsaciones durante la pausa no cuentan", () => {
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: () => 0 });
    r.press(60);
    expect(r.press(62)).toEqual({ counted: false, ok: false, correct: 60 });
    r.next();
    expect(r.current).toEqual(G(62));
    expect(r.state).toBe("showing");
  });

  it("next() fuera de la pausa no hace nada", () => {
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: () => 0 });
    r.next();
    expect(r.current).toEqual(G(60));
  });

  it("result() antes de terminar lanza un error", () => {
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: () => 0 });
    expect(() => r.result()).toThrow();
  });

  it("resultado: aciertos, tiempo medio de todas las respuestas, nota, estrellas y notas difíciles", () => {
    const c = clock();
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: c.now });
    // falla el Re dos veces (en 64) y tarda 4 s en el último Do
    play(r, c, (n, i) => (n.m === 62 && i < 4 ? { m: 64, ms: 1000 } : i === 18 ? { m: 60, ms: 4000 } : { m: n.m, ms: 1000 }));
    expect(r.state).toBe("done");
    const res = r.result();
    expect(res.hits).toBe(18);
    expect(res.avgMs).toBeCloseTo((19 * 1000 + 4000) / 20);
    expect(res.score).toBeCloseTo(0.9);
    expect(res.stars).toBe(2);
    expect(res.hard).toEqual(["G:62", "G:60"]);
  });

  it("ronda perfecta y rápida: 3 estrellas y ninguna nota difícil", () => {
    const c = clock();
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: c.now });
    play(r, c, (n) => ({ m: n.m, ms: 700 }));
    expect(r.result()).toMatchObject({ hits: 20, stars: 3, hard: [] });
  });

  it("guarda cada respuesta para las fichas", () => {
    const c = clock();
    const r = new ReadingRound({ level: 1, kind: "round", items: ITEMS, context: "none", now: c.now });
    play(r, c, (n) => ({ m: n.m, ms: 500 }));
    expect(r.answers).toHaveLength(20);
    expect(r.answers[1]).toEqual({ key: "G:62", ok: true, ms: 500, pressed: 62 });
  });
});
