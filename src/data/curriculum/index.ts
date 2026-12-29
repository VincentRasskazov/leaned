import type { CurriculumModule, LessonSection } from '../../types';
import { MODULES_0_TO_2 } from './modules0to2';
import { MODULES_3_TO_4 } from './modules3to4';
import { MODULES_5_TO_6 } from './modules5to6';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  ...MODULES_0_TO_2,
  ...MODULES_3_TO_4,
  ...MODULES_5_TO_6,
];

export const ALL_SECTIONS: LessonSection[] = CURRICULUM_MODULES.flatMap(
  (m) => m.sections,
);

export const TOTAL_NOMINAL_HOURS = CURRICULUM_MODULES.reduce(
  (acc, m) => acc + m.nominalHours,
  0,
);
