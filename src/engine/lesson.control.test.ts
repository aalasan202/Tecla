import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Lesson, groupByTime, type LessonHost } from "./lesson";
import { buildScore } from "../music/score";
import { SONGS } from "../music/songs";
import { fakeHost } from "./testHost";

// 014: control de la práctica desde la partitura (pausa, seek, start desde un punto).
// «cinco» a 60: 1 pulso = 1 s; notas en los pulsos 0, 1, 2, 3, 4, 8, 9, 10, 11 y 12.

const song = (id: string) => buildScore(SONGS.find((s) => s.id === id)!);
type Mock = ReturnType<typeof vi.fn>;
const lastCall = (fn: unknown) => (fn as Mock).mock.calls[(fn as Mock).mock.calls.length - 1];
const statusTexts = (host: LessonHost) => (host.status as Mock).mock.calls.map((c) => c[0] as string);
const tones = (host: LessonHost) => (host.tone as Mock).mock.calls.map((c) => c[0] as number);

/** Host con fotogramas a mano: tick(ms) avanza el reloj y los temporizadores y ejecuta un fotograma. */
function tempoHost() {
  const clock = { t: 0 };
  const { host, finished } = fakeHost(clock);
  let next: (() => void) | null = null;
  host.frame = (cb) => {
    next = cb;
    return 1;
  };
  const tick = (ms: number) => {
    clock.t += ms;
    vi.advanceTimersByTime(ms);
    const cb = next;
    next = null;
    cb?.();
  };
  return { host, finished, clock, tick };
}

/** Avanza fotogramas de 50 ms hasta el instante t (ms), cayendo exactamente en él. */
const runTo = (host: LessonHost, tick: (ms: number) => void, t: number) => {
  while (host.now() + 50 < t) tick(50);
  if (host.now() < t) tick(t - host.now());
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("position y bounds", () => {
  it("sin empezar, la posición es el inicio de lo que se practica", () => {
    const { host } = fakeHost();
    expect(new Lesson(song("cinco"), "listen", "both", 60, host).position()).toBe(0);
    expect(new Lesson(song("cinco"), "learn", "both", 60, host, { loop: { from: 2, to: 2 } }).position()).toBe(8);
  });

  it("bounds: primera y última nota del rango", () => {
    const { host } = fakeHost();
    expect(new Lesson(song("cinco"), "listen", "both", 60, host).bounds()).toEqual([0, 12]);
    expect(new Lesson(song("cinco"), "listen", "both", 60, host, { loop: { from: 2, to: 2 } }).bounds()).toEqual([8, 11]);
  });

  it("Escuchar en marcha: el pulso que suena", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start();
    runTo(host, tick, 300 + 2000);
    expect(l.position()).toBeCloseTo(2);
    l.stop();
  });

  it("Aprender libre: el grupo pendiente", () => {
    const { host } = fakeHost();
    const l = new Lesson(song("cinco"), "learn", "both", 60, host);
    l.start();
    expect(l.position()).toBe(0);
    l.input(60);
    expect(l.position()).toBe(1);
    l.stop();
  });
});

describe("Pausa — Escuchar", () => {
  it("corta el sonido, no avanza y reanuda en la misma nota sin margen", () => {
    const { host, tick } = tempoHost();
    host.release = vi.fn();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start();
    runTo(host, tick, 300 + 2500);
    expect(tones(host)).toEqual([60, 62, 64]);
    expect(l.pause()).toBe(true);
    expect(l.paused).toBe(true);
    expect(l.running).toBe(true);
    expect(host.release).toHaveBeenCalled();
    for (let i = 0; i < 100; i++) tick(50);
    expect(tones(host)).toEqual([60, 62, 64]);
    expect(l.position()).toBeCloseTo(2.5);
    expect(l.resume()).toBe(true);
    expect(l.paused).toBe(false);
    tick(400);
    expect(tones(host)).toEqual([60, 62, 64]);
    tick(150);
    expect(tones(host)).toEqual([60, 62, 64, 65]);
    l.stop();
  });

  it("pausar dos veces o reanudar sin pausa no hace nada", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    expect(l.pause()).toBe(false);
    l.start();
    tick(500);
    expect(l.resume()).toBe(false);
    expect(l.pause()).toBe(true);
    expect(l.pause()).toBe(false);
    l.stop();
    expect(l.paused).toBe(false);
  });

  it("con bucle, pausar y reanudar no cuenta una repetición", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host, { loop: { from: 2, to: 2 } });
    l.start();
    runTo(host, tick, 300 + 2500);
    l.pause();
    for (let i = 0; i < 40; i++) tick(50);
    l.resume();
    tick(50);
    expect(statusTexts(host).filter((t) => t.startsWith("Repetición 2"))).toHaveLength(0);
    l.stop();
  });

  it("cambiar el tempo en pausa: sigue desde el mismo pulso", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start();
    runTo(host, tick, 300 + 2500);
    l.pause();
    l.tempo = 120; // 1 pulso = 0,5 s
    l.resume();
    tick(200);
    expect(tones(host)).toEqual([60, 62, 64]);
    tick(100);
    expect(tones(host)).toEqual([60, 62, 64, 65]);
    l.stop();
  });
});

