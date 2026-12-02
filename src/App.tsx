/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  ChevronDown,
  ChevronUp,
  Flame,
  KeyRound,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { onAuthStateChanged, User } from "firebase/auth";
import { deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { AmbientLabBackdrop } from "./components/AmbientLabBackdrop";
import { CandyIcon } from "./components/CandyIcon";
import { CheerEvent, CheerOverlay } from "./components/CheerOverlay";
import { EarthquakeOverlay } from "./components/EarthquakeOverlay";
import { ExitTicketView } from "./components/ExitTicketView";
import { FieldGuideView } from "./components/FieldGuideView";
import { FullscreenReveal } from "./components/FullscreenReveal";
import { GraphicFlourishOverlay } from "./components/GraphicFlourishOverlay";
import { LeaderboardView } from "./components/LeaderboardView";
import {
  MatchBoard,
  MatchBoardHandle,
  MatchTriggerPayload,
} from "./components/MatchBoard";
import { QuizModal } from "./components/QuizModal";
import { ScienceCutsceneModal } from "./components/ScienceCutsceneModal";
import {
  ScienceLabView,
  SeededVideoFrame,
} from "./components/ScienceLabView";
import { LabCrystalStar, LabCrystalStars } from "./components/LabCrystalStars";
import { TitleLaunchScreen } from "./components/TitleLaunchScreen";
import {
  SANCTUM_ENGINE_CLASS,
  SANCTUM_ENGINE_PALETTE,
  SanctumEngineIcon,
} from "./components/SanctumEnginePrimitives";
import {
  StarlightOverlayView,
  StarlightQuestOverlay,
} from "./components/starlightQuest/StarlightQuestOverlay";
import {
  DOOR_ENGINES,
  EVO_CRUSH_FIELD_CLUE,
} from "./config/evoCrushGateConfig";
import { CHOICE_BASE_POINTS, VOCAB_ITEMS } from "./data/vocabData";
import {
  auth,
  db,
  handleFirestoreError,
  INITIALS_PATTERN,
  OperationType,
  sanitizeLeaderboardEntry,
  signInWithGooglePopup,
  signOutUser,
  submitEntryToCloudTop50,
  syncStudentCloudProgress,
} from "./firebase";
import {
  ActiveQuiz,
  EarthquakeEvent,
  FlourishEvent,
  FlourishType,
  GameMode,
  LeaderboardEntry,
  QuestionFormat,
  QuizChoice,
  RevealState,
  StakesMode,
  StudyPauseMode,
  TermStats,
} from "./types/game";
import {
  setReadAloudEnabled,
  setSoundMuted,
  sfxCheer,
  sfxCorrect,
  sfxEarthquake,
  sfxFireworks,
  sfxGlassShatter,
  sfxJackpot,
  sfxPoliceSiren,
  sfxShrinkExpand,
  sfxWrong,
  speakText,
  stopSpeech,
} from "./utils/soundEngine";

type NavTab = "PLAY" | "LAB" | "LEADERBOARD" | "GUIDE" | "TICKET";

const SAVE_STORAGE_KEY = "mr_greens_evo_crush_v2";
const LEADERBOARD_STORAGE_KEY = "mr_greens_evo_crush_top50_v1";
const READ_ALOUD_STORAGE_KEY = "mr_greens_evo_crush_read_aloud_v1";
const AUTO_3D_STORAGE_KEY = "mr_greens_evo_crush_auto_3d_v1";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const CLASSROOM_CHEERS = [
  "Way to Go, Scientist!",
  "Evolution Master!",
  "Brilliant Biology!",
  "Mr. Green Approves!",
  "DNA Superstar!",
  "Nailed That Concept!",
  "Outstanding Science!",
];

function loadInitialAuto3D(): boolean {
  try {
    const saved = localStorage.getItem(AUTO_3D_STORAGE_KEY);
    if (saved === "false") return false;
    if (saved === "true") return true;
  } catch {
    // Ignore storage read errors
  }
  return true;
}

function loadInitialReadAloud(): boolean {
  try {
    const saved = localStorage.getItem(READ_ALOUD_STORAGE_KEY);
    if (saved === "false") return false;
    if (saved === "true") return true;
  } catch {
    // Ignore storage read errors
  }
  return true;
}

function createDefaultStats(): TermStats[] {
  return VOCAB_ITEMS.map((v) => ({
    vocabId: v.id,
    attempts: 0,
    correct: 0,
    streak: 0,
    mastered: false,
  }));
}

function loadSavedProgress(): {
  bestScore: number;
  highestLevel: number;
  termStats: TermStats[];
} {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.termStats) && parsed.termStats.length === 10) {
        return {
          bestScore: Number(parsed.bestScore) || 0,
          highestLevel: Math.max(1, Number(parsed.highestLevel) || 1),
          termStats: parsed.termStats,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    bestScore: 0,
    highestLevel: 1,
    termStats: createDefaultStats(),
  };
}

function loadLocalLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .map(sanitizeLeaderboardEntry)
          .sort((a, b) => b.score - a.score)
          .slice(0, 50);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function getMatchMultiplier(
  longestRun: number,
  totalMatchedTiles: number
): number {
  if (longestRun >= 6 || totalMatchedTiles >= 6) return 4;
  if (longestRun === 5 || totalMatchedTiles === 5) return 3;
  if (longestRun === 4 || totalMatchedTiles === 4) return 2;
  return 1;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildQuestionContent(
  vocabId: number,
  choiceCount: number,
  isJackpot: boolean
): {
  format: QuestionFormat;
  kicker: string;
  headline: string;
  subclue: string;
  choices: QuizChoice[];
} {
  const vocab = VOCAB_ITEMS[vocabId];
  const formats: QuestionFormat[] = [
    "DEFINITION",
    "EXAMPLE_TO_TERM",
    "SCENARIO_TO_TERM",
    "TRAP_CHECK",
  ];
  const format = formats[Math.floor(Math.random() * formats.length)];

  if (isJackpot) {
    return {
      format: "DEFINITION",
      kicker: "Rare 1-in-20,000 Golden DNA Roll",
      headline: "Exact Right Answer Unlocked — 10× Bonus Multiplier!",
      subclue: "Claim your jackpot points and lock this definition into memory:",
      choices: [
        {
          vocabId: vocab.id,
          isCorrect: true,
          label: vocab.definition,
        },
      ],
    };
  }

  const others = shuffleArray(VOCAB_ITEMS.filter((v) => v.id !== vocab.id));
  const distractors = others.slice(0, choiceCount - 1);

  if (format === "DEFINITION") {
    const pool = shuffleArray([vocab, ...distractors]);
    return {
      format,
      kicker: "Definition Check",
      headline: "Which scientific definition matches this term?",
      subclue: "",
      choices: pool.map((item) => ({
        vocabId: item.id,
        isCorrect: item.id === vocab.id,
        label: item.definition,
      })),
    };
  }

  if (format === "EXAMPLE_TO_TERM") {
    const pool = shuffleArray([vocab, ...distractors]);
    return {
      format,
      kicker: "Real-World Example Check",
      headline: "Which real-world example demonstrates this term?",
      subclue: "",
      choices: pool.map((item) => ({
        vocabId: item.id,
        isCorrect: item.id === vocab.id,
        label: item.example,
      })),
    };
  }

  if (format === "SCENARIO_TO_TERM") {
    const pool = shuffleArray([vocab, ...distractors]);
    return {
      format,
      kicker: "8th Grade Science Lab Scenario",
      headline: "Which science scenario describes this term in action?",
      subclue: "",
      choices: pool.map((item) => ({
        vocabId: item.id,
        isCorrect: item.id === vocab.id,
        label: item.scenarioQuestion,
      })),
    };
  }

  const wrongStatements: QuizChoice[] = [
    {
      vocabId: -1,
      isCorrect: false,
      label: vocab.nonExample.replace(/\s*\(.*?\)\s*/g, ""),
    },
    ...distractors.slice(0, Math.max(0, choiceCount - 2)).map((d) => ({
      vocabId: d.id,
      isCorrect: false,
      label: d.example,
    })),
  ].slice(0, choiceCount - 1);

  const trapChoices = shuffleArray<QuizChoice>([
    {
      vocabId: vocab.id,
      isCorrect: true,
      label: vocab.example,
    },
    ...wrongStatements,
  ]);

  return {
    format: "TRAP_CHECK",
    kicker: "Mr. Green's Misconception Check",
    headline:
      "Watch out for non-examples! Which statement is TRUE for this term?",
    subclue:
      "Spot the accurate biological example—don't fall for everyday mix-ups.",
    choices: trapChoices,
  };
}

function isDirectPlayRoute(): boolean {
  if (typeof window === "undefined") return false;
  const hash = window.location.hash.toLowerCase();
  if (hash === "#play") return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("play") === "1") return true;
  } catch {
    // Ignore malformed query strings
  }
  return false;
}

