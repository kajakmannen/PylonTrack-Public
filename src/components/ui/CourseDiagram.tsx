import { DEFAULT_COURSE_OPTIONS, createCourse } from '../../simulator/geometry';
import { DEMO_LAP_COUNT } from '../../simulator/race';
import { CourseView } from '../simulator/CourseView';

const COURSE = createCourse({ ...DEFAULT_COURSE_OPTIONS, raceLaps: DEMO_LAP_COUNT });

/**
 * Static illustration of the proposed course, counterclockwise P1 → P2 → P3 → P1.
 * Schematic only. The dimensions are proposed and are not official until verified.
 */
export function CourseDiagram() {
  return (
    <CourseView
      course={COURSE}
      ariaLabel="Schematic illustration of the triangular pylon course, flown counterclockwise"
    />
  );
}
