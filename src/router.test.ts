import { describe, expect, it } from "vitest";
import { hrefFor, parseRoute, type Route } from "./router";

describe("rutas de Progreso (011)", () => {
  const routes: Route[] = [
    { name: "progress" },
    { name: "progress", tab: "history" },
    { name: "progress", tab: "pieces" },
    { name: "piece", key: "song:oda2" },
    { name: "piece", key: "course:test:u2" },
    { name: "piece", key: "song:imp-abc/1.full" },
  ];
  it.each(routes.map((r) => [hrefFor(r), r] as const))("%s va y vuelve", (_h, r) => {
    expect(parseRoute(hrefFor(r))).toEqual(r);
  });
  it("las pestañas tienen direcciones en español", () => {
    expect(hrefFor({ name: "progress", tab: "history" })).toBe("#progreso/historial");
    expect(hrefFor({ name: "progress", tab: "pieces" })).toBe("#progreso/piezas");
  });
  it("una pestaña desconocida abre Resumen", () => {
    expect(parseRoute("#progreso/loquesea")).toEqual({ name: "progress" });
  });
  it("una ficha sin clave abre Resumen", () => {
    expect(parseRoute("#progreso/pieza")).toEqual({ name: "progress" });
  });
});

describe("rutas del Curso por niveles (012)", () => {
  const routes: Route[] = [
    { name: "course" },
    { name: "course", level: 3, path: "technique" },
    { name: "course", level: 1, path: "songs" },
    { name: "courseItem", itemId: "l-pulso" },
    { name: "courseTest", level: 3 },
  ];
  it.each(routes.map((r) => [hrefFor(r), r] as const))("%s va y vuelve", (_h, r) => {
    expect(parseRoute(hrefFor(r))).toEqual(r);
  });
  it("los caminos van en español", () => {
    expect(hrefFor({ name: "course", level: 3, path: "technique" })).toBe("#curso/nivel/3/tecnica");
  });
  it("la prueba antigua de la unidad 2 lleva a la del nivel 2", () => {
    expect(parseRoute("#curso/prueba/u2")).toEqual({ name: "courseTest", level: 2 });
  });
  it("un nivel o camino desconocido abre el Curso", () => {
    expect(parseRoute("#curso/nivel/7/tecnica")).toEqual({ name: "course" });
    expect(parseRoute("#curso/nivel/2/otra")).toEqual({ name: "course" });
    expect(parseRoute("#curso/prueba/1")).toEqual({ name: "course" });
  });
});

describe("rutas de la lectura rápida (013)", () => {
  it("#curso/hito-oda/prepara abre «Prepara» y vuelve (017)", () => {
    expect(parseRoute("#curso/hito-oda/prepara")).toEqual({ name: "courseItem", itemId: "hito-oda", prepare: true });
    expect(hrefFor({ name: "courseItem", itemId: "hito-oda", prepare: true })).toBe("#curso/hito-oda/prepara");
  });
  it("#curso/lectura-2/repaso abre la lectura en modo repaso y vuelve", () => {
    expect(parseRoute("#curso/lectura-2/repaso")).toEqual({ name: "courseItem", itemId: "lectura-2", review: true });
    expect(hrefFor({ name: "courseItem", itemId: "lectura-2", review: true })).toBe("#curso/lectura-2/repaso");
  });
  it("#curso/lectura-2 sigue siendo el elemento, sin repaso", () => {
    expect(parseRoute("#curso/lectura-2")).toEqual({ name: "courseItem", itemId: "lectura-2" });
  });
});

describe("rutas de las piezas largas (013)", () => {
  it("parte y pieza completa van y vuelven", () => {
    expect(parseRoute("#leccion/oda2/parte/2")).toEqual({ name: "lesson", songId: "oda2", part: 2 });
    expect(hrefFor({ name: "lesson", songId: "oda2", part: 2 })).toBe("#leccion/oda2/parte/2");
    expect(parseRoute("#leccion/oda2/completa")).toEqual({ name: "lesson", songId: "oda2", full: true });
    expect(hrefFor({ name: "lesson", songId: "oda2", full: true })).toBe("#leccion/oda2/completa");
  });
  it("#leccion/<id> sigue igual y una parte no válida lleva a la pieza", () => {
    expect(parseRoute("#leccion/oda2")).toEqual({ name: "lesson", songId: "oda2" });
    expect(parseRoute("#leccion/oda2/parte/0")).toEqual({ name: "lesson", songId: "oda2" });
    expect(parseRoute("#leccion/oda2/parte/x")).toEqual({ name: "lesson", songId: "oda2" });
  });
});