export default function App() {
  const initialSaved = loadSavedProgress();
  const directPlayOnLoad = isDirectPlayRoute();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isSubmittingScore, setIsSubmittingScore] = useState<boolean>(false);

  const [showTitleScreen, setShowTitleScreen] = useState<boolean>(false);
  const [starlightOverlayView, setStarlightOverlayView] =
    useState<StarlightOverlayView | null>(() =>
      directPlayOnLoad ? null : "CURTAIN"
    );
  const [hasEnteredGame, setHasEnteredGame] = useState<boolean>(directPlayOnLoad);
  const [activeTab, setActiveTab] = useState<NavTab>("PLAY");
  const [mode, setMode] = useState<GameMode>("LEVEL");
  const [stakesMode, setStakesMode] = useState<StakesMode>("AUTO");
  const [pauseMode, setPauseMode] = useState<StudyPauseMode>("2S");
  const [studyAssist, setStudyAssist] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [readAloud, setReadAloud] = useState<boolean>(() => {
    const initial = loadInitialReadAloud();
    setReadAloudEnabled(initial);
    return initial;
  });

  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [displayScore, setDisplayScore] = useState<number>(0);
  const [scorePopKey, setScorePopKey] = useState<number>(0);
  const [levelStartScore, setLevelStartScore] = useState<number>(0);
  const [levelTarget, setLevelTarget] = useState<number>(2000);
  const [movesLeft, setMovesLeft] = useState<number>(15);
  const [streak, setStreak] = useState<number>(0);
  const [bestSessionMultiplier, setBestSessionMultiplier] = useState<number>(1);
  const [scoreSubmittedForRun, setScoreSubmittedForRun] =
    useState<boolean>(false);

  const [bestScore, setBestScore] = useState<number>(initialSaved.bestScore);
  const [highestLevel, setHighestLevel] = useState<number>(
    initialSaved.highestLevel
  );
  const [termStats, setTermStats] = useState<TermStats[]>(
    initialSaved.termStats
  );
  const [localLeaderboard, setLocalLeaderboard] = useState<LeaderboardEntry[]>(
    () => loadLocalLeaderboard()
  );
  const [cloudLeaderboard, setCloudLeaderboard] = useState<
    LeaderboardEntry[] | null
  >(null);

  const [activeFlourish, setActiveFlourish] = useState<FlourishEvent | null>(
    null
  );
  const [queuedQuizAfterFlourish, setQueuedQuizAfterFlourish] =
    useState<ActiveQuiz | null>(null);
  const [activeEarthquake, setActiveEarthquake] =
    useState<EarthquakeEvent | null>(null);
  const [screenShake, setScreenShake] = useState<boolean>(false);

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [revealState, setRevealState] = useState<RevealState | null>(null);
  const [activeCheer, setActiveCheer] = useState<CheerEvent | null>(null);
  const [auto3DCues, setAuto3DCues] = useState<boolean>(() =>
    loadInitialAuto3D()
  );
  const [cutsceneModalVocabId, setCutsceneModalVocabId] = useState<
    number | null
  >(null);
  const [labInitialVocabId, setLabInitialVocabId] = useState<number>(0);
  const [seededVideoFrame, setSeededVideoFrame] =
    useState<SeededVideoFrame | null>(null);
  const [summaryOpen, setSummaryOpen] = useState<boolean>(false);
  const [fieldClueOpen, setFieldClueOpen] = useState<boolean>(false);
  const [quickInspectId, setQuickInspectId] = useState<number | null>(null);
  const [summaryLetters, setSummaryLetters] = useState<
    [string, string, string]
  >(["E", "V", "O"]);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [runtimeSyncBanner, setRuntimeSyncBanner] = useState<string | null>(
    null
  );

  const boardRef = useRef<MatchBoardHandle | null>(null);
  const forceJackpotRef = useRef<boolean>(false);
  const forceEarthquakeRef = useRef<boolean>(false);
  const flourishCycleRef = useRef<number>(0);
  const pendingAwardPointsRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  // Smooth commercial arcade score count-up animation
  const displayScoreRef = useRef<number>(0);
  useEffect(() => {
    const from = displayScoreRef.current;
    const to = score;
    if (from === to) return;
    if (to > from) {
      setScorePopKey((k) => k + 1);
    }
    if (to < from || Math.abs(to - from) < 4) {
      displayScoreRef.current = to;
      setDisplayScore(to);
      return;
    }
    const start = performance.now();
    const duration = 360;
    let rafId = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const curr = Math.round(from + (to - from) * eased);
      displayScoreRef.current = curr;
      setDisplayScore(curr);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  // 1. Firebase Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 1b. Zero-friction #play / ?play=1 hashchange listener
  useEffect(() => {
    const onHashChange = () => {
      if (isDirectPlayRoute()) {
        setStarlightOverlayView(null);
        setShowTitleScreen(false);
        setHasEnteredGame(true);
        setActiveTab("PLAY");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const enterPlayFromQuest = useCallback(() => {
    setStarlightOverlayView(null);
    setShowTitleScreen(false);
    setHasEnteredGame(true);
    setActiveTab("PLAY");
    try {
      if (window.location.hash !== "#play") {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}#play`
        );
      }
    } catch {
      // Ignore history API restrictions in sandboxed iframes
    }
  }, []);

  // 2. Real-Time Top 50 Leaderboard Listener (Only when auth is ready & user is verified)
  useEffect(() => {
    if (!isAuthReady || !currentUser || !currentUser.emailVerified) {
      setCloudLeaderboard(null);
      return;
    }

    const boardPath = "leaderboards/top50";
    const boardRef = doc(db, "leaderboards", "top50");

    const unsub = onSnapshot(
      boardRef,
      (snap) => {
        setRuntimeSyncBanner(null);
        if (!snap.exists()) {
          setCloudLeaderboard([]);
          return;
        }
        const data = snap.data();
        const rawEntries = Array.isArray(data.entries)
          ? data.entries.map(sanitizeLeaderboardEntry)
          : [];
        setCloudLeaderboard(
          rawEntries.sort((a, b) => b.score - a.score).slice(0, 50)
        );
      },
      (error) => {
        if (error.message?.includes("Quota exceeded")) {
          setRuntimeSyncBanner(
            "Daily Firebase free-tier read quota reached; showing saved device leaderboard until tomorrow."
          );
          return;
        }
        handleFirestoreError(error, OperationType.GET, boardPath);
      }
    );

    return () => unsub();
  }, [isAuthReady, currentUser]);

  // 3. Sync personal progress to private /studentProgress/{uid} when signed in
  const masteredCount = termStats.filter((s) => s.mastered).length;
  useEffect(() => {
    if (!isAuthReady || !currentUser || !currentUser.emailVerified) return;
    if (bestScore === 0 && masteredCount === 0) return;

    const timer = window.setTimeout(() => {
      void syncStudentCloudProgress(
        currentUser.uid,
        bestScore,
        highestLevel,
        masteredCount
      ).catch((err) => {
        if (err instanceof Error && err.message.includes("Quota exceeded")) {
          setRuntimeSyncBanner(
            "Daily Firebase quota reached; progress remains saved locally."
          );
        }
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [isAuthReady, currentUser, bestScore, highestLevel, masteredCount]);

  // Persist student mastery & best score locally
  useEffect(() => {
    try {
      localStorage.setItem(
        SAVE_STORAGE_KEY,
        JSON.stringify({
          bestScore,
          highestLevel,
          termStats,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [bestScore, highestLevel, termStats]);

  // Persist local fallback Top 50 Leaderboard
  useEffect(() => {
    try {
      localStorage.setItem(
        LEADERBOARD_STORAGE_KEY,
        JSON.stringify(localLeaderboard.slice(0, 50))
      );
    } catch {
      // Ignore storage write errors
    }
  }, [localLeaderboard]);

  // Teacher preview keyboard shortcuts:
  // Shift + J -> 1-in-20,000 10x Exact Answer Jackpot
  // Shift + E -> 1-in-10,000 Earthquake Shake-Up + 5s Rolling Flashcard Reveal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        (document.activeElement.tagName === "INPUT" ||
          document.activeElement.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (e.shiftKey && (e.key === "J" || e.key === "j")) {
        forceJackpotRef.current = !forceJackpotRef.current;
        showToast(
          forceJackpotRef.current
            ? "Teacher Preview Armed: Next match triggers 1-in-20,000 10× Jackpot!"
            : "10× Jackpot preview disarmed."
        );
      } else if (e.shiftKey && (e.key === "E" || e.key === "e")) {
        forceEarthquakeRef.current = !forceEarthquakeRef.current;
        showToast(
          forceEarthquakeRef.current
            ? "Teacher Preview Armed: Next match triggers 1-in-10,000 Earthquake Shake-Up!"
            : "Earthquake preview disarmed."
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showToast]);

  const handleSignInGoogle = useCallback(async () => {
    try {
      const user = await signInWithGooglePopup();
      showToast(`Signed in as ${user.displayName || user.email}!`);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message.includes("auth/popup-closed-by-user")
      ) {
        return;
      }
      showToast("Google sign-in could not complete. Try again.");
    }
  }, [showToast]);

  const handleSignOutGoogle = useCallback(async () => {
    await signOutUser();
    showToast("Signed out of Cloud Leaderboard.");
  }, [showToast]);

  const playFlourishSound = useCallback((type: FlourishType) => {
    if (type === "POLICE_FLASH") sfxPoliceSiren();
    else if (type === "FIREWORKS") sfxFireworks();
    else if (type === "SHRINK_EXPAND") sfxShrinkExpand();
    else sfxGlassShatter();
  }, []);

  const handleSubmitLeaderboardScore = useCallback(
    async (rawInitials: string) => {
      const cleaned = rawInitials
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .padEnd(3, "A")
        .slice(0, 3);
      if (!INITIALS_PATTERN.test(cleaned) || score <= 0 || isSubmittingScore) {
        return;
      }

      const newEntry: LeaderboardEntry = sanitizeLeaderboardEntry({
        id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        initials: cleaned,
        score,
        level,
        masteredCount,
        bestMultiplier: bestSessionMultiplier,
        mode,
        createdAt: Date.now(),
      });

      // Always save locally immediately
      setLocalLeaderboard((prev) =>
        [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 50)
      );

      // If signed in (or prompt Google Sign-In if on cloud board), write to Firestore
      if (currentUser && currentUser.emailVerified) {
        setIsSubmittingScore(true);
        try {
          await submitEntryToCloudTop50(newEntry, currentUser.uid);
          setScoreSubmittedForRun(true);
          sfxCorrect();
          showToast(
            `${cleaned} posted ${score.toLocaleString()} pts to the Live Classroom Top 50!`
          );
        } catch (err) {
          if (err instanceof Error && err.message.includes("Quota exceeded")) {
            setRuntimeSyncBanner(
              "Daily Firebase write quota reached; score saved locally on this device."
            );
          } else {
            showToast("Saved locally! Sign in to sync to Classroom Top 50.");
          }
          setScoreSubmittedForRun(true);
        } finally {
          setIsSubmittingScore(false);
        }
      } else {
        setScoreSubmittedForRun(true);
        sfxCorrect();
        showToast(
          `${cleaned} saved to device Top 50! Sign in with Google on Top 50 tab to share with class.`
        );
      }
    },
    [
      bestSessionMultiplier,
      currentUser,
      isSubmittingScore,
      level,
      masteredCount,
      mode,
      score,
      showToast,
    ]
  );

  const isTeacherAdmin = Boolean(
    currentUser?.emailVerified && currentUser?.email === "mrcam32az@gmail.com"
  );

  const handleClearCloudBoard = useCallback(async () => {
    if (!isTeacherAdmin) return;
    const path = "leaderboards/top50";
    try {
      await deleteDoc(doc(db, "leaderboards", "top50"));
      setLocalLeaderboard([]);
      showToast("Classroom Top 50 Leaderboard cleared.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [isTeacherAdmin, showToast]);

  const startNewGame = useCallback(
    (nextMode?: GameMode) => {
      stopSpeech();
      const targetMode = nextMode || mode;
      setMode(targetMode);
      setShowTitleScreen(false);
      setActiveTab("PLAY");
      setActiveFlourish(null);
      setQueuedQuizAfterFlourish(null);
      setActiveEarthquake(null);
      setActiveQuiz(null);
      setRevealState(null);
      setActiveCheer(null);
      setCutsceneModalVocabId(null);
      setSummaryOpen(false);
      setQuickInspectId(null);

      setLevel(1);
      setScore(0);
      setLevelStartScore(0);
      setLevelTarget(2000);
      setMovesLeft(15);
      setStreak(0);
      setBestSessionMultiplier(1);
      setScoreSubmittedForRun(false);

      boardRef.current?.resetBoard();
    },
    [mode]
  );

  const handleConsumeMove = useCallback(() => {
    if (mode === "LEVEL") {
      setMovesLeft((prev) => Math.max(0, prev - 1));
    }
  }, [mode]);

  const handleMatchTriggered = useCallback(
    ({
      vocabId,
      totalMatchedTiles,
      longestRun,
      specialTriggered,
    }: MatchTriggerPayload) => {
      // 1. Check 1-in-10,000 Earthquake Shake-Up FIRST!
      const isEqPreview = forceEarthquakeRef.current;
      forceEarthquakeRef.current = false;
      const isEarthquake =
        isEqPreview || Math.floor(Math.random() * 10000) === 0;

      if (isEarthquake) {
        const bonusPoints = 5000;
        const sampleIds = boardRef.current?.getSampleBoardVocabIds(5) || [
          0, 2, 4, 6, 9,
        ];
        const cards = sampleIds.map((id) => VOCAB_ITEMS[id] || VOCAB_ITEMS[0]);

        sfxEarthquake();
        setScreenShake(true);
        window.setTimeout(() => setScreenShake(false), 1200);

        setScore((prev) => {
          const updated = prev + bonusPoints;
          if (updated > bestScore) setBestScore(updated);
          return updated;
        });
        setScoreSubmittedForRun(false);
        setStreak((s) => s + 1);

        setActiveEarthquake({
          id: Date.now(),
          bonusPoints,
          cards,
          isTeacherPreview: isEqPreview,
        });
        return;
      }

      // 2. Compute Match Length Multiplier (3 -> 1x, 4 -> 2x, 5 -> 3x, 6+ -> 4x)
      const vocab = VOCAB_ITEMS[vocabId] || VOCAB_ITEMS[0];
      const matchLengthMult = getMatchMultiplier(longestRun, totalMatchedTiles);
      if (matchLengthMult > bestSessionMultiplier) {
        setBestSessionMultiplier(matchLengthMult);
      }

      // 3. Check 1-in-20,000 Exact Answer 10x Jackpot
      const isTeacherPreview = forceJackpotRef.current;
      forceJackpotRef.current = false;
      const isJackpot =
        isTeacherPreview || Math.floor(Math.random() * 20000) === 0;

      const autoChoiceCount = 2 + Math.floor(Math.random() * 4);
      const basePts = CHOICE_BASE_POINTS[autoChoiceCount];
      const normalPoints = Math.round(basePts * matchLengthMult);
      const finalPointsIfCorrect = isJackpot ? normalPoints * 10 : normalPoints;

      let builtQuiz: ActiveQuiz;
      if (stakesMode === "STUDENT_PICK" && !isJackpot) {
        builtQuiz = {
          vocab,
          totalMatchedTiles,
          longestRun,
          matchLengthMult,
          specialTriggered,
          awaitingRiskChoice: true,
          choiceCount: 4,
          normalPoints: Math.round(CHOICE_BASE_POINTS[4] * matchLengthMult),
          finalPointsIfCorrect: Math.round(
            CHOICE_BASE_POINTS[4] * matchLengthMult
          ),
          isJackpot: false,
          isTeacherPreview: false,
          format: "DEFINITION",
          kicker: "",
          headline: "",
          subclue: "",
          choices: [],
        };
      } else {
        const qContent = buildQuestionContent(
          vocab.id,
          autoChoiceCount,
          isJackpot
        );
        builtQuiz = {
          vocab,
          totalMatchedTiles,
          longestRun,
          matchLengthMult,
          specialTriggered,
          awaitingRiskChoice: false,
          choiceCount: autoChoiceCount,
          normalPoints,
          finalPointsIfCorrect,
          isJackpot,
          isTeacherPreview,
          ...qContent,
        };
      }

      // 4. If 4 or more in a row (or 4+ total matched tiles), fire a 2-second Graphic Flourish reward!
      if (longestRun >= 4 || totalMatchedTiles >= 4) {
        const flourishOrder: FlourishType[] = [
          "BROKEN_GLASS",
          "POLICE_FLASH",
          "FIREWORKS",
          "SHRINK_EXPAND",
        ];
        const chosenType =
          flourishOrder[flourishCycleRef.current % flourishOrder.length];
        flourishCycleRef.current += 1;

        playFlourishSound(chosenType);
        setQueuedQuizAfterFlourish(builtQuiz);
        setActiveFlourish({
          id: Date.now(),
          type: chosenType,
          matchSize: Math.max(longestRun, totalMatchedTiles),
          multiplier: matchLengthMult,
          vocabWord: vocab.word,
        });
      } else {
        if (isJackpot) sfxJackpot();
        setActiveQuiz(builtQuiz);
      }
    },
    [bestScore, bestSessionMultiplier, playFlourishSound, stakesMode]
  );

  const handleFlourishComplete = useCallback(() => {
    setActiveFlourish(null);
    if (queuedQuizAfterFlourish) {
      if (queuedQuizAfterFlourish.isJackpot) sfxJackpot();
      setActiveQuiz(queuedQuizAfterFlourish);
      setQueuedQuizAfterFlourish(null);
    }
  }, [queuedQuizAfterFlourish]);

  const handleEarthquakeComplete = useCallback(() => {
    if (!activeEarthquake) return;
    const pts = activeEarthquake.bonusPoints;
    setActiveEarthquake(null);
    boardRef.current?.triggerEarthquakeClear(pts);
  }, [activeEarthquake]);

  const handleSelectRiskCount = useCallback((chosenCount: number) => {
    setActiveQuiz((prev) => {
      if (!prev) return null;
      const basePts = CHOICE_BASE_POINTS[chosenCount] || 400;
      const normalPoints = Math.round(basePts * prev.matchLengthMult);
      const qContent = buildQuestionContent(prev.vocab.id, chosenCount, false);
      return {
        ...prev,
        awaitingRiskChoice: false,
        choiceCount: chosenCount,
        normalPoints,
        finalPointsIfCorrect: normalPoints,
        ...qContent,
      };
    });
  }, []);

  const handleSelectQuizAnswer = useCallback(
    (choiceIndex: number) => {
      if (!activeQuiz) return;
      stopSpeech();
      const picked = activeQuiz.choices[choiceIndex];
      if (!picked) return;

      const isRight = activeQuiz.isJackpot || picked.isCorrect;
      const awarded = isRight ? activeQuiz.finalPointsIfCorrect : 0;
      const outcome: "correct" | "wrong" | "jackpot" = activeQuiz.isJackpot
        ? "jackpot"
        : isRight
        ? "correct"
        : "wrong";

      const nextStreak = isRight ? streak + 1 : 0;

      if (outcome === "jackpot") {
        sfxJackpot();
        sfxCheer(Math.max(4, nextStreak));
        setActiveCheer({
          id: Date.now(),
          phrase: "10× GOLDEN DNA JACKPOT!",
          subtext: `${activeQuiz.vocab.word} · ${nextStreak} Streak`,
          streak: nextStreak,
          points: awarded,
        });
      } else if (outcome === "correct") {
        sfxCorrect();
        sfxCheer(nextStreak);
        const cheerPhrase =
          nextStreak >= 5
            ? "UNSTOPPABLE SCIENCE STREAK!"
            : nextStreak >= 3
            ? "GENETICS PRO ON FIRE!"
            : CLASSROOM_CHEERS[
                Math.floor(Math.random() * CLASSROOM_CHEERS.length)
              ];
        setActiveCheer({
          id: Date.now(),
          phrase: cheerPhrase,
          subtext: `${activeQuiz.vocab.word} · ${nextStreak} Streak`,
          streak: nextStreak,
          points: awarded,
        });
      } else {
        sfxWrong();
      }

      if (awarded > 0) {
        setScoreSubmittedForRun(false);
      }

      setScore((prev) => {
        const next = prev + awarded;
        if (next > bestScore) setBestScore(next);
        return next;
      });

      setStreak(nextStreak);

      setTermStats((prev) =>
        prev.map((st) => {
          if (st.vocabId !== activeQuiz.vocab.id) return st;
          const nextAttempts = st.attempts + 1;
          const nextCorrect = st.correct + (isRight ? 1 : 0);
          const nextTermStreak = isRight
            ? st.streak + 1
            : Math.max(0, st.streak - 1);
          const nextMastered = st.mastered || nextTermStreak >= 3;
          return {
            ...st,
            attempts: nextAttempts,
            correct: nextCorrect,
            streak: nextTermStreak,
            mastered: nextMastered,
          };
        })
      );

      pendingAwardPointsRef.current = awarded;
      setActiveQuiz(null);

      const durationMs =
        pauseMode === "4S" ? 4000 : pauseMode === "2S" ? 2000 : 2000;
      setRevealState({
        vocab: activeQuiz.vocab,
        awardedPoints: awarded,
        outcome,
        choiceCount: activeQuiz.choiceCount,
        durationMs,
        isManual: pauseMode === "MANUAL",
      });
    },
    [activeQuiz, bestScore, pauseMode, streak]
  );

  const handleRevealComplete = useCallback(() => {
    const finishedVocabId = revealState?.vocab.id ?? null;
    setRevealState(null);
    const pts = pendingAwardPointsRef.current;
    pendingAwardPointsRef.current = 0;
    boardRef.current?.resolveQuizAndShatter(pts);
    if (auto3DCues && finishedVocabId !== null) {
      setCutsceneModalVocabId(finishedVocabId);
    }
  }, [auto3DCues, revealState]);

  const handleWatch3DFromReveal = useCallback((vocabId: number) => {
    setRevealState(null);
    const pts = pendingAwardPointsRef.current;
    pendingAwardPointsRef.current = 0;
    boardRef.current?.resolveQuizAndShatter(pts);
    setCutsceneModalVocabId(vocabId);
  }, []);

  const handleSendFrameToVideoLab = useCallback(
    (dataUrl: string, vocabId: number) => {
      setCutsceneModalVocabId(null);
      setQuickInspectId(null);
      setLabInitialVocabId(vocabId);
      setSeededVideoFrame({ dataUrl, vocabId, timestamp: Date.now() });
      setActiveTab("LAB");
      const term = VOCAB_ITEMS[vocabId]?.word || "Evolution";
      showToast(`3D frame for ${term} loaded into the Science Video Studio!`);
    },
    [showToast]
  );

  const handleCascadeScore = useCallback(
    (bonusPts: number) => {
      setScore((prev) => {
        const next = prev + bonusPts;
        if (next > bestScore) setBestScore(next);
        return next;
      });
      setScoreSubmittedForRun(false);
    },
    [bestScore]
  );

  const handleBoardSettled = useCallback(() => {
    if (
      mode === "LEVEL" &&
      movesLeft <= 0 &&
      !activeQuiz &&
      !revealState &&
      !activeFlourish &&
      !activeEarthquake &&
      cutsceneModalVocabId === null
    ) {
      setSummaryOpen(true);
    }
  }, [
    activeEarthquake,
    activeFlourish,
    activeQuiz,
    cutsceneModalVocabId,
    mode,
    movesLeft,
    revealState,
  ]);

  const advanceToNextLevel = () => {
    setSummaryOpen(false);
    const nextLvl = level + 1;
    setLevel(nextLvl);
    if (nextLvl > highestLevel) setHighestLevel(nextLvl);
    setLevelStartScore(score);
    setLevelTarget(2000 + (nextLvl - 1) * 750);
    setMovesLeft(15);
    boardRef.current?.resetBoard();
    showToast(
      `Level ${nextLvl} started! Goal: +${(
        2000 +
        (nextLvl - 1) * 750
      ).toLocaleString()} pts`
    );
  };

  const retryCurrentLevel = () => {
    setSummaryOpen(false);
    setScore(levelStartScore);
    setMovesLeft(15);
    setStreak(0);
    boardRef.current?.resetBoard();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const toggleReadAloud = useCallback(() => {
    setReadAloud((prev) => {
      const next = !prev;
      setReadAloudEnabled(next);
      try {
        localStorage.setItem(READ_ALOUD_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      if (next && muted) {
        setMuted(false);
        setSoundMuted(false);
      }
      return next;
    });
  }, [muted]);

  const toggleAuto3DCues = useCallback(() => {
    setAuto3DCues((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(AUTO_3D_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const handleResetSavedMastery = () => {
    const fresh = createDefaultStats();
    setTermStats(fresh);
    setBestScore(0);
    setHighestLevel(1);
    showToast("Saved mastery stars cleared.");
  };

  const cycleSummaryLetter = (idx: 0 | 1 | 2, delta: 1 | -1) => {
    setSummaryLetters((prev) => {
      const next: [string, string, string] = [...prev] as [
        string,
        string,
        string,
      ];
      const pos = ALPHABET.indexOf(next[idx]);
      next[idx] = ALPHABET[(pos + delta + ALPHABET.length) % ALPHABET.length];
      return next;
    });
  };

  const displayedLeaderboard =
    cloudLeaderboard !== null ? cloudLeaderboard : localLeaderboard;

  const levelEarned = Math.max(0, score - levelStartScore);
  const levelProgressPct = Math.min(
    100,
    Math.round((levelEarned / levelTarget) * 100)
  );
  const levelPassed = levelEarned >= levelTarget;

  const isBoardBlocked =
    Boolean(starlightOverlayView) ||
    Boolean(activeFlourish) ||
    Boolean(activeEarthquake) ||
    Boolean(activeQuiz) ||
    Boolean(revealState) ||
    cutsceneModalVocabId !== null ||
    summaryOpen ||
    quickInspectId !== null;

  const inspectedSidebarTerm =
    quickInspectId !== null ? VOCAB_ITEMS[quickInspectId] : null;

  const isShrinkExpandActive = activeFlourish?.type === "SHRINK_EXPAND";

  return (
    <div
      className="min-h-screen flex flex-col evo-lab-atmosphere text-slate-100 relative"
      style={
        isShrinkExpandActive
          ? {
              animation:
                "app-shrink-expand 2000ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
            }
          : screenShake
          ? {
              animation: "seismic-shake 120ms linear infinite",
            }
          : undefined
      }
    >
      <AmbientLabBackdrop />

      <style>{`
        @keyframes app-shrink-expand {
          0% { transform: scale(1) rotate(0deg); }
          26% { transform: scale(0.68) rotate(-2deg); }
          62% { transform: scale(1.06) rotate(1.2deg); }
          84% { transform: scale(0.98) rotate(-0.4deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes seismic-shake {
          0% { transform: translate(0px, 0px) rotate(0deg); }
          25% { transform: translate(-8px, 6px) rotate(-0.8deg); }
          50% { transform: translate(8px, -5px) rotate(0.8deg); }
          75% { transform: translate(-6px, -6px) rotate(-0.5deg); }
          100% { transform: translate(6px, 5px) rotate(0.5deg); }
        }
      `}</style>

      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="w-full border-b border-cyan-500/20 bg-[#0A1124]/88 backdrop-blur-lg sticky top-0 z-30 shadow-[0_6px_28px_rgba(0,0,0,0.4)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setShowTitleScreen(true);
            }}
            className="font-display text-lg sm:text-xl font-black tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Mr. Green&apos;s Evo Crush
          </a>

          <nav
            className="hidden md:flex items-center gap-1.5 evo-nav-dock"
            aria-label="Primary Navigation"
          >
            {(
              [
                { id: "PLAY", label: "Play Game" },
                { id: "LAB", label: "3D & Video" },
                { id: "LEADERBOARD", label: "Top 50" },
                { id: "GUIDE", label: "Field Guide" },
                { id: "TICKET", label: "Exit Ticket" },
              ] as const
            ).map((tab) => {
              const isActive = !showTitleScreen && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setShowTitleScreen(false);
                    setActiveTab(tab.id);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`evo-nav-tab px-3.5 py-2 text-xs lg:text-sm whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "evo-nav-tab-active"
                      : "text-slate-200 hover:text-white hover:bg-slate-800/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                startNewGame(mode);
                showToast("Started a fresh game!");
              }}
              className="evo-game-btn evo-game-btn-amber min-h-[40px] px-4 py-2 rounded-xl text-slate-950 text-xs sm:text-sm font-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Game
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-b border-slate-800/90 bg-[#0B1124]/95 px-2.5 py-2 flex items-center justify-around gap-1.5 overflow-x-auto">
        {(
          [
            { id: "PLAY", label: "Play" },
            { id: "LAB", label: "3D Lab" },
            { id: "LEADERBOARD", label: "Top 50" },
            { id: "GUIDE", label: "Guide" },
            { id: "TICKET", label: "Ticket" },
          ] as const
        ).map((tab) => {
          const isActive = !showTitleScreen && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setShowTitleScreen(false);
                setActiveTab(tab.id);
              }}
              aria-current={isActive ? "page" : undefined}
              className={`evo-nav-tab px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "evo-nav-tab-active"
                  : "text-slate-300 bg-slate-900/70 border border-slate-700/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Optional Quota Notice */}
      {runtimeSyncBanner && (
        <div className="w-full bg-amber-950/60 border-b border-amber-800/60 px-4 py-2 text-center text-xs text-amber-200">
          {runtimeSyncBanner}
        </div>
      )}

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
        {showTitleScreen ? (
          <TitleLaunchScreen
            bestScore={bestScore}
            masteredCount={masteredCount}
            onPlayNow={() => {
              setShowTitleScreen(false);
              setActiveTab("PLAY");
            }}
            onNavigateTab={(tab) => {
              setShowTitleScreen(false);
              setActiveTab(tab);
            }}
          />
        ) : (
          <>
        {activeTab === "PLAY" && (
          <div className="flex flex-col gap-5">
            {/* Workspace Control Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className="inline-flex items-center p-1 rounded-lg bg-[#131B33] border border-slate-700/80"
                  role="group"
                  aria-label="Game Mode"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (mode !== "LEVEL") startNewGame("LEVEL");
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === "LEVEL"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Level Rush
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (mode !== "FREE") startNewGame("FREE");
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === "FREE"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Free Play
                  </button>
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-lg bg-[#131B33] border border-slate-700/80"
                  role="group"
                  aria-label="Quiz Stakes Mode"
                >
                  <button
                    type="button"
                    onClick={() => setStakesMode("AUTO")}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      stakesMode === "AUTO"
                        ? "bg-slate-700 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Auto Stakes
                  </button>
                  <button
                    type="button"
                    onClick={() => setStakesMode("STUDENT_PICK")}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      stakesMode === "STUDENT_PICK"
                        ? "bg-slate-700 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Pick Your Risk
                  </button>
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-lg bg-[#131B33] border border-slate-700/80"
                  role="group"
                  aria-label="Definition Review Timer"
                >
                  {(
                    [
                      { id: "2S", label: "2s Review" },
                      { id: "4S", label: "4s Review" },
                      { id: "MANUAL", label: "Self-Paced" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPauseMode(opt.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        pauseMode === opt.id
                          ? "bg-slate-700 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {score > 0 && !scoreSubmittedForRun && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("LEADERBOARD")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-amber-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-300" />
                    Post to Top 50
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleAuto3DCues}
                  aria-pressed={auto3DCues}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    auto3DCues
                      ? "bg-cyan-400 hover:bg-cyan-300 text-slate-950 border border-cyan-200 font-bold shadow-[0_0_16px_rgba(34,211,238,0.4)]"
                      : "bg-slate-900/80 hover:bg-slate-800/85 text-slate-400 hover:text-slate-200 border border-slate-700/60 font-medium opacity-60 hover:opacity-90"
                  }`}
                >
                  <Box
                    className={`w-3.5 h-3.5 ${
                      auto3DCues ? "text-slate-950" : "text-slate-500"
                    }`}
                  />
                  {auto3DCues ? "3D Cues: On" : "3D Cues: Off"}
                </button>

                <button
                  type="button"
                  onClick={toggleReadAloud}
                  aria-pressed={readAloud && !muted}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    readAloud && !muted
                      ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 font-bold shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                      : "bg-slate-900/80 hover:bg-slate-800/85 text-slate-400 hover:text-slate-200 border border-slate-700/60 font-medium opacity-60 hover:opacity-90"
                  }`}
                >
                  {readAloud && !muted ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                      Read Aloud: On
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                      Read Aloud: Off
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131B33] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {muted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                      Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      Sound On
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setFieldClueOpen((prev) => !prev)}
                  aria-expanded={fieldClueOpen}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fieldClueOpen
                      ? "bg-amber-500/20 border border-amber-400/75 text-amber-200"
                      : "bg-[#131B33] hover:bg-slate-800 border border-[#c89b3c]/50 text-amber-200/90 hover:text-amber-100"
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                  Field Clue
                </button>

                <button
                  type="button"
                  onClick={() => setStarlightOverlayView("DRIVE_IN")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0D13] hover:bg-[#161925] border border-[#2A3042] hover:border-amber-400/70 text-slate-100 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                    <SanctumEngineIcon id="heart" size={14} lit={true} />
                    <SanctumEngineIcon id="hand" size={14} lit={true} />
                    <SanctumEngineIcon id="brain" size={14} lit={true} />
                  </span>
                  Starlight Drive-In / Doors
                </button>
              </div>
            </div>

            {fieldClueOpen && (
              <div
                className="rounded-xl bg-[#131B33] border border-[#c89b3c]/55 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                role="region"
                aria-label="Evo Crush Field Clue"
              >
                <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <span className="font-bold text-amber-300">
                    {EVO_CRUSH_FIELD_CLUE.title} ({EVO_CRUSH_FIELD_CLUE.engineLabel}):{" "}
                  </span>
                  <span>{EVO_CRUSH_FIELD_CLUE.clue}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setFieldClueOpen(false);
                      setShowTitleScreen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Open Three Doors
                  </button>
                  <button
                    type="button"
                    onClick={() => setFieldClueOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    aria-label="Dismiss Field Clue"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Two-Column Sandbox Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: HUD + Progress + Match-3 Board */}
              <section
                className="lg:col-span-7 flex flex-col items-center gap-3.5"
                aria-label="Match-3 Arena"
              >
                <div className="w-full max-w-[540px] grid grid-cols-4 gap-2.5">
                  <div className="evo-hud-cell rounded-2xl px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Score
                    </p>
                    <p
                      key={scorePopKey}
                      className={`text-lg sm:text-xl font-extrabold font-mono tabular-nums text-amber-300 mt-0.5 ${
                        scorePopKey > 0 ? "animate-score-pop" : ""
                      }`}
                    >
                      {displayScore.toLocaleString()}
                    </p>
                  </div>

                  <div className="evo-hud-cell rounded-2xl px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {mode === "LEVEL" ? `Lvl ${level} Moves` : "Free Play"}
                    </p>
                    <p
                      className={`text-lg sm:text-xl font-extrabold font-mono tabular-nums mt-0.5 ${
                        mode === "LEVEL" && movesLeft <= 3
                          ? "text-rose-300"
                          : "text-cyan-300"
                      }`}
                    >
                      {mode === "LEVEL" ? movesLeft : "∞"}
                    </p>
                  </div>

                  <div
                    className={`evo-hud-cell rounded-2xl px-3 py-2.5 text-center ${
                      streak >= 2 ? "evo-streak-hot" : ""
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Streak
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-emerald-300 mt-0.5 inline-flex items-center justify-center gap-1">
                      {streak >= 2 && (
                        <Flame
                          className="w-4 h-4 text-amber-400 fill-amber-400/30 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {streak}
                    </p>
                  </div>

                  <div className="evo-hud-cell rounded-2xl px-3 py-2.5 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Best
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-white mt-0.5">
                      {bestScore.toLocaleString()}
                    </p>
                  </div>
                </div>

                {mode === "LEVEL" && (
                  <div className="w-full max-w-[540px] evo-hud-cell rounded-2xl px-3.5 py-2.5 flex items-center gap-3">
                    <span className="text-xs font-bold font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      Lvl {level}: {levelEarned.toLocaleString()} /{" "}
                      {levelTarget.toLocaleString()}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-slate-900/90 border border-slate-700/80 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 transition-all duration-300 shadow-[0_0_12px_rgba(52,211,153,0.55)]"
                        style={{ width: `${levelProgressPct}%` }}
                      />
                    </div>
                    {levelPassed && (
                      <button
                        type="button"
                        onClick={advanceToNextLevel}
                        className="evo-btn-tactile px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_16px_rgba(52,211,153,0.45)]"
                      >
                        Next Level →
                      </button>
                    )}
                  </div>
                )}

                <MatchBoard
                  boardRef={boardRef}
                  isBlocked={isBoardBlocked}
                  termStats={termStats}
                  studyAssist={studyAssist}
                  onToggleStudyAssist={() => setStudyAssist((prev) => !prev)}
                  onConsumeMove={handleConsumeMove}
                  onMatchTriggered={handleMatchTriggered}
                  onCascadeScore={handleCascadeScore}
                  onBoardSettled={handleBoardSettled}
                  onShowToast={showToast}
                />
              </section>

              {/* Right Column: Interactive Vocab Mastery + Multipliers & Rare Events */}
              <aside className="lg:col-span-5 flex flex-col gap-4">
                <div className="evo-panel rounded-3xl p-5">
                  <div className="flex items-baseline justify-between gap-2 mb-3.5">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                        8th Grade Evolution Vocabulary
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5 inline-flex items-center gap-1 flex-wrap">
                        <span>Click any icon for a quick study card · 3</span>
                        <LabCrystalStar filled={true} mastered={true} size={13} />
                        <span>= Mastered</span>
                      </p>
                    </div>
                    <span className="text-xs font-extrabold font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                      {masteredCount} / 10 Mastered
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {VOCAB_ITEMS.map((item) => {
                      const st = termStats[item.id];
                      const stars = Math.min(3, st?.streak || 0);
                      const isMastered = Boolean(st?.mastered);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setQuickInspectId(item.id)}
                          className={`evo-game-btn flex items-center gap-2.5 min-h-[54px] p-2.5 rounded-2xl border text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                            isMastered
                              ? "bg-gradient-to-br from-emerald-950/75 via-emerald-900/35 to-[#091822] border-emerald-400/70 hover:border-emerald-300 shadow-[0_6px_18px_rgba(16,185,129,0.22),inset_0_1px_0_rgba(167,243,208,0.25)]"
                              : "bg-gradient-to-b from-[#111C39] to-[#091124] border-slate-700/80 hover:border-cyan-400/65 hover:from-[#152447] shadow-[0_4px_12px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
                          }`}
                        >
                          <CandyIcon vocabId={item.id} size={32} />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold text-white truncate">
                              {item.word}
                            </p>
                            <div className="mt-1">
                              <LabCrystalStars
                                filled={stars}
                                mastered={isMastered}
                                size="sm"
                                showMasteredLabel={true}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="evo-panel rounded-3xl p-5 flex flex-col gap-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                      Multipliers &amp; Combo Rewards
                    </h2>
                    <span className="text-xs text-amber-300 font-mono font-bold tabular-nums">
                      3-in-Row = 1× · 4+ = 2×–4×
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="evo-multiplier-card rounded-2xl border border-slate-600/75 p-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        3 in a Row
                      </p>
                      <p className="text-sm font-black font-mono text-white mt-0.5">
                        1× Base
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Vocab Quiz
                      </p>
                    </div>
                    <div className="evo-multiplier-card rounded-2xl border border-amber-400/70 p-2.5 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                        4 in a Row
                      </p>
                      <p className="text-sm font-black font-mono text-amber-300 mt-0.5">
                        2× + FX!
                      </p>
                      <p className="text-[10px] text-amber-200/80 mt-0.5">
                        Row Blaster
                      </p>
                    </div>
                    <div className="evo-multiplier-card rounded-2xl border border-cyan-400/70 p-2.5 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                        5+ Combo
                      </p>
                      <p className="text-sm font-black font-mono text-cyan-300 mt-0.5">
                        3×–4× + FX!
                      </p>
                      <p className="text-[10px] text-cyan-200/80 mt-0.5">
                        3×3 Lab Bomb
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800/80 text-xs">
                    {[
                      { label: "2 Choices (50/50)", pts: "+200 pts" },
                      { label: "3 Choices", pts: "+400 pts" },
                      { label: "4 Choices", pts: "+700 pts" },
                      { label: "5 Choices (Max Challenge)", pts: "+1,000 pts" },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="py-2 flex items-center justify-between gap-2 text-slate-300"
                      >
                        <span>{row.label}</span>
                        <span className="font-mono tabular-nums font-extrabold text-amber-300 whitespace-nowrap">
                          {row.pts}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="pt-2 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
                    Earn 4+ in a row to unlock Row Blasters, 3×3 Lab Bombs, and
                    2-second celebration flourishes.
                  </p>
                </div>
              </aside>
            </div>

            {/* Prominently Surfaced Three-Engine Sanctum Doorways Showcase */}
            <section
              aria-labelledby="play-sanctum-portals-heading"
              className="rounded-3xl bg-[#0B0D13]/95 border border-[#2A3042] p-5 sm:p-6 shadow-[0_20px_48px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-5">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
                    Unbroken Press 4-Site Puzzle Network
                  </p>
                  <h2
                    id="play-sanctum-portals-heading"
                    className="font-display text-lg sm:text-xl font-black text-white mt-0.5"
                  >
                    The Three-Engine Sanctum Doorways
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStarlightOverlayView("DRIVE_IN")}
                  className="evo-game-btn evo-game-btn-amber self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-black text-slate-950 whitespace-nowrap cursor-pointer"
                >
                  Open Starlight Drive-In →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {DOOR_ENGINES.map((door) => {
                  const palette = SANCTUM_ENGINE_PALETTE[door.id];
                  return (
                    <button
                      key={door.id}
                      type="button"
                      onClick={() => setStarlightOverlayView("DRIVE_IN")}
                      className={`sanctum-engine-door ${SANCTUM_ENGINE_CLASS[door.id]} group w-full text-center gap-2.5`}
                    >
                      <span
                        className="relative z-10 text-[10px] font-mono font-extrabold uppercase tracking-[0.18em]"
                        style={{ color: palette.glow }}
                      >
                        Engine {door.roman} ·{" "}
                        {door.subLabel.split("•")[1]?.trim() || door.title}
                      </span>

                      <div className="relative z-10 my-1">
                        <SanctumEngineIcon id={door.id} lit={true} />
                      </div>

                      <h3 className="relative z-10 font-display text-base font-black text-white tracking-tight">
                        {door.title}
                      </h3>
                      <p className="relative z-10 text-xs text-slate-300">
                        {door.domain}
                      </p>
                      <span
                        className="relative z-10 mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider"
                        style={{ color: palette.glow }}
                      >
                        Enter Sanctum Portal →
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === "LAB" && (
          <ScienceLabView
            initialVocabId={labInitialVocabId}
            seededFrame={seededVideoFrame}
            onShowToast={showToast}
          />
        )}

        {activeTab === "LEADERBOARD" && (
          <LeaderboardView
            entries={displayedLeaderboard}
            currentUser={currentUser}
            isTeacherAdmin={isTeacherAdmin}
            isSubmitting={isSubmittingScore}
            currentScore={score}
            currentLevel={level}
            masteredCount={masteredCount}
            bestMultiplier={bestSessionMultiplier}
            currentMode={mode}
            canSubmitCurrentScore={!scoreSubmittedForRun}
            onSignInGoogle={handleSignInGoogle}
            onSignOutGoogle={handleSignOutGoogle}
            onSubmitScore={handleSubmitLeaderboardScore}
            onClearCloudBoard={handleClearCloudBoard}
          />
        )}

        {activeTab === "GUIDE" && (
          <FieldGuideView
            termStats={termStats}
            readAloudEnabled={readAloud}
            muted={muted}
            onToggleReadAloud={toggleReadAloud}
            onOpen3DCutscene={(id) => setCutsceneModalVocabId(id)}
            onShowToast={showToast}
          />
        )}

        {activeTab === "TICKET" && (
          <ExitTicketView
            bestScore={bestScore}
            currentScore={score}
            highestLevel={highestLevel}
            termStats={termStats}
            onResetProgress={handleResetSavedMastery}
            onShowToast={showToast}
          />
        )}
          </>
        )}
      </main>

      {/* Quiet Footer with Contextual Unbroken Press Book Bridge + Starlight Drive-In Portal */}
      <footer className="w-full border-t border-slate-800/80 pt-5 pb-20 sm:pb-16 px-4 sm:px-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          {/* Below-the-Fold Obsidian & Kintsugi-Gold Book Bridge Showcase */}
          <section
            aria-label="Unbroken Press Book Bridge"
            className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#0B0D13] via-[#131622] to-[#0B0D13] px-5 py-4 text-left shadow-[0_14px_36px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(253,224,71,0.18)]"
          >
            {/* Subtle Kintsugi Gold Seam Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent"
            />
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300/90">
                  Unbroken Press · Classroom &amp; Story Bridge
                </span>
                <p className="font-display text-sm sm:text-base font-extrabold text-amber-50 leading-snug">
                  Unbroken Learning 2-in-1 Arizona Science Flip-Books{" "}
                  <span className="text-amber-400/80">&amp;</span> Hey Clanker?
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Built in Room C105 by{" "}
                  <strong className="text-amber-200 font-semibold">
                    C.J. Green &amp; Sandra Green
                  </strong>{" "}
                  — hands-on classroom science study guides and unforgettable
                  stories forged by Unbroken Press LLC.
                </p>
              </div>
              <a
                href="https://unbrokenpress.com"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-gradient-to-b from-amber-400 to-amber-600 px-4 py-2 text-xs font-extrabold tracking-wide text-slate-950 shadow-[0_4px_16px_rgba(245,158,11,0.35)] transition-transform hover:-translate-y-0.5 hover:brightness-105 whitespace-nowrap"
              >
                Explore Unbroken Press →
              </a>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left">
            <span>
              © 2026 CJ Green and Unbroken Press LLC. All rights reserved.
            </span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span>
                Mr. Green&apos;s Evo Crush · 8th Grade Evolution &amp; Genetics
                Vocabulary Lab
              </span>
              <button
                type="button"
                onClick={() => setStarlightOverlayView("DRIVE_IN")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0D13] hover:bg-[#161925] border border-[#2A3042] hover:border-amber-400/70 text-amber-200 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                  <SanctumEngineIcon id="heart" size={14} lit={true} />
                  <SanctumEngineIcon id="hand" size={14} lit={true} />
                  <SanctumEngineIcon id="brain" size={14} lit={true} />
                </span>
                Starlight Drive-In / Doors
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* 2-Second 4+ Match Graphic Flourish Overlay */}
      <GraphicFlourishOverlay
        flourish={activeFlourish}
        onComplete={handleFlourishComplete}
      />

      {/* 1-in-10,000 Earthquake Shake-Up + 5-Second Rolling Flashcard Display */}
      <EarthquakeOverlay
        earthquake={activeEarthquake}
        onComplete={handleEarthquakeComplete}
      />

      {/* Quiz Challenge Modal */}
      <QuizModal
        quiz={activeQuiz}
        readAloudEnabled={readAloud}
        muted={muted}
        onToggleReadAloud={toggleReadAloud}
        onSelectRiskCount={handleSelectRiskCount}
        onSelectAnswer={handleSelectQuizAnswer}
        onShowToast={showToast}
      />

      {/* Mandatory Full-Screen Right Answer + Definition Study Overlay */}
      <FullscreenReveal
        reveal={revealState}
        readAloudEnabled={readAloud}
        muted={muted}
        onToggleReadAloud={toggleReadAloud}
        onWatch3DCutscene={handleWatch3DFromReveal}
        onComplete={handleRevealComplete}
      />

      {/* Joyful Classroom Cheer & Confetti Banner */}
      <CheerOverlay
        cheer={activeCheer}
        onComplete={() => setActiveCheer(null)}
      />

      {/* Realistic 3D Scientific Transformation Cutscene Modal */}
      <ScienceCutsceneModal
        vocabId={cutsceneModalVocabId}
        onClose={() => {
          setCutsceneModalVocabId(null);
          if (
            mode === "LEVEL" &&
            movesLeft <= 0 &&
            !activeQuiz &&
            !revealState &&
            !activeFlourish &&
            !activeEarthquake
          ) {
            setSummaryOpen(true);
          }
        }}
        onSendFrameToVideoLab={handleSendFrameToVideoLab}
      />

      {/* Quick-Inspect Vocabulary Card Modal */}
      {inspectedSidebarTerm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060916]/80 backdrop-blur-sm p-4"
          onClick={() => {
            stopSpeech();
            setQuickInspectId(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-inspect-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#131B33] border border-slate-700 p-6 shadow-2xl animate-pop-in flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <CandyIcon vocabId={inspectedSidebarTerm.id} size={60} />
                <div>
                  <h3
                    id="quick-inspect-title"
                    className="text-xl font-bold text-white"
                  >
                    {inspectedSidebarTerm.word}
                  </h3>
                  <p className="text-xs text-amber-200/90 mt-0.5">
                    {inspectedSidebarTerm.phonics} ·{" "}
                    {inspectedSidebarTerm.syllables} syllable
                    {inspectedSidebarTerm.syllables === "1" ? "" : "s"} ·{" "}
                    {inspectedSidebarTerm.pos}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setQuickInspectId(null);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                aria-label="Close study card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-base font-medium text-white leading-relaxed">
              {inspectedSidebarTerm.definition}
            </p>

            <div className="rounded-xl bg-[#0B1021]/90 border border-slate-800 p-3.5 flex flex-col gap-2 text-xs leading-relaxed">
              <p className="text-emerald-300">
                <strong className="text-emerald-200">Real Example:</strong>{" "}
                {inspectedSidebarTerm.example}
              </p>
              <p className="text-rose-300">
                <strong className="text-rose-200">Non-Example Trap:</strong>{" "}
                {inspectedSidebarTerm.nonExample}
              </p>
              <p className="text-amber-200/95">
                <strong className="text-amber-300">Memory Hook:</strong>{" "}
                {inspectedSidebarTerm.memoryHook}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleReadAloud}
                  aria-pressed={readAloud && !muted}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap ${
                    readAloud && !muted
                      ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 font-bold shadow-[0_0_16px_rgba(251,191,36,0.45)]"
                      : "bg-slate-900/80 hover:bg-slate-800/85 text-slate-400 hover:text-slate-200 border border-slate-700/60 font-medium opacity-60 hover:opacity-90"
                  }`}
                >
                  {readAloud && !muted ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-slate-950" />
                      Read Aloud: On
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                      Read Aloud: Off
                    </>
                  )}
                </button>

                {readAloud && !muted && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${inspectedSidebarTerm.word}. ${inspectedSidebarTerm.definition} Example: ${inspectedSidebarTerm.example}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Listen Now
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = inspectedSidebarTerm.id;
                    stopSpeech();
                    setQuickInspectId(null);
                    setCutsceneModalVocabId(id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Box className="w-3.5 h-3.5 text-cyan-300" />
                  Watch 3D Cutscene
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setQuickInspectId(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Back to Board
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Level Complete / Out of Moves Modal + 3-Letter Initials Top 50 Entry */}
      {summaryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060916]/85 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-summary-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#131B33] border-2 border-amber-400/60 p-6 text-center shadow-2xl animate-pop-in">
            <p className="text-xs font-bold tracking-wider text-amber-300">
              {levelPassed
                ? `LEVEL ${level} COMPLETE`
                : `LEVEL ${level} — OUT OF MOVES`}
            </p>
            <h2
              id="level-summary-title"
              className="text-2xl font-bold text-white mt-1"
            >
              {levelPassed ? "Evolution Masterwork!" : "So Close! Try Again?"}
            </h2>
            <div className="flex items-center justify-center my-3.5">
              <LabCrystalStars
                filled={
                  levelPassed
                    ? levelEarned / levelTarget >= 2.1
                      ? 3
                      : levelEarned / levelTarget >= 1.45
                      ? 2
                      : 1
                    : 0
                }
                mastered={levelPassed && levelEarned / levelTarget >= 2.1}
                size="lg"
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {levelPassed
                ? `You earned ${levelEarned.toLocaleString()} pts this level (Goal: ${levelTarget.toLocaleString()}) and have mastered ${masteredCount} of 10 Evolution terms.`
                : `You reached ${levelEarned.toLocaleString()} of ${levelTarget.toLocaleString()} pts. Line up 4+ in a row for 2×–4× multipliers!`}
            </p>

            {score > 0 && !scoreSubmittedForRun && (
              <div className="rounded-xl bg-[#0B1021] border border-slate-700 p-3.5 mb-5">
                <p className="text-xs font-bold text-amber-300 mb-2">
                  POST {score.toLocaleString()} PTS TO TOP 50 LEADERBOARD
                </p>
                <div className="flex items-center justify-center gap-2 mb-2">
                  {([0, 1, 2] as const).map((idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center bg-[#131B33] border border-slate-700 rounded-lg px-2.5 py-1"
                    >
                      <button
                        type="button"
                        onClick={() => cycleSummaryLetter(idx, 1)}
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                        aria-label={`Next letter ${idx + 1}`}
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-lg font-extrabold font-mono text-white">
                        {summaryLetters[idx]}
                      </span>
                      <button
                        type="button"
                        onClick={() => cycleSummaryLetter(idx, -1)}
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                        aria-label={`Previous letter ${idx + 1}`}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={isSubmittingScore}
                    onClick={() =>
                      void handleSubmitLeaderboardScore(summaryLetters.join(""))
                    }
                    className="ml-2 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {isSubmittingScore
                      ? "Saving..."
                      : `Save ${summaryLetters.join("")}`}
                  </button>
                </div>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={handleSignInGoogle}
                    className="text-[11px] text-cyan-300 hover:text-cyan-200 font-semibold cursor-pointer"
                  >
                    Sign in with Google first to sync across all class devices →
                  </button>
                )}
              </div>
            )}

            <p className="text-[11px] text-amber-200/85 bg-[#0B1021]/80 border border-[#c89b3c]/40 rounded-xl px-3.5 py-2.5 mb-4 leading-relaxed text-left">
              <strong className="text-amber-300">
                {EVO_CRUSH_FIELD_CLUE.title} ({EVO_CRUSH_FIELD_CLUE.engineLabel}):{" "}
              </strong>
              {EVO_CRUSH_FIELD_CLUE.clue}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={levelPassed ? advanceToNextLevel : retryCurrentLevel}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                {levelPassed
                  ? `Start Level ${level + 1} →`
                  : `Retry Level ${level}`}
              </button>
              <button
                type="button"
                onClick={() => startNewGame("FREE")}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Switch to Free Play
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Self-Contained Bilingual Starlight Drive-In Threshold & Three Engine Doors Overlay */}
      {starlightOverlayView && (
        <StarlightQuestOverlay
          initialView={starlightOverlayView}
          hasActiveSession={hasEnteredGame}
          bestScore={bestScore}
          masteredCount={masteredCount}
          onPlayEvoCrush={enterPlayFromQuest}
          onDismissToCurrentView={() => setStarlightOverlayView(null)}
        />
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[110] rounded-xl bg-slate-900/95 border border-amber-400/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
