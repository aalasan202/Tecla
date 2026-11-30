import { describe, expect, it } from "vitest";
import { DRAG_THRESHOLD, isDrag, scrubX } from "./scrub";

describe("isDrag", () => {
  it("por debajo del umbral es un toque", () => {
    expect(isDrag(0, 0)).toBe(false);
    expect(isDrag(9, 0)).toBe(false);
    expect(isDrag(6, 7)).toBe(false);
  });

  it("desde el umbral es un arrastre, en cualquier dirección", () => {
    expect(DRAG_THRESHOLD).toBe(10);
    expect(isDrag(10, 0)).toBe(true);
    expect(isDrag(-12, 0)).toBe(true);
    expect(isDrag(0, 11)).toBe(true);
  });
});

describe("scrubX", () => {
  it("arrastrar a la derecha retrocede y a la izquierda avanza", () => {
    expect(scrubX(500, 100, 1, 0, 1000)).toBe(400);
    expect(scrubX(500, -100, 1, 0, 1000)).toBe(600);
  });

  it("tiene en cuenta la escala de la partitura", () => {
    expect(scrubX(500, 100, 0.5, 0, 1000)).toBe(300);
  });

  it("recorta a los límites", () => {
    expect(scrubX(500, 1000, 1, 120, 900)).toBe(120);
    expect(scrubX(500, -1000, 1, 120, 900)).toBe(900);
  });
});
