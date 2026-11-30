import { describe, expect, it } from "vitest";
import { LATENCY_MAX, clampLatency, estimateLatency } from "./latency";

const I = 667;
const clicks = Array.from({ length: 8 }, (_, i) => 1000 + i * I);
const after = (ms: number[]) => clicks.map((c, i) => c + ms[i % ms.length]);

describe("clampLatency", () => {
  it("recorta, redondea a 5 y descarta lo que no es un número", () => {
    expect(clampLatency("abc")).toBe(0);
    expect(clampLatency(Number.NaN)).toBe(0);
    expect(clampLatency(-20)).toBe(0);
    expect(clampLatency(999)).toBe(LATENCY_MAX);
    expect(clampLatency(123)).toBe(125);
    expect(clampLatency(122)).toBe(120);
  });
});

describe("estimateLatency", () => {
  it("retraso constante", () => {
    expect(estimateLatency(clicks, after([200]), I)).toBe(200);
  });

  it("con algo de ruido, la mediana", () => {
    expect(estimateLatency(clicks, after([190, 210, 205, 195, 200, 215, 185, 200]), I)).toBe(200);
  });

  it("una pulsación despistada no cambia el resultado", () => {
    const presses = after([200]);
    presses[3] = clicks[3] + 320;
    expect(estimateLatency(clicks, presses, I)).toBe(200);
  });

  it("solo la primera pulsación de cada clic cuenta", () => {
    const presses = [...after([150]), ...clicks.map((c) => c + 160)];
    expect(estimateLatency(clicks, presses, I)).toBe(150);
  });

  it("pocas pulsaciones válidas: repetir", () => {
    expect(estimateLatency(clicks, after([200]).slice(0, 4), I)).toBeNull();
  });

  it("toque irregular: repetir", () => {
    expect(estimateLatency(clicks, after([0, 250, 30, 280, -60, 220, 10, 300]), I)).toBeNull();
  });

  it("adelantarse da 0 y lo muy lento se recorta", () => {
    expect(estimateLatency(clicks, after([-40]), I)).toBe(0);
    expect(estimateLatency(clicks, after([330]), I)).toBe(LATENCY_MAX);
  });
});
