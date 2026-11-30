import { TopBar } from "../components/TopBar";
import { nextPart, type Plan } from "../music/plan";
import type { SongDef } from "../music/types";
import { hrefFor, type Route } from "../router";
import { partStars, parts as partsStore } from "../state/parts";
import { progress } from "../state/progress";

const stars = (n: number) => (
  <span className="stars" aria-label={`${n} de 3 estrellas`}>
    {"★".repeat(n)}
    <span className="muted">{"★".repeat(3 - n)}</span>
  </span>
);

/**
 * Plan de una pieza larga (013, US3): sus partes con el estado de cada una, la siguiente
 * propuesta y la pieza completa. Ninguna parte bloquea a otra (FR-017).
 */
export function PlanView({ song, plan, back, routeFor }: { song: SongDef; plan: Plan; back: Route; routeFor(step: number | "full"): Route }) {
  const songs = partsStore.use().songs;
  const best = partStars(song.id, plan.bars, songs);
  const fullStars = progress.use().best[song.id];
  const next = nextPart(plan, best);
  const n = plan.parts.length;

  return (
    <div className="screen plan">
      <TopBar title={song.title} back={back} home />
      <section className="panel">
        <p>
          Es una pieza larga ({plan.bars} compases). Apréndela en {n} partes con el bucle ya puesto y, cuando las tengas, tócala completa.
        </p>
        <a className="btn primary" href={hrefFor(routeFor(next))}>
          {next === "full" ? "Tocar la pieza completa" : `Siguiente: parte ${next} de ${n}`}
        </a>
      </section>
      <ol className="plan-parts">
        {plan.parts.map((p, i) => {
          const s = best[i];
          const passed = (s ?? 0) >= 2;
          return (
            <li key={i} className={`plan-part ${passed ? "done" : ""} ${next === i + 1 ? "next" : ""}`}>
              <a href={hrefFor(routeFor(i + 1))}>
                <strong>Parte {i + 1}</strong>
                <span className="muted">
                  compases {p.from}–{p.to}
                </span>
                {s === undefined ? <span className="muted">Sin empezar</span> : stars(s)}
              </a>
            </li>
          );
        })}
        <li className={`plan-part full ${next === "full" ? "next" : ""}`}>
          <a href={hrefFor(routeFor("full"))}>
            <strong>Pieza completa</strong>
            <span className="muted">compases 1–{plan.bars}</span>
            {fullStars === undefined ? <span className="muted">Sin empezar</span> : stars(fullStars)}
          </a>
        </li>
      </ol>
      <p className="foot">Una parte se supera con 2 estrellas en Tocar: detén el bucle cuando te salga bien.</p>
    </div>
  );
}