describe("Pausa — Aprender", () => {
  it("libre: en pausa las teclas suenan pero no cuentan; al reanudar espera la misma nota", () => {
    const { host, finished } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 80, host);
    l.start();
    l.input(60);
    l.input(62);
    l.input(61); // fallo
    expect(l.pause()).toBe(true);
    (host.mark as Mock).mockClear();
    (host.tone as Mock).mockClear();
    l.input(64); // la esperada, pero en pausa
    l.input(70); // equivocada, en pausa
    expect(host.tone).toHaveBeenCalledWith(64, 0.5);
    expect(host.mark).not.toHaveBeenCalledWith(score.notes[2].id, "hit");
    expect(l.result().score).toBeCloseTo(10 / 11);
    expect(l.resume()).toBe(true);
    expect(lastCall(host.guide)[0]).toEqual([score.notes[2]]);
    for (const n of score.notes.slice(2)) l.input(n.m);
    vi.runAllTimers();
    expect(finished).toHaveLength(1);
    expect(finished[0].score).toBeCloseTo(10 / 11);
  });

  it("libre: pausa tras el último grupo; reanudar termina la pieza", () => {
    const { host, finished } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 80, host);
    l.start();
    for (const n of score.notes) l.input(n.m);
    l.pause();
    vi.runAllTimers();
    expect(finished).toHaveLength(0);
    l.resume();
    expect(finished).toHaveLength(1);
  });

  it("libre, una mano: pausar mientras suena la otra mano y reanudar muestra el grupo", () => {
    const { host } = fakeHost();
    const score = song("oda2");
    const l = new Lesson(score, "learn", "L", 60, host);
    l.start();
    l.pause();
    vi.runAllTimers();
    l.resume();
    vi.runAllTimers();
    const first = groupByTime(score.notes.filter((n) => n.h === "L"))[0];
    expect(lastCall(host.guide)[0]).toEqual(first);
    l.stop();
  });

  it("a tempo: el cursor no avanza en pausa", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "learn", "both", 60, host, { atTempo: true });
    l.start();
    tick(16);
    l.input(60);
    runTo(host, tick, 500);
    const at = l.position();
    expect(at).toBeGreaterThan(0.3);
    l.pause();
    for (let i = 0; i < 60; i++) tick(50);
    expect(l.position()).toBeCloseTo(at);
    l.resume();
    tick(200);
    expect(l.position()).toBeCloseTo(Math.min(at + 0.2, 1));
    l.stop();
  });
});

describe("Pausa y seek — Tocar", () => {
  it("pause, resume y seek no hacen nada y no cambian la puntuación", () => {
    const { host, clock } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "play", "both", 60, host);
    l.start();
    clock.t = 4000;
    l.input(60);
    (host.mark as Mock).mockClear();
    (host.playhead as Mock).mockClear();
    (host.scrollTo as Mock).mockClear();
    expect(l.pause()).toBe(false);
    expect(l.resume()).toBe(false);
    expect(l.seek(8)).toBeNull();
    expect(l.paused).toBe(false);
    expect(host.mark).not.toHaveBeenCalled();
    expect(host.playhead).not.toHaveBeenCalled();
    expect(host.scrollTo).not.toHaveBeenCalled();
    clock.t = 5000;
    l.input(62);
    expect(l.result().score).toBeCloseTo(2 / score.notes.length);
    l.stop();
  });

  it("start(from) en Tocar empieza desde el principio, con cuenta atrás", () => {
    const { host, clock } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "play", "both", 60, host);
    l.start(8);
    clock.t = 4000;
    l.input(60);
    expect(host.mark).toHaveBeenCalledWith(score.notes[0].id, "hit");
    l.stop();
  });
});

