import { useCallback, useEffect, useRef, useState } from "react";
import { ensureAudio, playClick } from "../audio/synth";
import { useMidiInput } from "../midi/MidiProvider";
import { estimateLatency } from "../engine/latency";

/** 90 pulsos por minuto. */
const INTERVAL = 667;
const LEAD_IN = 4;
const MEASURED = 8;

type Phase = "lead-in" | "measuring";

/**
 * Prueba de latencia (016, US1): cuatro clics de preparación y ocho de medida; el alumno toca a la
 * vez que cada clic (zona grande, cualquier tecla del ordenador o el teclado MIDI). Al terminar
 * devuelve la latencia medida o null si hay que repetir.
 */
export function LatencyTest({ onDone, onCancel }: { onDone(ms: number | null): void; onCancel(): void }) {
  const [phase, setPhase] = useState<Phase>("lead-in");
  const [count, setCount] = useState(0);
  const clicks = useRef<number[]>([]);
  const presses = useRef<number[]>([]);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    ensureAudio();
    const origin = performance.now() + 400;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < LEAD_IN + MEASURED; i++) {
      timers.push(
        setTimeout(
          () => {
            playClick(i % 4 === 0);
            if (i >= LEAD_IN) clicks.current.push(performance.now());
            setPhase(i >= LEAD_IN ? "measuring" : "lead-in");
            setCount(i + 1);
          },
          origin + i * INTERVAL - performance.now(),
        ),
      );
    }
    // medio intervalo después del último clic para recoger la última pulsación
    timers.push(
      setTimeout(
        () => done.current(estimateLatency(clicks.current, presses.current, INTERVAL)),
        origin + (LEAD_IN + MEASURED - 0.5) * INTERVAL - performance.now(),
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  // se guardan todas: las de la preparación quedan a más de medio intervalo de los clics de medida
  // y estimateLatency las descarta
  const press = useCallback(() => {
    presses.current.push(performance.now());
  }, []);
  useMidiInput(press);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.key === "Escape") return;
      e.preventDefault();
      press();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [press]);

  const left = phase === "lead-in" ? LEAD_IN - count : null;
  return (
    <div className="latency-test" role="group" aria-label="Prueba de latencia">
      <p>Toca una tecla (aquí, en el ordenador o en tu teclado MIDI) a la vez que cada clic.</p>
      <button type="button" className="latency-pad" onPointerDown={(e) => (e.preventDefault(), press())}>
        {left !== null ? (left > 0 ? `Preparados… ${left}` : "¡Ya!") : `Clic ${Math.min(count - LEAD_IN, MEASURED)} de ${MEASURED}`}
      </button>
      <button type="button" className="btn" onClick={onCancel}>
        Cancelar
      </button>
    </div>
  );
}
