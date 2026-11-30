import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReadingResult } from "../reading/types";

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    map,
  };
}

async function load() {
  vi.resetModules();
  const reading = await import("./reading");
  const history = await import("./history");
  return { ...reading, history: history.history };
}

const res = (over: Partial<ReadingResult> = {}): ReadingResult => ({ hits: 18, avgMs: 1500, stars: 2, score: 0.9, hard: [], ...over });

describe("almacén de lectura (013)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("recordRound guarda el intento en el historial con su clave y datos de lectura", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { recordRound, history } = await load();
    recordRound(2, "round", res(), [], 1000);
    const [a] = history.get().attempts;
    expect(a).toMatchObject({
      key: "course:reading:2",
      src: "course",
      title: "Lectura · nivel 2",
      mode: "play",
      hands: "both",
      twoHands: false,
      tempo: 0,
      score: 0.9,
      stars: 2,
      counts: true,
      reading: { kind: "round", hits: 18, avgMs: 1500 },
      at: 1000,
    });
  });

  it("el repaso no cuenta para la evolución y se titula «Repaso»", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { recordRound, history } = await load();
    recordRound(1, "review", res(), []);
    expect(history.get().attempts[0]).toMatchObject({ title: "Repaso · nivel 1", counts: false, reading: { kind: "review" } });
  });

  it("guarda el mejor resultado del nivel: más estrellas; a igualdad, más aciertos y menos tiempo", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { recordRound, reading } = await load();
    recordRound(1, "round", res({ stars: 2, hits: 17, avgMs: 1000 }), [], 1);
    recordRound(1, "round", res({ stars: 1, hits: 20, avgMs: 500 }), [], 2);
    expect(reading.get().levels["1"]?.best).toMatchObject({ stars: 2, hits: 17 });
    recordRound(1, "round", res({ stars: 2, hits: 18, avgMs: 2000 }), [], 3);
    expect(reading.get().levels["1"]?.best).toMatchObject({ hits: 18 });
    recordRound(1, "round", res({ stars: 2, hits: 18, avgMs: 1200 }), [], 4);
    expect(reading.get().levels["1"]?.best).toMatchObject({ hits: 18, avgMs: 1200, at: 4 });
  });

  it("descarta datos mal formados al cargar y recorta recent a 5", async () => {
    const card = { recent: Array.from({ length: 8 }, () => ({ ok: true, ms: 900 })), weak: false, fastStreak: 0, seen: 8 };
    vi.stubGlobal(
      "localStorage",
      fakeStorage({ "tecla-reading": JSON.stringify({ levels: { "1": { cards: { "G:60": card, "G:62": "basura" } }, "9": {}, "2": 7 } }) }),
    );
    const { reading } = await load();
    const lv = reading.get().levels;
    expect(Object.keys(lv)).toEqual(["1"]);
    expect(Object.keys(lv["1"]!.cards)).toEqual(["G:60"]);
    expect(lv["1"]!.cards["G:60"].recent).toHaveLength(5);
  });
});

describe("fichas de nota tras una ronda (013, US2)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("recordRound actualiza la ficha de cada respuesta con la regla de nota débil", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { recordRound, reading, weakCount } = await load();
    recordRound(1, "round", res(), [
      { key: "G:60", ok: true, ms: 800, pressed: 60 },
      { key: "G:62", ok: false, ms: 900, pressed: 64 },
      { key: "G:60", ok: true, ms: 700, pressed: 60 },
    ]);
    const cards = reading.get().levels["1"]!.cards;
    expect(cards["G:60"]).toMatchObject({ seen: 2, weak: false });
    expect(cards["G:62"]).toMatchObject({ seen: 1, weak: true, recent: [{ ok: false, ms: 900 }] });
    expect(weakCount(1)).toBe(1);
    expect(weakCount(2)).toBe(0);
  });

  it("roundToday: hay alguna ronda de lectura con fecha de hoy", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { recordRound, roundToday } = await load();
    const now = new Date(2026, 10, 29, 18);
    expect(roundToday(now)).toBe(false);
    recordRound(2, "round", res(), [], new Date(2026, 10, 28, 18).getTime());
    expect(roundToday(now)).toBe(false);
    recordRound(2, "review", res(), [], new Date(2026, 10, 29, 9).getTime());
    expect(roundToday(now)).toBe(true);
  });
});