describe("seek — Escuchar", () => {
  it("va a la primera nota en o después del pulso y queda en pausa", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start();
    runTo(host, tick, 300 + 6500);
    expect(l.seek(2.5)).toBe(3);
    expect(l.paused).toBe(true);
    const before = tones(host).length;
    for (let i = 0; i < 20; i++) tick(50);
    expect(tones(host)).toHaveLength(before);
    l.resume();
    tick(16);
    expect(tones(host).slice(before)).toEqual([65]);
    runTo(host, tick, host.now() + 1000);
    expect(tones(host).slice(before)).toEqual([65, 67]);
    l.stop();
  });

  it("antes de la primera o después de la última nota", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start();
    tick(500);
    expect(l.seek(-5)).toBe(0);
    expect(l.seek(100)).toBe(12);
    l.stop();
  });

  it("con bucle no sale del fragmento ni cuenta una repetición", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host, { loop: { from: 2, to: 2 } });
    l.start();
    runTo(host, tick, 300 + 2500);
    expect(l.seek(0)).toBe(8);
    expect(l.seek(100)).toBe(11);
    expect(l.position()).toBe(11);
    l.resume();
    tick(16);
    expect(statusTexts(host).filter((t) => t.startsWith("Repetición 2"))).toHaveLength(0);
    l.stop();
  });

  it("sin empezar, devuelve el destino y no arranca", () => {
    const { host } = fakeHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    expect(l.seek(5)).toBe(8);
    expect(l.running).toBe(false);
  });

  it("start(from) arranca en esa nota", () => {
    const { host, tick } = tempoHost();
    const l = new Lesson(song("cinco"), "listen", "both", 60, host);
    l.start(2.5);
    runTo(host, tick, 300 + 50);
    expect(tones(host)).toEqual([65]);
    l.stop();
  });
});

describe("seek — Aprender", () => {
  it("hacia atrás: las notas vuelven a estar pendientes y sin marca", () => {
    const { host } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 80, host);
    l.start();
    for (const n of score.notes.slice(0, 4)) l.input(n.m);
    (host.mark as Mock).mockClear();
    expect(l.seek(1)).toBe(1);
    for (const n of score.notes.slice(1, 4)) expect(host.mark).toHaveBeenCalledWith(n.id, null);
    expect(l.skipped).toBe(false);
    l.resume();
    expect(lastCall(host.guide)[0]).toEqual([score.notes[1]]);
    l.input(62);
    expect(host.mark).toHaveBeenCalledWith(score.notes[1].id, "hit");
    l.stop();
  });

  it("hacia delante: las saltadas quedan sin marca y la pasada no cuenta", () => {
    const { host, finished } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 80, host);
    l.start();
    (host.mark as Mock).mockClear();
    expect(l.seek(8)).toBe(8);
    expect(host.mark).toHaveBeenCalledWith(score.notes[0].id, null);
    expect(l.skipped).toBe(true);
    l.resume();
    expect(lastCall(host.guide)[0]).toEqual([score.notes[5]]);
    for (const n of score.notes.slice(5)) l.input(n.m);
    vi.runAllTimers();
    expect(finished).toHaveLength(1);
    expect(l.skipped).toBe(true);
  });

  it("a tempo: el cursor va al destino", () => {
    const { host, tick } = tempoHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 60, host, { atTempo: true });
    l.start();
    tick(16);
    for (const n of score.notes.slice(0, 3)) l.input(n.m);
    runTo(host, tick, 2500);
    expect(l.seek(0.5)).toBe(1);
    expect(l.position()).toBe(1);
    l.resume();
    tick(16);
    expect(lastCall(host.guide)[0]).toEqual([score.notes[1]]);
    l.stop();
  });

  it("una mano: si el destino es del acompañamiento, suena y luego espera al alumno", () => {
    const { host } = fakeHost();
    const score = song("oda2");
    const left = new Set(score.notes.filter((n) => n.h === "L").map((n) => n.s));
    const auto = score.notes.find((n) => n.h === "R" && !left.has(n.s) && n.s > 0);
    expect(auto).toBeDefined();
    const l = new Lesson(score, "learn", "L", 60, host);
    l.start();
    vi.runAllTimers();
    expect(l.seek(auto!.s)).toBe(auto!.s);
    (host.tone as Mock).mockClear();
    l.resume();
    vi.runAllTimers();
    expect(tones(host)).toContain(auto!.m);
    const next = groupByTime(score.notes.filter((n) => n.h === "L" && n.s > auto!.s))[0];
    expect(lastCall(host.guide)[0]).toEqual(next);
    l.stop();
  });

  it("start(from) pide primero el grupo de esa nota y la pasada no cuenta", () => {
    const { host } = fakeHost();
    const score = song("cinco");
    const l = new Lesson(score, "learn", "both", 80, host);
    l.start(5);
    expect(lastCall(host.guide)[0]).toEqual([score.notes[5]]);
    expect(l.skipped).toBe(true);
    l.stop();
  });
});
