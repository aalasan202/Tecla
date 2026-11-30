import { useEffect, useRef } from "react";

/** Lo que usamos del bloqueo de pantalla del navegador (Screen Wake Lock). */
export interface WakeLockSentinelLike {
  release(): Promise<void>;
  addEventListener(type: "release", f: () => void): void;
}

interface Deps {
  /** Pide el bloqueo; sin él (navegador sin la API) no se hace nada. */
  request?: () => Promise<WakeLockSentinelLike>;
  visible: () => boolean;
}

/**
 * Mantiene la pantalla encendida mientras `set(true)` (015, research R3). El navegador suelta el
 * bloqueo al ocultar la página; `onVisibility()` lo vuelve a pedir. Los errores se ignoran.
 */
export class ScreenKeeper {
  private active = false;
  private lock: WakeLockSentinelLike | null = null;
  private pending = false;

  constructor(private deps: Deps) {}

  get held(): boolean {
    return this.lock !== null;
  }

  set(active: boolean): void {
    this.active = active;
    if (active) this.acquire();
    else this.drop();
  }

  onVisibility(): void {
    if (this.active) this.acquire();
  }

  private acquire(): void {
    const { request, visible } = this.deps;
    if (!request || this.lock || this.pending || !visible()) return;
    this.pending = true;
    request().then(
      (lock) => {
        this.pending = false;
        if (!this.active) {
          lock.release().catch(() => {});
          return;
        }
        this.lock = lock;
        lock.addEventListener("release", () => {
          if (this.lock === lock) this.lock = null;
        });
      },
      () => {
        this.pending = false;
      },
    );
  }

  private drop(): void {
    const lock = this.lock;
    this.lock = null;
    lock?.release().catch(() => {});
  }
}

/** La pantalla no se apaga mientras `active` (en los navegadores que lo permiten). */
export function useKeepScreenOn(active: boolean): void {
  const keeper = useRef<ScreenKeeper | null>(null);
  keeper.current ??= new ScreenKeeper({
    request:
      typeof navigator !== "undefined" && "wakeLock" in navigator
        ? () => (navigator as Navigator & { wakeLock: { request(t: "screen"): Promise<WakeLockSentinelLike> } }).wakeLock.request("screen")
        : undefined,
    visible: () => document.visibilityState === "visible",
  });

  useEffect(() => {
    keeper.current?.set(active);
  }, [active]);

  useEffect(() => {
    const k = keeper.current;
    const onVis = () => k?.onVisibility();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      k?.set(false);
    };
  }, []);
}
