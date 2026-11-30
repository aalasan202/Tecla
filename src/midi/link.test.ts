import { describe, expect, it } from "vitest";
import { linkChange } from "./link";

describe("linkChange", () => {
  it("se pierde el último teclado", () => expect(linkChange(["A"], [])).toBe("lost"));
  it("vuelve un teclado", () => expect(linkChange([], ["A"])).toBe("back"));
  it("perder uno de dos no cuenta", () => expect(linkChange(["A", "B"], ["A"])).toBeNull());
  it("cambiar de teclado sin quedarse sin ninguno no cuenta", () => expect(linkChange(["A"], ["B"])).toBeNull());
  it("sin teclados antes ni después", () => expect(linkChange([], [])).toBeNull());
});
