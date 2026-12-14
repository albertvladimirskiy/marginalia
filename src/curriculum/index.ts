import type { LessonContent } from '../data/types';
import { FOUNDATIONS_A } from './foundations-a';
import { FOUNDATIONS_B } from './foundations-b';
import { FOUNDATIONS_C } from './foundations-c';
import { LEVEL1_ESSAY_PHILOSOPHY } from './level1-essay-philosophy';
import { LEVEL1_FICTION_NOVEL } from './level1-fiction-novel';
import { LEVEL1_SCREEN_STYLE_COMPRESSION } from './level1-screen-style-compression';
import { LEVEL2_A } from './level2-a';
import { LEVEL2_B } from './level2-b';
import { LEVEL2_C } from './level2-c';

export { SYLLABUS, syllabusById } from './syllabus';
export { TRACKS, trackName } from './types';
export type { SyllabusEntry } from './types';

/**
 * Hand-written lessons: the Foundations track, level 1 of every other track, and the level-2 lessons written so far.
 * Any syllabus entry without one is generated just-in-time by the Tutor.
 */
export const WRITTEN_LESSONS = new Map<string, LessonContent>(
  [...FOUNDATIONS_A, ...FOUNDATIONS_B, ...FOUNDATIONS_C, ...LEVEL1_ESSAY_PHILOSOPHY, ...LEVEL1_FICTION_NOVEL, ...LEVEL1_SCREEN_STYLE_COMPRESSION, ...LEVEL2_A, ...LEVEL2_B, ...LEVEL2_C].map((l) => [l.id, l]),
);
