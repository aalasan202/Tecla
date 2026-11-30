import { useEffect, useRef, useState } from "react";
import { loadVexFlow } from "./ScoreView";
import { keyOf, spell } from "../reading/pool";
import type { PoolNote, ReadingContext } from "../reading/types";

const SHARP_KEYS = ["C", "G", "D", "A", "E", "B", "F#", "C#"];
const FLAT_KEYS = ["C", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
const keySpec = (key: number) => (key >= 0 ? SHARP_KEYS[key] : FLAT_KEYS[-key]);

const W = 240;
const H = 170;

interface Props {
  note: PoolNote;
  context: ReadingContext;
  /** Color de la nota: normal, acierto o fallo. */
  state?: "plain" | "ok" | "miss";
  /** Nombre que se enseña tras un fallo (FR-006: durante la ronda, nunca). */
  label?: string;
}

/**
 * Una sola nota en su pentagrama, con su clave y, en el nivel 4, su armadura (lectura rápida,
 * 013, research R7). Usa el mismo grabado de VexFlow que la partitura.
 */
export function NoteCard({ note, context, state = "plain", label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadVexFlow().then(
      (vf) => {
        const el = host.current;
        if (!alive || !el) return;
        const { Accidental, Formatter, Renderer, Stave, StaveNote, Voice } = vf;
        el.innerHTML = "";
        const renderer = new Renderer(el, Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();
        const clef = note.clef === "G" ? "treble" : "bass";
        const stave = new Stave(6, 40, W - 12);
        stave.addClef(clef);
        if (context !== "none") stave.addKeySignature(keySpec(keyOf(context)));
        stave.setContext(ctx).draw();
        const s = spell(note, context);
        const acc = s.alter === 1 ? "#" : s.alter === -1 ? "b" : "";
        const vn = new StaveNote({ keys: [`${s.step.toLowerCase()}${acc}/${s.octave}`], duration: "w", clef });
        if (s.show) vn.addModifier(new Accidental(acc), 0);
        const voice = new Voice({ numBeats: 4, beatValue: 4 }).setMode(Voice.Mode.SOFT).addTickables([vn]);
        new Formatter().joinVoices([voice]).format([voice], W - stave.getNoteStartX() - 30);
        voice.draw(ctx, stave);
        const svg = el.querySelector("svg");
        if (svg) {
          svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
          svg.removeAttribute("width");
          svg.removeAttribute("height");
        }
      },
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [note, context]);

  return (
    <figure className={`note-card ${state}`}>
      {failed ? <p className="muted">No se pudo cargar la partitura.</p> : <div ref={host} className="vfl note-card-staff" aria-hidden="true" />}
      <figcaption className="note-card-label" aria-live="polite">
        {label ?? " "}
      </figcaption>
    </figure>
  );
}
