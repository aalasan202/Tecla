import { useEffect, useMemo } from "react";
import { LEVELS } from "../course/content";
import { courseState, legacyOpened, openedLevels } from "../course/state";
import type { LevelN, RecommendExtras } from "../course/types";
import { weakKeys } from "../reading/weak";
import { useMidiContext } from "../midi/MidiProvider";
import { course } from "./course";
import { history } from "./history";
import { progress } from "./progress";
import { reading, roundToday } from "./reading";
import { settings } from "./settings";
import { parts, partStars } from "./parts";
import { findSong } from "./library";
import { nextPart, planOf } from "../music/plan";

/**
 * Estado del Curso para las pantallas: se recalcula al cambiar el progreso, las estrellas de
 * Canciones, el MIDI, las fichas de lectura o el historial (013).
 */
export function useCourse() {
  const cp = course.use();
  const { best } = progress.use();
  const rd = reading.use();
  const partsData = parts.use();
  const { attempts } = history.use();
  const midiOk = useMidiContext().status === "ok";
  // el desbloqueo de desarrollo no existe en la versión publicada
  const unlockAll = import.meta.env.DEV && settings.use().devUnlock;
  const extras = useMemo((): RecommendExtras => {
    const weak: Partial<Record<LevelN, number>> = {};
    for (const n of [1, 2, 3, 4] as LevelN[]) weak[n] = weakKeys(rd.levels[String(n) as "1"]?.cards ?? {}).length;
    // `attempts` solo está para recalcular al terminar una ronda
    void attempts;
    const partOf = (songId: string) => {
      const song = findSong(songId);
      const plan = song ? planOf(song) : null;
      return plan ? { next: nextPart(plan, partStars(songId, plan.bars, partsData.songs)), total: plan.parts.length } : null;
    };
    return { reading: { weak, roundToday: roundToday() }, partOf };
  }, [rd, attempts, partsData]);
  // niveles abiertos que no se cierran al añadir lecciones (017, research R7): la primera vez con la
  // regla anterior a 017; después, cada nivel que se abre
  useEffect(() => {
    const known = cp.opened;
    const now = known === undefined ? legacyOpened(LEVELS, cp) : openedLevels(LEVELS, cp);
    if (known === undefined || Object.keys(now).some((n) => !known[n as "2"])) course.set({ opened: { ...known, ...now } });
  }, [cp]);
  const state = useMemo(() => courseState(LEVELS, cp, best, midiOk, unlockAll, extras), [cp, best, midiOk, unlockAll, extras]);
  return { levels: LEVELS, cp, best, state, midiOk };
}
