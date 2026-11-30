import { afterEach, describe, expect, it, vi } from "vitest";
import { currentAttempt, registerAttempt, subscribeAttempt } from "./attempt";

const offs: (() => void)[] = [];
const reg = (...args: Parameters<typeof registerAttempt>) => {
  const off = registerAttempt(...args);
  offs.push(off);
  return off;
};
afterEach(() => offs.splice(0).forEach((off) => off()));

describe("intento en curso", () => {
  it("sin registros no hay intento", () => {
    expect(currentAttempt()).toEqual({ active: false });
  });

  it("registrar y dar de baja", () => {
    const pause = vi.fn();
    const off = reg({ active: true, pause });
    expect(currentAttempt().active).toBe(true);
    currentAttempt().pause?.();
    expect(pause).toHaveBeenCalledOnce();
    off();
    expect(currentAttempt().active).toBe(false);
  });

  it("varios registros: activo si alguno lo está; pausa del último que la tiene", () => {
    const outer = vi.fn();
    const inner = vi.fn();
    reg({ active: true, pause: outer });
    const off = reg({ active: false, pause: inner });
    reg({ active: true });
    expect(currentAttempt().active).toBe(true);
    currentAttempt().pause?.();
    expect(inner).toHaveBeenCalledOnce();
    off();
    currentAttempt().pause?.();
    expect(outer).toHaveBeenCalledOnce();
  });

  it("avisa a los suscriptores al registrar y al dar de baja", () => {
    const fn = vi.fn();
    const unsub = subscribeAttempt(fn);
    const off = reg({ active: true });
    off();
    expect(fn).toHaveBeenCalledTimes(2);
    unsub();
  });

  it("la instantánea no cambia si no cambia nada", () => {
    reg({ active: true });
    expect(currentAttempt()).toBe(currentAttempt());
  });
});
