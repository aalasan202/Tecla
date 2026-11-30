import { afterEach, describe, expect, it, vi } from "vitest";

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
  return import("./parts");
}

describe("estrellas por parte (013, research R11)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("guarda el máximo de cada parte", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { parts, recordPartStars, partStars } = await load();
    recordPartStars("pieza", 48, 2, 1);
    recordPartStars("pieza", 48, 2, 3);
    recordPartStars("pieza", 48, 2, 2);
    recordPartStars("pieza", 48, 1, 2);
    expect(parts.get().songs.pieza).toEqual({ bars: 48, best: [2, 3] });
    expect(partStars("pieza", 48)).toEqual([2, 3]);
  });

  it("si la pieza cambió de compases, empieza de cero", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { parts, recordPartStars, partStars } = await load();
    recordPartStars("imp", 48, 1, 3);
    expect(partStars("imp", 60)).toEqual([]);
    recordPartStars("imp", 60, 2, 1);
    expect(parts.get().songs.imp).toEqual({ bars: 60, best: [0, 1] });
  });

  it("forgetParts borra la pieza", async () => {
    vi.stubGlobal("localStorage", fakeStorage());
    const { parts, recordPartStars, forgetParts } = await load();
    recordPartStars("a", 40, 1, 2);
    recordPartStars("b", 40, 1, 2);
    forgetParts("a");
    expect(Object.keys(parts.get().songs)).toEqual(["b"]);
  });

  it("descarta entradas mal formadas al cargar", async () => {
    vi.stubGlobal("localStorage", fakeStorage({ "tecla-parts": JSON.stringify({ songs: { ok: { bars: 40, best: [2, 9, "x"] }, mal: { best: [] }, otra: 3 } }) }));
    const { parts } = await load();
    expect(parts.get().songs).toEqual({ ok: { bars: 40, best: [2, 3, 0] } });
  });
});
