import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { ensureAudio, playTone } from "../audio/synth";
import { useMidiInput } from "../midi/MidiProvider";
import { Keyboard, type KeyboardHandle } from "../components/Keyboard";
import { NoteCard } from "../components/NoteCard";
import { TopBar } from "../components/TopBar";
import { READING_LEVELS, poolFor, spell } from "../reading/pool";
import { ReadingRound } from "../reading/round";
import { PAUSE_MS, ROUND_SIZE } from "../reading/stars";
import { pickNotes, weakKeys } from "../reading/weak";
import { parseCardKey, type LevelN, type PoolNote, type ReadingContext, type ReadingResult, type RoundKind } from "../reading/types";
import { noteLabel } from "../music/spelling";
import type { Notation } from "../music/theory";
import type { ScoreNote } from "../music/types";
import { settings } from "../state/settings";
import { reading, recordRound } from "../state/reading";
import { addPractice } from "../state/progress";
import { touchCourse } from "../state/course";
import { useCompactLesson } from "../ui/useCompactLesson";
import { useAttemptInProgress } from "../ui/attempt";
import { useKeepScreenOn } from "../ui/wakeLock";
import { MidiNotice, useMidiNotice } from "../components/MidiNotice";
import type { Route } from "../router";

/** Nombre de una nota tal como se escribe en el contexto, con su octava (Do4, F♯3…). */
export function readingName(note: PoolNote, context: ReadingContext, notation: Notation): string {
  const s = spell(note, context);
  return `${noteLabel({ step: s.step, alter: s.alter }, notation)}${s.octave}`;
}

const keyName = (key: string, notation: Notation): string => {
  const n = parseCardKey(key);
  return n ? readingName(n, "none", notation) : key;
};

interface Props {
  level: LevelN;
  itemId: string;
  back: Route;
  /** Empezar directamente una ronda de repaso (`#curso/lectura-<n>/repaso`). */
  review?: boolean;
}

type Phase = { kind: "start" } | { kind: "playing"; round: ReadingRound } | { kind: "result"; result: ReadingResult; roundKind: RoundKind };

/** Lectura rápida de un nivel (013, US1–US2): inicio, ronda y resultado. */
export function ReadingScreen({ level, itemId, back, review = false }: Props) {
  const { notation } = settings.use();
  const data = reading.use().levels[String(level) as "1"];
  const weak = useMemo(() => weakKeys(data?.cards ?? {}), [data]);
  const [phase, setPhase] = useState<Phase>({ kind: "start" });
  // intento en curso (015): logotipo de inicio y pantalla encendida
  const playing = phase.kind === "playing";
  useAttemptInProgress(playing);
  useKeepScreenOn(playing);
  // teclado MIDI perdido a mitad de una ronda tocada con él: se abandona sin registrar (015, R6)
  const usedMidi = useRef(false);
  const [notice, closeNotice] = useMidiNotice(() => {
    if (phase.kind !== "playing" || !usedMidi.current) return false;
    setPhase({ kind: "start" });
    return true;
  });

  useEffect(() => touchCourse(itemId), [itemId]);

  const start = useCallback(
    (kind: RoundKind) => {
      const lv = READING_LEVELS[level];
      const context = lv.contexts[Math.floor(Math.random() * lv.contexts.length)];
      const items = pickNotes(poolFor(level, context), reading.get().levels[String(level) as "1"]?.cards ?? {}, kind, Math.random);
      usedMidi.current = false;
      setPhase({ kind: "playing", round: new ReadingRound({ level, kind, items, context, now: () => performance.now() }) });
    },
    [level],
  );

  // `#…/repaso`: empieza el repaso al entrar si hay notas que repasar
  const autoStarted = useRef(false);
  useEffect(() => {
    if (review && !autoStarted.current && weak.length) {
      autoStarted.current = true;
      start("review");
    }
  }, [review, weak.length, start]);

  const title = `Lectura · nivel ${level}`;

  if (phase.kind === "playing")
    return (
      <RoundView
        key={phase.round.items.length + ":" + phase.round.kind}
        round={phase.round}
        usedMidi={usedMidi}
        title={title}
        back={back}
        onDone={(result, answers, seconds) => {
          recordRound(level, phase.round.kind, result, answers);
          addPractice(seconds, "reading");
          touchCourse(itemId);
          setPhase({ kind: "result", result, roundKind: phase.round.kind });
        }}
      />
    );

  return (
    <div className="screen reading">
      <TopBar title={title} back={back} home />
      <MidiNotice state={notice} onClose={closeNotice} />
      {phase.kind === "result" ? (
        <section className="panel reading-result">
          <h2>{phase.roundKind === "review" ? "Repaso terminado" : "Ronda terminada"}</h2>
          <p className="stars" aria-label={`${phase.result.stars} de 3 estrellas`}>
            {"★".repeat(phase.result.stars)}
            <span className="muted">{"★".repeat(3 - phase.result.stars)}</span>
          </p>
          <p>
            <strong>
              {phase.result.hits} de {ROUND_SIZE}
            </strong>{" "}
            aciertos · {(phase.result.avgMs / 1000).toFixed(1).replace(".", ",")} s por nota
          </p>
          {phase.result.hard.length > 0 && (
            <p>
              Te han costado: <strong>{phase.result.hard.map((k) => keyName(k, notation)).join(", ")}</strong>
            </p>
          )}
          <div className="row">
            <button className="btn primary" onClick={() => start("round")}>
              Otra ronda
            </button>
            {weak.length > 0 && (
              <button className="btn" onClick={() => start("review")}>
                Repaso
              </button>
            )}
            <button className="btn" onClick={() => setPhase({ kind: "start" })}>
              Volver
            </button>
          </div>
        </section>
      ) : (
        <section className="panel reading-start">
          <p>
            Aparece una nota en el pentagrama: tócala en el teclado. Son {ROUND_SIZE} notas, sin prisa, pero cuanto antes la reconozcas, mejor.
          </p>
          {data?.best && (
            <p className="muted">
              Tu mejor ronda: {"★".repeat(data.best.stars) || "0 ★"} · {data.best.hits} de {ROUND_SIZE} ·{" "}
              {(data.best.avgMs / 1000).toFixed(1).replace(".", ",")} s por nota
            </p>
          )}
          <div className="row">
            <button className="btn primary" onClick={() => start("round")}>
              Ronda
            </button>
            {weak.length > 0 && (
              <button className="btn" onClick={() => start("review")}>
                Repaso
              </button>
            )}
          </div>
          {weak.length > 0 ? (
            <p className="muted">
              {weak.length === 1 ? "Solo tienes una nota que repasar: " : "Notas que repasar: "}
              {weak.map((k) => keyName(k, notation)).join(", ")}
            </p>
          ) : (
            <p className="muted">No tienes notas que repasar. Las que falles o leas despacio aparecerán aquí.</p>
          )}
        </section>
      )}
    </div>
  );
}

