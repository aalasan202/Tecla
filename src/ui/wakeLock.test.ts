import { describe, expect, it, vi } from "vitest";
import { ScreenKeeper, type WakeLockSentinelLike } from "./wakeLock";

/** Sentinela falsa: `drop()` simula que el navegador suelta el bloqueo (pestaña oculta). */
function sentinel() {
  let onRelease: (() => void) | null = null;
  const s = {
    release: vi.fn(async () => onRelease?.()),
    addEventListener: (_t: "release", f: () => void) => {
      onRelease = f;
    },
    drop: () => onRelease?.(),
  };
  return s satisfies WakeLockSentinelLike & { drop(): void };
}

function setup() {
  const made: ReturnType<typeof sentinel>[] = [];
  const state = { visible: true };
  const request = vi.fn(async () => {
    const s = sentinel();
    made.push(s);
    return s;
  });
  const keeper = new ScreenKeeper({ request, visible: () => state.visible });
  return { keeper, request, made, state };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("ScreenKeeper", () => {
  it("pide una sola vez al activar y lo suelta al desactivar", async () => {
    const { keeper, request, made } = setup();
    keeper.set(true);
    keeper.set(true);
    await flush();
    expect(request).toHaveBeenCalledOnce();
    expect(keeper.held).toBe(true);
    keeper.set(false);
    await flush();
    expect(made[0].release).toHaveBeenCalled();
    expect(keeper.held).toBe(false);
  });

  it("oculto no pide; al volver visible, sí", async () => {
    const { keeper, request, state } = setup();
    state.visible = false;
    keeper.set(true);
    await flush();
    expect(request).not.toHaveBeenCalled();
    state.visible = true;
    keeper.onVisibility();
    await flush();
    expect(request).toHaveBeenCalledOnce();
  });

  it("si el navegador lo suelta, lo vuelve a pedir al recuperar la visibilidad", async () => {
    const { keeper, request, made } = setup();
    keeper.set(true);
    await flush();
    made[0].drop();
    expect(keeper.held).toBe(false);
    keeper.onVisibility();
    await flush();
    expect(request).toHaveBeenCalledTimes(2);
    expect(keeper.held).toBe(true);
  });

  it("sin actividad, volver visible no pide nada", async () => {
    const { keeper, request } = setup();
    keeper.onVisibility();
    await flush();
    expect(request).not.toHaveBeenCalled();
  });

  it("desactivar con la petición en vuelo suelta el bloqueo al llegar", async () => {
    const { keeper, made } = setup();
    keeper.set(true);
    keeper.set(false);
    await flush();
    expect(made[0].release).toHaveBeenCalled();
    expect(keeper.held).toBe(false);
  });

  it("un rechazo no lanza y sin API no hace nada", async () => {
    const keeper = new ScreenKeeper({ request: () => Promise.reject(new Error("NotAllowed")), visible: () => true });
    expect(() => keeper.set(true)).not.toThrow();
    await flush();
    expect(keeper.held).toBe(false);
    const none = new ScreenKeeper({ visible: () => true });
    expect(() => none.set(true)).not.toThrow();
    expect(none.held).toBe(false);
  });
});
