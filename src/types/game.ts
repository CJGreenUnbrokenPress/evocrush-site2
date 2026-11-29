/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import { VocabItem } from "../data/vocabData";

export type GameMode = "LEVEL" | "FREE";
export type StakesMode = "AUTO" | "STUDENT_PICK";
export type StudyPauseMode = "2S" | "4S" | "MANUAL";
export type SpecialTileType = "NONE" | "ROW_BLAST" | "BURST_BOMB";

export type FlourishType =
  | "POLICE_FLASH"
  | "FIREWORKS"
  | "SHRINK_EXPAND"
  | "BROKEN_GLASS";

export interface FlourishEvent {
  id: number;
  type: FlourishType;
  matchSize: number;
  multiplier: number;
  vocabWord: string;
}

export interface EarthquakeEvent {
  id: number;
  bonusPoints: number;
  cards: VocabItem[];
  isTeacherPreview: boolean;
}

export interface LeaderboardEntry {
  id: string;
  initials: string; // 3 uppercase letters A-Z
  score: number;
  level: number;
  masteredCount: number;
  bestMultiplier: number;
  mode: GameMode;
  createdAt: number;
}

export interface TermStats {
  vocabId: number;
  attempts: number;
  correct: number;
  streak: number; // 0..3+ (3 = Mastered)
  mastered: boolean;
}

export interface QuizChoice {
  vocabId: number;
  isCorrect: boolean;
  label: string;
}

export type QuestionFormat =
  | "DEFINITION"
  | "EXAMPLE_TO_TERM"
  | "SCENARIO_TO_TERM"
  | "TRAP_CHECK";

export interface ActiveQuiz {
  vocab: VocabItem;
  totalMatchedTiles: number;
  longestRun: number;
  matchLengthMult: number;
  specialTriggered: boolean;
  awaitingRiskChoice: boolean;
  choiceCount: number;
  normalPoints: number;
  finalPointsIfCorrect: number;
  isJackpot: boolean;
  isTeacherPreview: boolean;
  format: QuestionFormat;
  kicker: string;
  headline: string;
  subclue: string;
  choices: QuizChoice[];
}

export interface RevealState {
  vocab: VocabItem;
  awardedPoints: number;
  outcome: "correct" | "wrong" | "jackpot";
  choiceCount: number;
  durationMs: number;
  isManual: boolean;
}