function RoundView({
  round,
  title,
  back,
  onDone,
  usedMidi,
}: {
  round: ReadingRound;
  title: string;
  back: Route;
  onDone(result: ReadingResult, answers: ReadingRound["answers"], seconds: number): void;
  usedMidi: MutableRefObject<boolean>;
}) {
  const { notation } = settings.use();
  const compact = useCompactLesson();
  const keys = useRef<KeyboardHandle>(null);
  const startedAt = useRef(performance.now());
  const [, force] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; correct: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  const notes = round.items;
  const low = Math.min(...notes.map((n) => n.m));
  const high = Math.max(...notes.map((n) => n.m));
  // el teclado cubre todo el nivel, no solo la ronda: así no cambia de tamaño entre rondas
  const pool = READING_LEVELS[round.level].notes.map((n) => n.m);
  const kLow = Math.min(low, ...pool);
  const kHigh = Math.max(high, ...pool);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const press = useCallback(
    (m: number) => {
      ensureAudio();
      playTone(m, 0.6);
      const r = round.press(m);
      if (!r.counted) return;
      keys.current?.flash(m, r.ok ? "ok" : "wrong", r.ok ? PAUSE_MS.hit : PAUSE_MS.miss);
      setFeedback({ ok: r.ok, correct: r.correct });
      timer.current = setTimeout(
        () => {
          round.next();
          setFeedback(null);
          if (round.state === "done") done.current(round.result(), round.answers, (performance.now() - startedAt.current) / 1000);
          else force((x) => x + 1);
        },
        r.ok ? PAUSE_MS.hit : PAUSE_MS.miss,
      );
    },
    [round],
  );
  useMidiInput(
    useCallback(
      (m: number) => {
        usedMidi.current = true;
        press(m);
      },
      [press, usedMidi],
    ),
  );

  const note = round.current;
  const guide = useMemo(() => (feedback && !feedback.ok ? [{ m: feedback.correct, h: "R" } as ScoreNote] : []), [feedback]);
  if (!note) return null;

  return (
    <div className={`screen reading playing ${compact ? "compact" : ""}`}>
      <TopBar title={title} back={back} home />
      <div className="reading-stage">
        <p className="reading-count" aria-live="polite">
          {Math.min(round.position + 1, notes.length)} de {notes.length}
          {round.kind === "review" && " · repaso"}
        </p>
        <NoteCard
          note={note}
          context={round.context}
          state={feedback ? (feedback.ok ? "ok" : "miss") : "plain"}
          label={feedback && !feedback.ok ? `Era ${readingName(note, round.context, notation)}` : undefined}
        />
      </div>
      <Keyboard ref={keys} low={kLow} high={kHigh} guide={guide} onPress={press} notation={notation} fit={compact} letters={false} />
    </div>
  );
}
