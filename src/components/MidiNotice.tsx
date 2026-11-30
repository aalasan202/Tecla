import { useCallback, useEffect, useRef, useState } from "react";
import { useMidiLink } from "../midi/MidiProvider";

export type MidiNoticeState = { kind: "lost" } | { kind: "back"; name: string } | null;

/** Aviso sobre la práctica cuando se pierde el teclado MIDI y cuando vuelve (015, US3). */
export function MidiNotice({ state, onClose }: { state: MidiNoticeState; onClose(): void }) {
  if (!state) return null;
  return (
    <div className={`midi-notice ${state.kind}`} role="alert">
      {state.kind === "lost" ? (
        <>
          <strong>Se ha desconectado el teclado MIDI</strong>
          <span>Comprueba que está encendido y el cable o el Bluetooth. Puedes seguir con el teclado de la pantalla.</span>
        </>
      ) : (
        <strong>Teclado conectado: {state.name}</strong>
      )}
      <button type="button" className="midi-notice-close" aria-label="Cerrar aviso" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

/** «Conectado de nuevo» se cierra solo a los 3 s (FR-015). */
const BACK_MS = 3000;

/**
 * Estado del aviso para una pantalla de práctica. `onLost` decide si se avisa (intento en curso y
 * tocado con MIDI) y hace lo que toque con la práctica; devuelve true si hay que mostrar el aviso.
 */
export function useMidiNotice(onLost: () => boolean): [MidiNoticeState, () => void] {
  const [notice, setNotice] = useState<MidiNoticeState>(null);
  const lost = useRef(onLost);
  lost.current = onLost;
  const shown = useRef(notice);
  shown.current = notice;
  useMidiLink((change, devices) => {
    if (change === "lost") {
      if (lost.current()) setNotice({ kind: "lost" });
    } else if (shown.current?.kind === "lost") setNotice({ kind: "back", name: devices.join(", ") });
  });
  useEffect(() => {
    if (notice?.kind !== "back") return;
    const t = setTimeout(() => setNotice(null), BACK_MS);
    return () => clearTimeout(t);
  }, [notice]);
  const close = useCallback(() => setNotice(null), []);
  return [notice, close];
}
