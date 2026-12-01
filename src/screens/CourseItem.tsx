import { useEffect } from "react";
import { TopBar } from "../components/TopBar";
import { Practice } from "../components/Practice";
import { findItem } from "../course/state";
import type { CourseItem, Level, Path, PrepareSpec } from "../course/types";
import { recordCourseStars, touchCourse } from "../state/course";
import { useCourse } from "../state/useCourse";
import type { Route } from "../router";
import { CourseLesson, CourseScale } from "./CourseLesson";
import { CourseTip } from "./CourseTip";
import { CourseTest } from "./CourseTest";
import { LessonScreen, PrepareView } from "./LessonScreen";
import { ReadingScreen } from "./ReadingScreen";
import { levelLabel, lockedLevelReason } from "./courseItems";

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="screen">
      <TopBar title={title} back={{ name: "course" }} home />
      <section className="panel">
        <p>{text}</p>
        <a className="btn primary" href="#curso">
          Ir al Curso
        </a>
      </section>
    </div>
  );
}

/** `#curso/<id>`: cualquier elemento de un nivel abierto; si no existe o el nivel está bloqueado, lo explica. */
export function CourseItemScreen({ itemId, review = false, part, full, prepare = false }: { itemId: string; review?: boolean; part?: number; full?: true; prepare?: boolean }) {
  const { levels, state } = useCourse();
  const found = findItem(levels, itemId);
  if (!found) return <Notice title="No encontrado" text="Este paso del Curso no existe." />;
  if (state.items[itemId].status === "locked") return <Notice title="Todavía bloqueado" text={lockedLevelReason(found.level.n)} />;
  const back: Route = { name: "course", level: found.level.n, path: found.path };
  return <ItemView item={found.item} level={found.level} path={found.path} back={back} review={review} part={part} full={full} prepare={prepare} />;
}

function ItemView({
  item,
  level,
  back,
  review,
  part,
  full,
  prepare,
}: {
  item: CourseItem;
  level: Level;
  path: Path;
  back: Route;
  review: boolean;
  part?: number;
  full?: true;
  prepare: boolean;
}) {
  // «Prepara» de una canción recomendada (017, US5)
  if (prepare && item.type === "song" && item.prepare) return <CoursePrepare itemId={item.id} songId={item.songId} spec={item.prepare} back={back} />;
  switch (item.type) {
    case "lesson":
      return <CourseLesson lesson={item.lesson} level={level} back={back} />;
    case "tip":
      return <CourseTip tip={item.tip} back={back} />;
    case "scale":
      return <CourseScale id={item.id} spec={item.scale} level={level} back={back} />;
    case "independence":
      return <Independence item={item} level={level} back={back} />;
    case "song":
      return <CourseSong itemId={item.id} songId={item.songId} back={back} part={part} full={full} />;
    case "reading":
      return <ReadingScreen level={item.level} itemId={item.id} back={back} review={review} />;
  }
}

/** Canción del camino Canciones: la pieza de siempre; el Curso queda como lo último practicado. */
function CourseSong({ itemId, songId, back, part, full }: { itemId: string; songId: string; back: Route; part?: number; full?: true }) {
  useEffect(() => touchCourse(itemId), [itemId]);
  // pieza larga: las partes se quedan dentro del Curso (013)
  const routeFor = (step: number | "full"): Route => (step === "full" ? { name: "courseItem", itemId, full: true } : { name: "courseItem", itemId, part: step });
  return <LessonScreen songId={songId} back={back} onSession={() => touchCourse(itemId)} part={part} full={!!full} routeFor={routeFor} />;
}

function CoursePrepare({ itemId, songId, spec, back }: { itemId: string; songId: string; spec: PrepareSpec; back: Route }) {
  useEffect(() => touchCourse(itemId), [itemId]);
  return <PrepareView songId={songId} spec={spec} back={back} onSession={() => touchCourse(itemId)} />;
}

/** Independencia de manos: exige teclado MIDI (constitución 1.1.0, FR-018–020). */
function Independence({ item, level, back }: { item: Extract<CourseItem, { type: "independence" }>; level: Level; back: Route }) {
  useEffect(() => touchCourse(item.id), [item.id]);
  return (
    <Practice
      timeBucket="technique"
      song={item.song}
      back={back}
      allowLoop={false}
      handsChoice={false}
      beat
      needsMidi
      record={{ key: `course:${item.id}`, src: "course", title: item.song.title, unit: levelLabel(level) }}
      onStep={() => touchCourse(item.id)}
      onPlayResult={(r) => {
        recordCourseStars(item.id, r.stars);
        touchCourse(item.id);
      }}
    />
  );
}

export function CourseTestScreen({ level }: { level: 2 | 3 | 4 }) {
  const { levels } = useCourse();
  const lv = levels[level - 1];
  if (!lv?.test?.length) return <Notice title="No encontrado" text="Este nivel no tiene prueba." />;
  return <CourseTest level={lv} />;
}
