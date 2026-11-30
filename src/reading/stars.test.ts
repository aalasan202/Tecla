import { describe, expect, it } from "vitest";
import { PAUSE_MS, ROUND_SIZE, readingStars } from "./stars";

describe("estrellas de una ronda (013, FR-005, research R4)", () => {
  const t = 2000;
  it("3 con 19 o más aciertos y tiempo medio dentro del objetivo", () => {
    expect(readingStars(19, t, t)).toBe(3);
    expect(readingStars(20, 900, t)).toBe(3);
  });
  it("2 con 16 o más (o con 19+ pero lento)", () => {
    expect(readingStars(19, t + 1, t)).toBe(2);
    expect(readingStars(20, t + 1, t)).toBe(2);
    expect(readingStars(16, 500, t)).toBe(2);
  });
  it("1 con 12 a 15; 0 por debajo", () => {
    expect(readingStars(15, 500, t)).toBe(1);
    expect(readingStars(12, 500, t)).toBe(1);
    expect(readingStars(11, 500, t)).toBe(0);
  });
  it("pausas: el fallo se ve menos de 2 s (FR-004); 20 notas por ronda", () => {
    expect(PAUSE_MS).toEqual({ hit: 250, miss: 1200 });
    expect(PAUSE_MS.miss).toBeLessThan(2000);
    expect(ROUND_SIZE).toBe(20);
  });
});
