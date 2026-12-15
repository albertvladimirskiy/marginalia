import type { Feedback, Round2, PremiseCard, ImitationJudgment, EditorNotes, LessonContentAI } from '../ai/schemas';

export type TrackId =
  | 'foundations'
  | 'essay'
  | 'philosophy'
  | 'fiction'
  | 'novel'
  | 'screen'
  | 'style'
  | 'compression';

export type DraftKind = 'freewrite' | 'warmup' | 'study' | 'draft1' | 'draft2' | 'reflection' | 'chapter' | 'imitation' | 'scratch';

export interface Draft {
  id: string;
  kind: DraftKind;
  title: string;
  text: string;
  words: number;
  createdAt: number;
  updatedAt: number;
  lessonId?: string;
  track?: TrackId;
  sessionId?: string;
  projectId?: string;
  /** Chapter order inside a project. */
  order?: number;
  imitation?: { masterId: string; technique: string; judgment?: ImitationJudgment; /** Evidence quotes that could not be found word for word in the attempt. */ unverified?: string[] };
  editorNotes?: EditorNotes;
}

export interface Version {
  id?: number;
  draftId: string;
  text: string;
  words: number;
  savedAt: number;
}

/** A complete lesson, whether hand-written (Foundations) or generated just-in-time. */
export interface LessonContent extends LessonContentAI {
  id: string;
  track: TrackId;
  masterLens: string;
}

export interface CachedLesson {
  id: string;
  content: LessonContent;
  generatedAt: number;
  model: string;
  updatedAt?: number;
}

export type SessionStep = 'warmup' | 'lesson' | 'study' | 'draft' | 'feedback' | 'revise' | 'reflect' | 'done';

/** `unverified`: quotes the mentor gave that could not be found word for word in the draft. */
export type FeedbackResult = { ok: true; data: Feedback; unverified?: string[] } | { ok: false; raw: string };
export type Round2Result = { ok: true; data: Round2; unverified?: string[] } | { ok: false; raw: string };

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export interface Usage {
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

export interface Session {
  id: string;
  date: string;
  kind: 'lesson' | 'review';
  lessonId?: string;
  longform?: boolean;
  /** For review sessions: the older draft being revised. */
  reviewOfId?: string;
  step: SessionStep;
  warmupId?: string;
  study: string[];
  draft1Id?: string;
  draft2Id?: string;
  feedback1?: FeedbackResult;
  feedback2?: Round2Result;
  /** Offline path: the student names their own priority #1. */
  selfPriority?: string;
  selfScores?: Record<string, number>;
  reflection?: string;
  chat?: ChatMsg[];
  usage: Usage;
  startedAt: number;
  completedAt?: number;
  /** Unfinished and set aside from Today; opening it again picks it back up. */
  setAsideAt?: number;
  updatedAt?: number;
}

export interface Character {
  id: string;
  name: string;
  want: string;
  fear: string;
  contradiction: string;
  voice: string;
  notes: string;
}

export interface SceneCard {
  id: string;
  title: string;
  goal: string;
  conflict: string;
  turn: string;
}

export interface Project {
  id: string;
  title: string;
  kind: 'novel' | 'screenplay' | 'collection' | 'other';
  premise: string;
  premiseCard: PremiseCard;
  references: string[];
  characters: Character[];
  /** Array order is the outline order. */
  scenes: SceneCard[];
  dailyGoal: number;
  workshop: ChatMsg[];
  createdAt: number;
  /** Stamped by the write hooks; 0 on a never-edited seed. */
  updatedAt?: number;
}

export interface ReadingEntry {
  id: string;
  title: string;
  author: string;
  read: boolean;
  notes: string;
  noticed: string;
  finishedAt?: number;
  updatedAt?: number;
}

export interface WordLogEntry {
  /**
   * `${date}|${projectId}|${deviceId}`: projectId is '' for non-project writing. One row per
   * device, so two devices never overwrite each other's count; readers sum rows. Rows from
   * before sync have no device part.
   */
  id: string;
  date: string;
  projectId: string;
  words: number;
  updatedAt?: number;
}

/** A deletion to propagate: `key` is `${table}|${id}`. */
export interface Tombstone {
  key: string;
  table: string;
  id: string;
  updatedAt: number;
}

/** The record version this device last synced, to tell its own pushes from other devices' edits. */
export interface SyncBase {
  key: string;
  updatedAt: number;
}

export type { Feedback, Round2, PremiseCard, ImitationJudgment, EditorNotes };
