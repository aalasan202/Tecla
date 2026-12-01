import { useMemo } from "react";
import { findSong } from "../state/library";
import { baseId } from "../state/imported";
import { buildScore } from "../music/score";
import { planOf, type Plan } from "../music/plan";
import { progress, recordSession, recordStars } from "../state/progress";
import { recordPartStars } from "../state/parts";
import { TopBar } from "../components/TopBar";
import { Practice } from "../components/Practice";
import type { Route } from "../router";
import { PlanView } from "./PlanView";
import type { PrepareSpec } from "../course/types";

interface Props {
  songId: string;
  /** A dónde vuelve Atrás (Canciones por defecto; el Curso cuando es un hito). */
  back?: Route;
  /** Tras guardar la sesión (entrar, cambiar de paso, terminar): el Curso lo usa para «Continuar». */
  onSession?(): void;
  /** Pieza larga: parte que se practica (1‑based) o la pieza completa (013). Sin ninguno, el plan. */
  part?: number;
  full?: boolean;
  /** Ruta de una parte o de la pieza completa (Canciones o Curso). */
  routeFor?(step: number | "full"): Route;
}

export function LessonScreen({ songId, back = { name: "songs" }, onSession, part, full = false, routeFor }: Props) {
  const song = findSong(songId);
  const plan = useMemo(() => (song ? planOf(song) : null), [song]);
  if (!song) {
    return (
      <div className="screen">
        <TopBar title="Canción no encontrada" back={back} home />
        <p>
          Esta canción no existe. <a href="#canciones">Ver todas las canciones</a>
        </p>
      </div>
    );
  }
  const to = routeFor ?? ((step: number | "full"): Route => (step === "full" ? { name: "lesson", songId: song.id, full: true } : { name: "lesson", songId: song.id, part: step }));
  if (plan) {
    const planRoute: Route = { name: "lesson", songId: song.id };
    const planBack = routeFor ? back : planRoute;
    if (part && part <= plan.parts.length)
      return <LessonView key={`${song.id}#${part}`} songId={song.id} back={routeFor ? backToPlan(routeFor, back) : planBack} onSession={onSession} plan={plan} part={part} />;
    if (!full) return <PlanView song={song} plan={plan} back={back} routeFor={to} />;
    return <LessonView key={`${song.id}#full`} songId={song.id} back={routeFor ? backToPlan(routeFor, back) : planBack} onSession={onSession} />;
  }
  return <LessonView key={song.id} songId={song.id} back={back} onSession={onSession} />;
}

/** En el Curso, Atrás desde una parte vuelve al plan del elemento (su ruta sin parte). */
function backToPlan(routeFor: (step: number | "full") => Route, fallback: Route): Route {
  const r = routeFor(1);
  if (r.name === "courseItem") return { name: "courseItem", itemId: r.itemId };
  if (r.name === "lesson") return { name: "lesson", songId: r.songId };
  return fallback;
}

function LessonView({ songId, back, onSession, plan, part }: { songId: string; back: Route; onSession?: () => void; plan?: Plan; part?: number }) {
  const song = findSong(songId)!;
  const twoHands = useMemo(() => buildScore(song).twoHands, [song]);
  const range = plan && part ? plan.parts[part - 1] : null;
  // «Continuar» tras cambiar de versión una importada: se retoma en el mismo paso
  const resume = useMemo(() => {
    const last = progress.get().last;
    return last !== null && baseId(last.songId) === baseId(songId) && (last.part ?? 0) === (part ?? 0) ? last : null;
  }, [songId, part]);
  const title = range && plan ? `${song.title} · Parte ${part} de ${plan.parts.length}` : song.title;

  return (
    <Practice
      song={song}
      back={back}
      initialMode={resume?.mode}
      initialHands={resume?.hands}
      initialLoop={range ? { from: range.from - 1, to: range.to - 1 } : undefined}
      record={{ key: `song:${songId}`, src: "song", title }}
      onStep={(mode, hands) => {
        recordSession({ songId, mode, hands, progress: resume && resume.mode === mode && resume.hands === hands ? resume.progress : 0, ...(part ? { part } : {}) });
        onSession?.();
      }}
      onAttempt={(mode, hands, p) => {
        recordSession({ songId, mode, hands, progress: p, ...(part ? { part } : {}) });
        onSession?.();
      }}
      onPlayResult={(r, hands) => {
        if (!twoHands || hands === "both") recordStars(songId, r.stars);
      }}
      onLoopResult={(best, used, hands) => {
        // solo cuenta para la parte si el bucle es exactamente el suyo y, a dos manos, con las dos (research R9)
        if (!plan || !range || !part) return;
        if (used.from !== range.from - 1 || used.to !== range.to - 1) return;
        if (twoHands && hands !== "both") return;
        recordPartStars(songId, plan.bars, part, best.stars);
      }}
    />
  );
}


/**
 * «Prepara» (017, US5): la canción con el bucle ya puesto en sus compases difíciles. Es opcional:
 * no guarda estrellas de la canción ni del Curso ni cuenta como intento; el tiempo sí suma.
 */
export function PrepareView({ songId, spec, back, onSession }: { songId: string; spec: PrepareSpec; back: Route; onSession?(): void }) {
  const song = findSong(songId);
  const prepared = useMemo(() => (song ? { ...song, title: `Prepara: ${song.title}` } : null), [song]);
  if (!prepared) return <LessonScreen songId={songId} back={back} />;
  const hint = `Compases ${spec.from}–${spec.to}: ${spec.text} Repítelos en bucle hasta que salgan; luego toca la canción entera.`;
  return (
    <Practice
      song={prepared}
      back={back}
      initialLoop={{ from: spec.from - 1, to: spec.to - 1 }}
      hint={{ listen: hint, learn: hint, play: hint }}
      onStep={() => onSession?.()}
    />
  );
}
