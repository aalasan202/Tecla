import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COUNT_IN, Lesson, type LessonHost } from "./lesson";
import { buildScore } from "../music/score";
import { SONGS } from "../music/songs";
import { fakeHost } from "./testHost";

// 016: Tocar descuenta la latencia. «cinco» a 60: 1 pulso = 1 s; notas en 0, 1, 2, 3, 4, 8…
const song = (id: string) => buildScore(SONGS.find((s) => s.id === id)!);
type Mock = ReturnType<typeof vi.fn>;
const marks = (host: LessonHost) => (host.mark as Mock).mock.calls as [number, string | null][];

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
  const runTo = (t: number) => {
    while (clock.t + 50 < t) tick(50);
    if (clock.t < t) tick(t - clock.t);
  };
  return { host, finished, clock, runTo };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const start = COUNT_IN * 1000; // pulso 0

describe("latencia en Tocar (016)", () => {
  it("pulsar `latencia` ms tarde cuenta como a tiempo", () => {
    const score = song("cinco");
    const { host, clock } = fakeHost();
    const l = new Lesson(score, "play", "both", 60, host, { latency: 200 });
    l.start();
    for (const n of score.notes) {
      clock.t = start + n.s * 1000 + 200;
      l.input(n.m);
    }
    expect(l.result().score).toBeCloseTo(1);
    l.stop();
  });

  it("sin latencia, las mismas pulsaciones puntúan peor", () => {
    const score = song("cinco");
    const { host, clock } = fakeHost();
    const l = new Lesson(score, "play", "both", 60, host);
    l.start();
    for (const n of score.notes) {
      clock.t = start + n.s * 1000 + 200;
      l.input(n.m);
    }
    expect(l.result().score).toBeLessThan(1);
    l.stop();
  });

  it("una nota no se da por fallada hasta `latencia` ms más tarde", () => {
    const score = song("cinco");
    const first = score.notes[0];
    const missAt = (latency: number) => {
      const { host, runTo } = tempoHost();
      const l = new Lesson(score, "play", "both", 60, host, { latency });
      l.start();
      let t = start;
      while (!marks(host).some(([id, m]) => id === first.id && m === "miss")) runTo((t += 10));
      l.stop();
      return t;
    };
    expect(missAt(200) - missAt(0)).toBeGreaterThanOrEqual(190);
    expect(missAt(200) - missAt(0)).toBeLessThanOrEqual(210);
  });

  it("con bucle también se descuenta", () => {
    const score = song("cinco");
    const frag = score.notes.filter((n) => n.s >= 8 && n.s < 12);
    const { host, runTo } = tempoHost();
    const l = new Lesson(score, "play", "both", 60, host, { latency: 150, loop: { from: 2, to: 2 } });
    l.start();
    for (const n of frag) {
      runTo(start + (n.s - 8) * 1000 + 150);
      l.input(n.m);
    }
    for (const n of frag) expect(host.mark).toHaveBeenCalledWith(n.id, "hit");
    l.stop();
  });

  it("latencia 0 es idéntica a no indicarla", () => {
    const score = song("cinco");
    const play = (opts: object) => {
      const { host, clock } = fakeHost();
      const l = new Lesson(score, "play", "both", 60, host, opts);
      l.start();
      score.notes.forEach((n, i) => {
        clock.t = start + n.s * 1000 + (i % 3) * 90;
        l.input(n.m);
      });
      const r = l.result().score;
      l.stop();
      return r;
    };
    expect(play({ latency: 0 })).toBe(play({}));
  });

  it("la pieza no termina antes de que pueda contar una última nota tardía", () => {
    const score = song("cinco");
    const last = score.notes[score.notes.length - 1];
    const { host, finished, runTo } = tempoHost();
    const l = new Lesson(score, "play", "both", 60, host, { latency: 250 });
    l.start();
    runTo(start + last.s * 1000 + 250);
    l.input(last.m);
    expect(host.mark).toHaveBeenCalledWith(last.id, "hit");
    runTo(start + (score.total + 0.6) * 1000 + 300);
    expect(finished).toHaveLength(1);
  });
});
