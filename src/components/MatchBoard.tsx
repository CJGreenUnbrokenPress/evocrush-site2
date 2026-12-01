/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { HelpCircle, Lightbulb, Shuffle } from "lucide-react";
import { buildCandySVG, VOCAB_ITEMS } from "../data/vocabData";
import { SpecialTileType, TermStats } from "../types/game";
import {
  ensureAudio,
  sfxCascade,
  sfxInvalid,
  sfxMatch,
  sfxPowerBlast,
  sfxSelect,
} from "../utils/soundEngine";

const GRID_SIZE = 8;

interface CellCoord {
  r: number;
  c: number;
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  shape: "orb" | "diamond" | "spark" | "star";
  rot: number;
  vRot: number;
  additive?: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
}

interface EnergyBeam {
  kind: "ROW" | "BURST";
  x: number;
  y: number;
  width: number;
  color: string;
  alpha: number;
  maxRadius: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
  scale: number;
  age: number;
}

export interface MatchTriggerPayload {
  vocabId: number;
  totalMatchedTiles: number;
  longestRun: number;
  specialTriggered: boolean;
}

export interface MatchBoardHandle {
  resetBoard: () => void;
  resolveQuizAndShatter: (awardedPoints: number) => void;
  getSampleBoardVocabIds: (count: number) => number[];
  triggerEarthquakeClear: (bonusPoints: number) => void;
}

interface MatchBoardProps {
  boardRef?: React.Ref<MatchBoardHandle>;
  isBlocked: boolean;
  termStats: TermStats[];
  studyAssist: boolean;
  onToggleStudyAssist: () => void;
  onConsumeMove: () => void;
  onMatchTriggered: (payload: MatchTriggerPayload) => void;
  onCascadeScore: (bonusPts: number) => void;
  onBoardSettled: () => void;
  onShowToast: (msg: string) => void;
}

type BoardPhase =
  | "IDLE"
  | "SWAPPING"
  | "REVERTING"
  | "MATCH_GLOW"
  | "AWAITING_QUIZ"
  | "FALLING";

interface InternalBoardState {
  phase: BoardPhase;
  grid: number[][];
  specials: SpecialTileType[][];
  fallOffsets: number[][];
  bounceProgress: number[][];
  selected: CellCoord | null;
  hovered: CellCoord | null;
  kbCursor: CellCoord;
  kbActive: boolean;
  swapAnim: {
    r1: number;
    c1: number;
    r2: number;
    c2: number;
    startTime: number;
    duration: number;
  } | null;
  matchedCells: CellCoord[];
  glowStartTime: number;
  pendingVocabId: number;
  pendingLongestRun: number;
  pendingSpecialSpawn: {
    r: number;
    c: number;
    vocabId: number;
    type: SpecialTileType;
  } | null;
  pendingSpecialTriggered: boolean;
  cascadeStep: number;
  particles: Particle[];
  shockwaves: Shockwave[];
  energyBeams: EnergyBeam[];
  floatingTexts: FloatingText[];
  boardRecoil: number;
  idleSeconds: number;
  hintPair: [CellCoord, CellCoord] | null;
  lastFrameTime: number;
}

export const MatchBoard: React.FC<MatchBoardProps> = ({
  boardRef,
  isBlocked,
  termStats,
  studyAssist,
  onToggleStudyAssist,
  onConsumeMove,
  onMatchTriggered,
  onCascadeScore,
  onBoardSettled,
  onShowToast,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logicalSizeRef = useRef<number>(480);

  const isBlockedRef = useRef(isBlocked);
  isBlockedRef.current = isBlocked;

  const termStatsRef = useRef(termStats);
  termStatsRef.current = termStats;

  const callbacksRef = useRef({
    onConsumeMove,
    onMatchTriggered,
    onCascadeScore,
    onBoardSettled,
    onShowToast,
  });
  callbacksRef.current = {
    onConsumeMove,
    onMatchTriggered,
    onCascadeScore,
    onBoardSettled,
    onShowToast,
  };

  const [inspectedVocabId, setInspectedVocabId] = useState<number | null>(null);
  const [inspectedSpecial, setInspectedSpecial] =
    useState<SpecialTileType>("NONE");

  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  useEffect(() => {
    const types: SpecialTileType[] = ["NONE", "ROW_BLAST", "BURST_BOMB"];
    for (let i = 0; i < VOCAB_ITEMS.length; i++) {
      for (const t of types) {
        const key = `${i}_${t}`;
        if (!imageCacheRef.current[key]) {
          const img = new Image();
          const markup = buildCandySVG(i, 128, t);
          img.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
          imageCacheRef.current[key] = img;
        }
      }
    }
  }, []);

  const bStateRef = useRef<InternalBoardState>({
    phase: "FALLING",
    grid: Array.from({ length: GRID_SIZE }, () => new Array(GRID_SIZE).fill(0)),
    specials: Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill("NONE")
    ),
    fallOffsets: Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(0)
    ),
    bounceProgress: Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(1)
    ),
    selected: null,
    hovered: null,
    kbCursor: { r: 3, c: 3 },
    kbActive: false,
    swapAnim: null,
    matchedCells: [],
    glowStartTime: 0,
    pendingVocabId: 0,
    pendingLongestRun: 3,
    pendingSpecialSpawn: null,
    pendingSpecialTriggered: false,
    cascadeStep: 1,
    particles: [],
    shockwaves: [],
    energyBeams: [],
    floatingTexts: [],
    boardRecoil: 0,
    idleSeconds: 0,
    hintPair: null,
    lastFrameTime: performance.now(),
  });

  const pickAdaptiveCandy = useCallback((excludeSet?: Set<number>): number => {
    const stats = termStatsRef.current;
    const weights: number[] = [];
    let total = 0;
    for (let i = 0; i < VOCAB_ITEMS.length; i++) {
      if (excludeSet && excludeSet.has(i)) {
        weights.push(0);
      } else {
        const st = stats[i];
        let w = 1.0;
        if (!st || !st.mastered) {
          w = 1.35;
          if (st && st.attempts > st.correct) {
            w = 1.6;
          }
        }
        weights.push(w);
        total += w;
      }
    }
    let roll = Math.random() * total;
    for (let i = 0; i < VOCAB_ITEMS.length; i++) {
      roll -= weights[i];
      if (roll <= 0 && weights[i] > 0) return i;
    }
    for (let i = 0; i < VOCAB_ITEMS.length; i++) {
      if (!excludeSet || !excludeSet.has(i)) return i;
    }
    return 0;
  }, []);

  const findMatchGroups = useCallback((grid: number[][]) => {
    const groups: { id: number; cells: CellCoord[] }[] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      let c = 0;
      while (c < GRID_SIZE) {
        const id = grid[r][c];
        if (id === null || id === undefined || id < 0) {
          c++;
          continue;
        }
        let end = c + 1;
        while (end < GRID_SIZE && grid[r][end] === id) end++;
        if (end - c >= 3) {
          const cells: CellCoord[] = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          groups.push({ id, cells });
        }
        c = end;
      }
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      let r = 0;
      while (r < GRID_SIZE) {
        const id = grid[r][c];
        if (id === null || id === undefined || id < 0) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end < GRID_SIZE && grid[end][c] === id) end++;
        if (end - r >= 3) {
          const cells: CellCoord[] = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          groups.push({ id, cells });
        }
        r = end;
      }
    }
    return groups;
  }, []);

  const findAllValidSwaps = useCallback(
    (grid: number[][]): [CellCoord, CellCoord][] => {
      const swaps: [CellCoord, CellCoord][] = [];
      const dirs = [
        { dr: 0, dc: 1 },
        { dr: 1, dc: 0 },
      ];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          for (const d of dirs) {
            const nr = r + d.dr;
            const nc = c + d.dc;
            if (nr < GRID_SIZE && nc < GRID_SIZE && grid[r][c] !== grid[nr][nc]) {
              const tmp = grid[r][c];
              grid[r][c] = grid[nr][nc];
              grid[nr][nc] = tmp;
              if (findMatchGroups(grid).length > 0) {
                swaps.push([
                  { r, c },
                  { r: nr, c: nc },
                ]);
              }
              grid[nr][nc] = grid[r][c];
              grid[r][c] = tmp;
            }
          }
        }
      }
      return swaps;
    },
    [findMatchGroups]
  );

  const ensurePlayableMoves = useCallback(
    (grid: number[][], minSwaps = 5) => {
      let swaps = findAllValidSwaps(grid);
      let guard = 0;
      while (swaps.length < minSwaps && guard < 25) {
        guard++;
        const horiz = Math.random() < 0.5;
        const targetId = pickAdaptiveCandy();
        if (horiz) {
          const r = Math.floor(Math.random() * GRID_SIZE);
          const c = Math.floor(Math.random() * (GRID_SIZE - 3));
          const backup = [grid[r][c], grid[r][c + 1], grid[r][c + 3]];
          grid[r][c] = targetId;
          grid[r][c + 1] = targetId;
          if (grid[r][c + 2] === targetId) {
            grid[r][c + 2] = (targetId + 1) % 10;
          }
          grid[r][c + 3] = targetId;
          if (findMatchGroups(grid).length > 0) {
            grid[r][c] = backup[0];
            grid[r][c + 1] = backup[1];
            grid[r][c + 3] = backup[2];
          }
        } else {
          const r = Math.floor(Math.random() * (GRID_SIZE - 3));
          const c = Math.floor(Math.random() * GRID_SIZE);
          const backup = [grid[r][c], grid[r + 1][c], grid[r + 3][c]];
          grid[r][c] = targetId;
          grid[r + 1][c] = targetId;
          if (grid[r + 2][c] === targetId) {
            grid[r + 2][c] = (targetId + 1) % 10;
          }
          grid[r + 3][c] = targetId;
          if (findMatchGroups(grid).length > 0) {
            grid[r][c] = backup[0];
            grid[r + 1][c] = backup[1];
            grid[r + 3][c] = backup[2];
          }
        }
        swaps = findAllValidSwaps(grid);
      }
      return swaps;
    },
    [findAllValidSwaps, findMatchGroups, pickAdaptiveCandy]
  );

  const initBoard = useCallback(() => {
    const grid = Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(0)
    );
    const specials: SpecialTileType[][] = Array.from(
      { length: GRID_SIZE },
      () => new Array(GRID_SIZE).fill("NONE")
    );
    const offsets = Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(0)
    );

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const forbidden = new Set<number>();
        if (c >= 2 && grid[r][c - 1] === grid[r][c - 2]) {
          forbidden.add(grid[r][c - 1]);
        }
        if (r >= 2 && grid[r - 1][c] === grid[r - 2][c]) {
          forbidden.add(grid[r - 1][c]);
        }

        let chosen: number | null = null;
        if (Math.random() < 0.34) {
          const candidates: number[] = [];
          if (c >= 2 && !forbidden.has(grid[r][c - 2]))
            candidates.push(grid[r][c - 2]);
          if (r >= 2 && !forbidden.has(grid[r - 2][c]))
            candidates.push(grid[r - 2][c]);
          if (r >= 1 && c >= 1 && !forbidden.has(grid[r - 1][c - 1]))
            candidates.push(grid[r - 1][c - 1]);
          if (candidates.length > 0) {
            chosen = candidates[Math.floor(Math.random() * candidates.length)];
          }
        }
        if (chosen === null) chosen = pickAdaptiveCandy(forbidden);
        grid[r][c] = chosen;
        offsets[r][c] = -(GRID_SIZE - r) * 0.45;
      }
    }

    ensurePlayableMoves(grid, 6);
    const st = bStateRef.current;
    st.grid = grid;
    st.specials = specials;
    st.fallOffsets = offsets;
    st.bounceProgress = Array.from({ length: GRID_SIZE }, () =>
      new Array(GRID_SIZE).fill(1)
    );
    st.selected = null;
    st.hintPair = null;
    st.idleSeconds = 0;
    st.swapAnim = null;
    st.matchedCells = [];
    st.pendingSpecialSpawn = null;
    st.pendingSpecialTriggered = false;
    st.boardRecoil = 0;
    st.phase = "FALLING";
  }, [ensurePlayableMoves, pickAdaptiveCandy]);

  const expandSpecialBlasts = useCallback(
    (initialCells: CellCoord[]): { expanded: CellCoord[]; blasted: boolean } => {
      const st = bStateRef.current;
      const keySet = new Set<string>();
      const queue: CellCoord[] = [];
      let blasted = false;

      for (const cell of initialCells) {
        const k = `${cell.r},${cell.c}`;
        if (!keySet.has(k)) {
          keySet.add(k);
          queue.push(cell);
        }
      }

      let idx = 0;
      while (idx < queue.length) {
        const curr = queue[idx++];
        const spec = st.specials[curr.r]?.[curr.c];
        if (spec === "ROW_BLAST") {
          blasted = true;
          for (let c = 0; c < GRID_SIZE; c++) {
            const k = `${curr.r},${c}`;
            if (!keySet.has(k)) {
              keySet.add(k);
              queue.push({ r: curr.r, c });
            }
          }
        } else if (spec === "BURST_BOMB") {
          blasted = true;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = curr.r + dr;
              const nc = curr.c + dc;
              if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
                const k = `${nr},${nc}`;
                if (!keySet.has(k)) {
                  keySet.add(k);
                  queue.push({ r: nr, c: nc });
                }
              }
            }
          }
        }
      }

      return { expanded: queue, blasted };
    },
    []
  );

  const shatterAndDrop = useCallback(
    (
      cellsToClear: CellCoord[],
      pointsEarned: number,
      isCascade: boolean,
      customLabel?: string
    ) => {
      const st = bStateRef.current;
      const pad = 6;
      const cellSize = (logicalSizeRef.current - pad * 2) / GRID_SIZE;

      let sumX = 0;
      let sumY = 0;

      for (const cell of cellsToClear) {
        const id = st.grid[cell.r][cell.c];
        const spec = st.specials[cell.r]?.[cell.c] || "NONE";
        const color =
          id !== null && id >= 0 ? VOCAB_ITEMS[id].colorLight : "#fde68a";
        const accentColor =
          id !== null && id >= 0 ? VOCAB_ITEMS[id].colorMain : "#f59e0b";
        const cx = pad + (cell.c + 0.5) * cellSize;
        const cy = pad + (cell.r + 0.5) * cellSize;
        sumX += cx;
        sumY += cy;

        // Fire plasma energy beam when a special tile detonates
        if (spec === "ROW_BLAST") {
          st.energyBeams.push({
            kind: "ROW",
            x: logicalSizeRef.current / 2,
            y: cy,
            width: logicalSizeRef.current,
            color: "#fbbf24",
            alpha: 1,
            maxRadius: cellSize * 0.58,
          });
        } else if (spec === "BURST_BOMB") {
          st.energyBeams.push({
            kind: "BURST",
            x: cx,
            y: cy,
            width: cellSize * 3.1,
            color: "#22d3ee",
            alpha: 1,
            maxRadius: cellSize * 1.85,
          });
        }

        const pCount = cellsToClear.length > 20 ? 6 : 15;
        const shapes: Particle["shape"][] = ["star", "diamond", "spark", "orb"];
        for (let p = 0; p < pCount; p++) {
          const angle = (Math.PI * 2 * p) / pCount + (Math.random() - 0.5) * 0.4;
          const speed = 1.9 + Math.random() * 5.2;
          const isGlint = p % 3 === 0;
          st.particles.push({
            x: cx,
            y: cy,
            prevX: cx,
            prevY: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            radius: isGlint ? 3.2 + Math.random() * 3.6 : 2.6 + Math.random() * 3.8,
            color: isGlint ? "#fef08a" : p % 2 === 0 ? color : accentColor,
            alpha: 1,
            decay: 0.022 + Math.random() * 0.012,
            gravity: isGlint ? 0.07 : 0.15,
            drag: 0.975,
            shape: shapes[p % shapes.length],
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.28,
            additive: isGlint || p % 4 === 1,
          });
        }

        if (cellsToClear.length <= 16) {
          st.shockwaves.push({
            x: cx,
            y: cy,
            radius: cellSize * 0.14,
            maxRadius: cellSize * (isCascade ? 1.25 : 0.98),
            color: isCascade ? "#67e8f9" : color,
            alpha: 0.88,
            lineWidth: isCascade ? 3.2 : 2.2,
          });
        }
        st.grid[cell.r][cell.c] = -1;
        st.specials[cell.r][cell.c] = "NONE";
      }

      if (cellsToClear.length > 0) {
        st.boardRecoil = Math.min(
          7.5,
          cellsToClear.length > 16 ? 7.5 : isCascade ? 4.4 : 2.8
        );
        if (cellsToClear.length > 16) {
          st.shockwaves.push({
            x: logicalSizeRef.current / 2,
            y: logicalSizeRef.current / 2,
            radius: 20,
            maxRadius: logicalSizeRef.current * 0.62,
            color: "#fbbf24",
            alpha: 0.95,
            lineWidth: 4.5,
          });
          st.shockwaves.push({
            x: logicalSizeRef.current / 2,
            y: logicalSizeRef.current / 2,
            radius: 10,
            maxRadius: logicalSizeRef.current * 0.45,
            color: "#38bdf8",
            alpha: 0.85,
            lineWidth: 3,
          });
        }
      }

      if (!isCascade && st.pendingSpecialSpawn && pointsEarned > 0) {
        const sp = st.pendingSpecialSpawn;
        st.grid[sp.r][sp.c] = sp.vocabId;
        st.specials[sp.r][sp.c] = sp.type;
        st.fallOffsets[sp.r][sp.c] = 0;
        st.bounceProgress[sp.r][sp.c] = 0;
        const scx = pad + (sp.c + 0.5) * cellSize;
        const scy = pad + (sp.r + 0.5) * cellSize;
        st.shockwaves.push({
          x: scx,
          y: scy,
          radius: 10,
          maxRadius: cellSize * 1.55,
          color: sp.type === "BURST_BOMB" ? "#22d3ee" : "#fbbf24",
          alpha: 0.96,
          lineWidth: 3.8,
        });
        for (let k = 0; k < 14; k++) {
          const a = (Math.PI * 2 * k) / 14;
          st.particles.push({
            x: scx,
            y: scy,
            prevX: scx,
            prevY: scy,
            vx: Math.cos(a) * 3.4,
            vy: Math.sin(a) * 3.4,
            radius: 3.4,
            color: sp.type === "BURST_BOMB" ? "#67e8f9" : "#fef08a",
            alpha: 1,
            decay: 0.03,
            gravity: 0.02,
            drag: 0.95,
            shape: "star",
            rot: a,
            vRot: 0.18,
            additive: true,
          });
        }
      }
      if (!isCascade) {
        st.pendingSpecialSpawn = null;
      }

      if (cellsToClear.length > 0 && pointsEarned > 0) {
        st.floatingTexts.push({
          x: sumX / cellsToClear.length,
          y: sumY / cellsToClear.length,
          text:
            customLabel ||
            (isCascade
              ? `CASCADE +${pointsEarned}!`
              : `+${pointsEarned.toLocaleString()}!`),
          color: isCascade ? "#67e8f9" : "#fde047",
          alpha: 1,
          vy: -1.35,
          scale: isCascade ? 1.18 : 1.04,
          age: 0,
        });
      }

      for (let c = 0; c < GRID_SIZE; c++) {
        let writeRow = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (st.grid[r][c] !== -1) {
            const dist = writeRow - r;
            st.grid[writeRow][c] = st.grid[r][c];
            st.specials[writeRow][c] = st.specials[r][c];
            st.fallOffsets[writeRow][c] = -dist;
            if (writeRow !== r) {
              st.specials[r][c] = "NONE";
            }
            writeRow--;
          }
        }
        const emptyCount = writeRow + 1;
        for (let r = writeRow; r >= 0; r--) {
          const forbidden = new Set<number>();
          if (
            r + 2 < GRID_SIZE &&
            st.grid[r + 1][c] === st.grid[r + 2][c] &&
            st.grid[r + 1][c] >= 0
          ) {
            forbidden.add(st.grid[r + 1][c]);
          }
          if (
            c >= 2 &&
            st.grid[r][c - 1] === st.grid[r][c - 2] &&
            st.grid[r][c - 1] >= 0
          ) {
            forbidden.add(st.grid[r][c - 1]);
          }
          st.grid[r][c] = pickAdaptiveCandy(forbidden);
          st.specials[r][c] = "NONE";
          st.fallOffsets[r][c] = -emptyCount - (writeRow - r) * 0.35;
        }
      }

      st.matchedCells = [];
      st.cascadeStep = isCascade ? st.cascadeStep + 1 : 1;
      st.phase = "FALLING";
    },
    [pickAdaptiveCandy]
  );

  useImperativeHandle(
    boardRef,
    () => ({
      resetBoard: () => {
        initBoard();
      },
      resolveQuizAndShatter: (awardedPoints: number) => {
        const st = bStateRef.current;
        shatterAndDrop(st.matchedCells, awardedPoints, false);
      },
      getSampleBoardVocabIds: (count: number) => {
        const st = bStateRef.current;
        const found = new Set<number>();
        // Include currently matched vocab first
        if (st.pendingVocabId >= 0) found.add(st.pendingVocabId);
        for (let r = 0; r < GRID_SIZE && found.size < count; r++) {
          for (let c = 0; c < GRID_SIZE && found.size < count; c++) {
            const id = st.grid[r]?.[c];
            if (id !== undefined && id >= 0) found.add(id);
          }
        }
        const arr = Array.from(found);
        while (arr.length < count) {
          arr.push(arr.length % VOCAB_ITEMS.length);
        }
        return arr.slice(0, count);
      },
      triggerEarthquakeClear: (bonusPoints: number) => {
        const st = bStateRef.current;
        st.pendingSpecialSpawn = null;
        // Clear all 64 icons on the board in a massive seismic shatter!
        const allCells: CellCoord[] = [];
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            allCells.push({ r, c });
          }
        }
        sfxPowerBlast();
        shatterAndDrop(
          allCells,
          bonusPoints,
          false,
          `EARTHQUAKE +${bonusPoints.toLocaleString()}!`
        );
      },
    }),
    [initBoard, shatterAndDrop]
  );

  const attemptSwap = useCallback(
    (r1: number, c1: number, r2: number, c2: number) => {
      const st = bStateRef.current;
      if (st.phase !== "IDLE" || isBlockedRef.current) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      ensureAudio();
      st.selected = null;
      st.hintPair = null;
      st.idleSeconds = 0;
      st.phase = "SWAPPING";
      st.swapAnim = {
        r1,
        c1,
        r2,
        c2,
        startTime: performance.now(),
        duration: 180,
      };
      sfxSelect();
    },
    []
  );

  const handleShuffle = useCallback(() => {
    const st = bStateRef.current;
    if (st.phase !== "IDLE" || isBlockedRef.current) return;
    sfxSelect();
    initBoard();
    callbacksRef.current.onShowToast(
      "Board shuffled with fresh Evolution matches!"
    );
  }, [initBoard]);

  const handleHint = useCallback(() => {
    const st = bStateRef.current;
    if (st.phase !== "IDLE" || isBlockedRef.current) return;
    const swaps = findAllValidSwaps(st.grid);
    if (swaps.length > 0) {
      st.hintPair = swaps[Math.floor(Math.random() * swaps.length)];
      sfxSelect();
    } else {
      handleShuffle();
    }
  }, [findAllValidSwaps, handleShuffle]);

  useEffect(() => {
    initBoard();

    const resizeCanvas = () => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas) return;
      const rect = stage.getBoundingClientRect();
      const inner = Math.max(
        240,
        Math.floor(Math.min(rect.width, rect.height) - 16)
      );
      logicalSizeRef.current = inner;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.floor(inner * dpr);
      canvas.height = Math.floor(inner * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener("resize", resizeCanvas);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [initBoard]);

  useEffect(() => {
    let rafId = 0;

    const fillStrokeRoundRect = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      doFill: boolean,
      doStroke: boolean
    ) => {
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, r);
      } else {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
      }
      if (doFill) ctx.fill();
      if (doStroke) ctx.stroke();
    };

    const finishForwardSwap = () => {
      const st = bStateRef.current;
      if (!st.swapAnim) return;
      const { r1, c1, r2, c2 } = st.swapAnim;

      const tmpId = st.grid[r1][c1];
      st.grid[r1][c1] = st.grid[r2][c2];
      st.grid[r2][c2] = tmpId;

      const tmpSpec = st.specials[r1][c1];
      st.specials[r1][c1] = st.specials[r2][c2];
      st.specials[r2][c2] = tmpSpec;

      const groups = findMatchGroups(st.grid);
      if (groups.length === 0) {
        st.grid[r2][c2] = st.grid[r1][c1];
        st.grid[r1][c1] = tmpId;
        st.specials[r2][c2] = st.specials[r1][c1];
        st.specials[r1][c1] = tmpSpec;

        sfxInvalid();
        st.phase = "REVERTING";
        st.swapAnim = {
          r1,
          c1,
          r2,
          c2,
          startTime: performance.now(),
          duration: 180,
        };
        return;
      }

      callbacksRef.current.onConsumeMove();

      const rawCells: CellCoord[] = [];
      const seen = new Set<string>();
      let primaryGroup = groups[0];
      let longestRun = 3;

      for (const g of groups) {
        if (g.cells.length > longestRun) {
          longestRun = g.cells.length;
        }
        const touchesSwapped = g.cells.some(
          (cell) =>
            (cell.r === r1 && cell.c === c1) || (cell.r === r2 && cell.c === c2)
        );
        if (g.cells.length > primaryGroup.cells.length || touchesSwapped) {
          primaryGroup = g;
        }
        for (const cell of g.cells) {
          const k = `${cell.r},${cell.c}`;
          if (!seen.has(k)) {
            seen.add(k);
            rawCells.push(cell);
          }
        }
      }

      const { expanded, blasted } = expandSpecialBlasts(rawCells);

      st.pendingSpecialSpawn = null;
      if (primaryGroup.cells.length >= 4) {
        const anchor =
          primaryGroup.cells.find(
            (cell) =>
              (cell.r === r1 && cell.c === c1) ||
              (cell.r === r2 && cell.c === c2)
          ) || primaryGroup.cells[0];
        st.pendingSpecialSpawn = {
          r: anchor.r,
          c: anchor.c,
          vocabId: primaryGroup.id,
          type: primaryGroup.cells.length >= 5 ? "BURST_BOMB" : "ROW_BLAST",
        };
      }

      st.matchedCells = expanded;
      st.pendingLongestRun = longestRun;
      st.pendingSpecialTriggered = blasted;
      st.swapAnim = null;
      st.phase = "MATCH_GLOW";
      st.glowStartTime = performance.now();
      st.pendingVocabId = primaryGroup.id;
      if (blasted) {
        sfxPowerBlast();
      } else {
        sfxMatch();
      }
    };

    const onSettledAfterFall = () => {
      const st = bStateRef.current;
      const cascadeGroups = findMatchGroups(st.grid);
      if (cascadeGroups.length > 0) {
        const raw: CellCoord[] = [];
        const seen = new Set<string>();
        for (const g of cascadeGroups) {
          for (const cell of g.cells) {
            const k = `${cell.r},${cell.c}`;
            if (!seen.has(k)) {
              seen.add(k);
              raw.push(cell);
            }
          }
        }
        const { expanded, blasted } = expandSpecialBlasts(raw);
        const cascadePts = expanded.length * (blasted ? 40 : 25);
        callbacksRef.current.onCascadeScore(cascadePts);
        if (blasted) {
          sfxPowerBlast();
        } else {
          sfxCascade(st.cascadeStep);
        }
        shatterAndDrop(expanded, cascadePts, true);
        return;
      }

      ensurePlayableMoves(st.grid, 5);
      st.phase = "IDLE";
      callbacksRef.current.onBoardSettled();
    };

    const loop = (now: number) => {
      const st = bStateRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - st.lastFrameTime) / 1000));
      st.lastFrameTime = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const size = logicalSizeRef.current;

      if (ctx) {
        ctx.clearRect(0, 0, size, size);
        ctx.save();

        // Micro-recoil impact shake (decays smoothly to zero)
        if (st.boardRecoil > 0.08) {
          const rx = (Math.random() - 0.5) * st.boardRecoil * 1.6;
          const ry = (Math.random() - 0.5) * st.boardRecoil * 1.6;
          ctx.translate(rx, ry);
          st.boardRecoil *= Math.pow(0.06, dt * 3.8);
          if (st.boardRecoil < 0.08) st.boardRecoil = 0;
        }

        const pad = 6;
        const cellSize = (size - pad * 2) / GRID_SIZE;

        // Recessed 3D specimen-tray sockets
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const x = pad + c * cellSize;
            const y = pad + r * cellSize;
            const isEven = (r + c) % 2 === 0;
            const isHovered =
              st.phase === "IDLE" &&
              !isBlockedRef.current &&
              st.hovered &&
              st.hovered.r === r &&
              st.hovered.c === c;

            ctx.fillStyle = isHovered
              ? "rgba(56, 189, 248, 0.16)"
              : isEven
              ? "rgba(30, 45, 82, 0.54)"
              : "rgba(11, 18, 38, 0.66)";
            ctx.strokeStyle = isHovered
              ? "rgba(125, 211, 252, 0.55)"
              : isEven
              ? "rgba(148, 163, 184, 0.11)"
              : "rgba(15, 23, 42, 0.6)";
            ctx.lineWidth = isHovered ? 1.5 : 1;
            fillStrokeRoundRect(
              ctx,
              x + 2,
              y + 2,
              cellSize - 4,
              cellSize - 4,
              11,
              true,
              true
            );
          }
        }

        if (st.phase === "IDLE" && !isBlockedRef.current && st.hintPair) {
          const pulse = 0.55 + 0.45 * Math.sin(now * 0.008);
          for (const h of stateHintSafe(st.hintPair)) {
            const hx = pad + h.c * cellSize;
            const hy = pad + h.r * cellSize;
            ctx.save();
            ctx.fillStyle = `rgba(251, 191, 36, ${pulse * 0.16})`;
            ctx.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
            ctx.lineWidth = 3.5;
            fillStrokeRoundRect(
              ctx,
              hx + 3,
              hy + 3,
              cellSize - 6,
              cellSize - 6,
              12,
              true,
              true
            );
            ctx.restore();
          }
        }

        if (st.kbActive && st.phase === "IDLE" && !isBlockedRef.current) {
          const kx = pad + st.kbCursor.c * cellSize;
          const ky = pad + st.kbCursor.r * cellSize;
          ctx.save();
          ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 2.5;
          fillStrokeRoundRect(
            ctx,
            kx + 3,
            ky + 3,
            cellSize - 6,
            cellSize - 6,
            12,
            false,
            true
          );
          ctx.restore();
        }

        let anyFalling = false;
        const fallSpeed = 10.2 * dt;

        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const id = st.grid[r]?.[c];
            if (id === undefined || id === null || id < 0) continue;

            if (st.fallOffsets[r][c] < 0) {
              st.fallOffsets[r][c] = Math.min(
                0,
                st.fallOffsets[r][c] + fallSpeed
              );
              if (st.fallOffsets[r][c] < 0) {
                anyFalling = true;
              } else {
                // Trigger snappy squash-and-stretch landing spring + soft impact dust
                st.bounceProgress[r][c] = 0;
                if (st.particles.length < 180) {
                  const lx = pad + (c + 0.5) * cellSize;
                  const ly = pad + (r + 0.88) * cellSize;
                  for (let m = 0; m < 2; m++) {
                    st.particles.push({
                      x: lx + (m === 0 ? -8 : 8),
                      y: ly,
                      prevX: lx + (m === 0 ? -8 : 8),
                      prevY: ly,
                      vx: (m === 0 ? -0.9 : 0.9) + (Math.random() - 0.5) * 0.5,
                      vy: -0.6 - Math.random() * 0.7,
                      radius: 2.1,
                      color: VOCAB_ITEMS[id]?.colorLight || "#bae6fd",
                      alpha: 0.55,
                      decay: 0.045,
                      gravity: 0.04,
                      drag: 0.94,
                      shape: "orb",
                      rot: 0,
                      vRot: 0,
                      additive: true,
                    });
                  }
                }
              }
            }

            if (st.bounceProgress[r][c] < 1) {
              st.bounceProgress[r][c] = Math.min(
                1,
                st.bounceProgress[r][c] + dt * 5.2
              );
            }

            let drawX = pad + c * cellSize;
            let drawY = pad + (r + st.fallOffsets[r][c]) * cellSize;
            let scaleX = 1.0;
            let scaleY = 1.0;

            // Elastic landing squash-and-stretch
            const bp = st.bounceProgress[r][c];
            if (bp < 1) {
              const damp = Math.exp(-bp * 5.2) * Math.sin(bp * Math.PI * 2.3);
              scaleX = 1 + damp * 0.15;
              scaleY = 1 - damp * 0.15;
            }

            if (st.swapAnim) {
              const { r1, c1, r2, c2, startTime, duration } = st.swapAnim;
              const rawT = Math.min(1, (now - startTime) / duration);
              const easeT = 1 - Math.pow(1 - rawT, 3);
              const arcBump = Math.sin(rawT * Math.PI) * 0.08;
              if (st.phase === "SWAPPING") {
                if (r === r1 && c === c1) {
                  drawX = pad + (c1 + (c2 - c1) * easeT) * cellSize;
                  drawY = pad + (r1 + (r2 - r1) * easeT) * cellSize;
                  scaleX *= 1 + arcBump;
                  scaleY *= 1 + arcBump;
                  if (Math.random() < 0.45 && st.particles.length < 180) {
                    const tx = drawX + cellSize / 2;
                    const ty = drawY + cellSize / 2;
                    st.particles.push({
                      x: tx,
                      y: ty,
                      prevX: tx,
                      prevY: ty,
                      vx: (Math.random() - 0.5) * 1.1,
                      vy: (Math.random() - 0.5) * 1.1,
                      radius: 2.4,
                      color: VOCAB_ITEMS[id]?.colorLight || "#fef08a",
                      alpha: 0.72,
                      decay: 0.055,
                      gravity: 0.01,
                      drag: 0.92,
                      shape: "star",
                      rot: Math.random() * Math.PI,
                      vRot: 0.15,
                      additive: true,
                    });
                  }
                } else if (r === r2 && c === c2) {
                  drawX = pad + (c2 + (c1 - c2) * easeT) * cellSize;
                  drawY = pad + (r2 + (r1 - r2) * easeT) * cellSize;
                  scaleX *= 1 - arcBump * 0.5;
                  scaleY *= 1 - arcBump * 0.5;
                }
              } else if (st.phase === "REVERTING") {
                if (r === r1 && c === c1) {
                  drawX = pad + (c1 + (c2 - c1) * (1 - easeT)) * cellSize;
                  drawY = pad + (r1 + (r2 - r1) * (1 - easeT)) * cellSize;
                } else if (r === r2 && c === c2) {
                  drawX = pad + (c2 + (c1 - c2) * (1 - easeT)) * cellSize;
                  drawY = pad + (r2 + (r1 - r2) * (1 - easeT)) * cellSize;
                }
              }
            }

            const isHovered =
              st.phase === "IDLE" &&
              !isBlockedRef.current &&
              st.hovered &&
              st.hovered.r === r &&
              st.hovered.c === c;
            if (isHovered && !(st.selected && st.selected.r === r && st.selected.c === c)) {
              scaleX *= 1.05;
              scaleY *= 1.05;
            }

            if (st.selected && st.selected.r === r && st.selected.c === c) {
              const selScale = 1.11 + 0.045 * Math.sin(now * 0.012);
              scaleX *= selScale;
              scaleY *= selScale;
              ctx.save();
              ctx.fillStyle = "rgba(251, 191, 36, 0.25)";
              ctx.strokeStyle = "#fde047";
              ctx.lineWidth = 3;
              ctx.shadowColor = "rgba(251, 191, 36, 0.55)";
              ctx.shadowBlur = 14;
              fillStrokeRoundRect(
                ctx,
                drawX + 2,
                drawY + 2,
                cellSize - 4,
                cellSize - 4,
                12,
                true,
                true
              );
              ctx.restore();
            }

            if (
              (st.phase === "MATCH_GLOW" || st.phase === "AWAITING_QUIZ") &&
              st.matchedCells.some((mc) => mc.r === r && mc.c === c)
            ) {
              const glowScale = 1.14 + 0.06 * Math.sin(now * 0.022);
              scaleX *= glowScale;
              scaleY *= glowScale;
              ctx.save();
              ctx.fillStyle = "rgba(52, 211, 153, 0.34)";
              ctx.strokeStyle = "#6ee7b7";
              ctx.lineWidth = 3;
              ctx.shadowColor = "rgba(52, 211, 153, 0.7)";
              ctx.shadowBlur = 16;
              fillStrokeRoundRect(
                ctx,
                drawX + 2,
                drawY + 2,
                cellSize - 4,
                cellSize - 4,
                12,
                true,
                true
              );
              ctx.restore();
            }

            const specType = st.specials[r]?.[c] || "NONE";
            if (specType !== "NONE") {
              const spPulse = 1.04 + 0.038 * Math.sin(now * 0.009);
              scaleX *= spPulse;
              scaleY *= spPulse;
              const scx = drawX + cellSize / 2;
              const scy = drawY + cellSize / 2;
              ctx.save();
              ctx.globalCompositeOperation = "lighter";
              const aura = ctx.createRadialGradient(
                scx,
                scy,
                2,
                scx,
                scy,
                cellSize * 0.52
              );
              if (specType === "BURST_BOMB") {
                aura.addColorStop(0, "rgba(34, 211, 238, 0.55)");
                aura.addColorStop(1, "rgba(34, 211, 238, 0)");
              } else {
                aura.addColorStop(0, "rgba(251, 191, 36, 0.55)");
                aura.addColorStop(1, "rgba(251, 191, 36, 0)");
              }
              ctx.fillStyle = aura;
              ctx.beginPath();
              ctx.arc(scx, scy, cellSize * 0.52, 0, Math.PI * 2);
              ctx.fill();
              // Orbiting energy sparks around power-up specimens
              const orbAng = now * 0.004 + (r + c);
              for (let s = 0; s < 2; s++) {
                const a = orbAng + s * Math.PI;
                const ox = scx + Math.cos(a) * cellSize * 0.42;
                const oy = scy + Math.sin(a) * cellSize * 0.42;
                ctx.fillStyle = specType === "BURST_BOMB" ? "#a5f3fc" : "#fef08a";
                ctx.beginPath();
                ctx.arc(ox, oy, 2.3, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }

            const baseIcon = cellSize * 0.86;
            const drawW = baseIcon * scaleX;
            const drawH = baseIcon * scaleY;
            const cx = drawX + cellSize / 2;
            const cy = drawY + cellSize / 2;
            const img = imageCacheRef.current[`${id}_${specType}`];
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(
                img,
                cx - drawW / 2,
                cy - drawH / 2,
                drawW,
                drawH
              );
            } else {
              ctx.fillStyle = VOCAB_ITEMS[id].colorMain;
              ctx.beginPath();
              ctx.arc(cx, cy, baseIcon * 0.42, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        if (
          st.phase === "SWAPPING" &&
          st.swapAnim &&
          now - st.swapAnim.startTime >= st.swapAnim.duration
        ) {
          finishForwardSwap();
        } else if (
          st.phase === "REVERTING" &&
          st.swapAnim &&
          now - st.swapAnim.startTime >= st.swapAnim.duration
        ) {
          st.swapAnim = null;
          st.phase = "IDLE";
        } else if (
          st.phase === "MATCH_GLOW" &&
          now - st.glowStartTime >= 280
        ) {
          st.phase = "AWAITING_QUIZ";
          callbacksRef.current.onMatchTriggered({
            vocabId: st.pendingVocabId,
            totalMatchedTiles: st.matchedCells.length,
            longestRun: st.pendingLongestRun,
            specialTriggered: st.pendingSpecialTriggered,
          });
        } else if (st.phase === "FALLING" && !anyFalling) {
          onSettledAfterFall();
        } else if (st.phase === "IDLE" && !isBlockedRef.current) {
          st.idleSeconds += dt;
          if (st.idleSeconds >= 5.5 && !st.hintPair) {
            const swaps = findAllValidSwaps(st.grid);
            if (swaps.length > 0) st.hintPair = swaps[0];
          }
        }

        // Luminous Energy Connector Arcs during MATCH_GLOW / AWAITING_QUIZ
        if (
          (st.phase === "MATCH_GLOW" || st.phase === "AWAITING_QUIZ") &&
          st.matchedCells.length >= 2
        ) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const linkAlpha = 0.45 + 0.35 * Math.sin(now * 0.018);
          ctx.strokeStyle = `rgba(110, 231, 183, ${linkAlpha})`;
          ctx.lineWidth = 3.2;
          ctx.lineCap = "round";
          for (let i = 0; i < st.matchedCells.length; i++) {
            const a = st.matchedCells[i];
            for (let j = i + 1; j < st.matchedCells.length; j++) {
              const b = st.matchedCells[j];
              if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1) {
                ctx.beginPath();
                ctx.moveTo(
                  pad + (a.c + 0.5) * cellSize,
                  pad + (a.r + 0.5) * cellSize
                );
                ctx.lineTo(
                  pad + (b.c + 0.5) * cellSize,
                  pad + (b.r + 0.5) * cellSize
                );
                ctx.stroke();
              }
            }
          }
          ctx.restore();
        }

        // Plasma Energy Beams (ROW_BLAST & BURST_BOMB)
        for (let i = st.energyBeams.length - 1; i >= 0; i--) {
          const b = st.energyBeams[i];
          b.alpha -= dt * 3.1;
          if (b.alpha <= 0.02) {
            st.energyBeams.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.max(0, b.alpha);
          if (b.kind === "ROW") {
            const halfH = b.maxRadius * (0.4 + 0.6 * b.alpha);
            const grad = ctx.createLinearGradient(0, b.y - halfH, 0, b.y + halfH);
            grad.addColorStop(0, "rgba(251, 191, 36, 0)");
            grad.addColorStop(0.5, "rgba(254, 240, 138, 0.95)");
            grad.addColorStop(1, "rgba(251, 191, 36, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, b.y - halfH, b.width, halfH * 2);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, b.y - 2.5, b.width, 5);
          } else {
            const rad = b.maxRadius * (1.15 - b.alpha * 0.45);
            const grad = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, rad);
            grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
            grad.addColorStop(0.35, "rgba(34, 211, 238, 0.65)");
            grad.addColorStop(1, "rgba(34, 211, 238, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Expanding Impact Shockwave Rings
        for (let i = st.shockwaves.length - 1; i >= 0; i--) {
          const sw = st.shockwaves[i];
          sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 11.5);
          sw.alpha -= dt * 2.75;
          if (sw.alpha <= 0.02) {
            st.shockwaves.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.max(0, sw.alpha);
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = sw.lineWidth * (0.4 + 0.6 * sw.alpha);
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Multi-shape Sparkling Particles with Luminous Comet Trails
        for (let i = st.particles.length - 1; i >= 0; i--) {
          const p = st.particles[i];
          p.prevX = p.x;
          p.prevY = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.rot += p.vRot;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            st.particles.splice(i, 1);
            continue;
          }
          ctx.save();
          if (p.additive) {
            ctx.globalCompositeOperation = "lighter";
          }
          ctx.globalAlpha = Math.max(0, p.alpha);

          // Motion streak trail on fast sparks/stars
          if (p.shape === "spark" || p.shape === "star") {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1.2, p.radius * 0.45);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p.prevX, p.prevY);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }

          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          const r = p.radius * (0.55 + 0.45 * p.alpha);
          if (p.shape === "star") {
            ctx.beginPath();
            ctx.moveTo(0, -r * 1.45);
            ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r * 1.45, 0);
            ctx.quadraticCurveTo(r * 0.25, r * 0.25, 0, r * 1.45);
            ctx.quadraticCurveTo(-r * 0.25, r * 0.25, -r * 1.45, 0);
            ctx.quadraticCurveTo(-r * 0.25, -r * 0.25, 0, -r * 1.45);
            ctx.closePath();
            ctx.fill();
          } else if (p.shape === "diamond") {
            ctx.beginPath();
            ctx.moveTo(0, -r * 1.3);
            ctx.lineTo(r * 0.85, 0);
            ctx.lineTo(0, r * 1.3);
            ctx.lineTo(-r * 0.85, 0);
            ctx.closePath();
            ctx.fill();
          } else if (p.shape === "spark") {
            ctx.fillRect(-r * 1.4, -1.2, r * 2.8, 2.4);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Elastic Pop-In Floating Score Callouts
        for (let i = st.floatingTexts.length - 1; i >= 0; i--) {
          const ft = st.floatingTexts[i];
          ft.age += dt;
          ft.y += ft.vy;
          ft.vy *= 0.955;
          ft.alpha -= 0.016;
          if (ft.alpha <= 0) {
            st.floatingTexts.splice(i, 1);
            continue;
          }
          const popOvershoot =
            ft.age < 0.18
              ? 0.72 + 0.42 * Math.sin((ft.age / 0.18) * (Math.PI * 0.65))
              : 1.0;
          ctx.save();
          ctx.globalAlpha = Math.min(1, ft.alpha * 1.25);
          ctx.translate(ft.x, ft.y);
          ctx.scale(popOvershoot, popOvershoot);
          const fontSize = Math.round(20 * ft.scale);
          ctx.font = `900 ${fontSize}px 'Outfit', system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.shadowColor = ft.color;
          ctx.shadowBlur = 12;
          ctx.strokeStyle = "rgba(4, 8, 22, 0.94)";
          ctx.lineWidth = 4.8;
          ctx.strokeText(ft.text, 0, 0);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, 0, 0);
          ctx.restore();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    ensurePlayableMoves,
    expandSpecialBlasts,
    findAllValidSwaps,
    findMatchGroups,
    shatterAndDrop,
  ]);

  const pointerDownCellRef = useRef<CellCoord | null>(null);
  const pointerStartXYRef = useRef<{
    x: number;
    y: number;
    threshold: number;
  } | null>(null);
  const dragConsumedRef = useRef<boolean>(false);

  const eventToCell = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const size = logicalSizeRef.current;
    const x = ((clientX - rect.left) / rect.width) * size;
    const y = ((clientY - rect.top) / rect.height) * size;
    const pad = 6;
    const cellSize = (size - pad * 2) / GRID_SIZE;
    const c = Math.floor((x - pad) / cellSize);
    const r = Math.floor((y - pad) / cellSize);
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
    return { r, c, x, y, cellSize };
  };

  const updateInspectedTile = useCallback((r: number, c: number) => {
    const st = bStateRef.current;
    const id = st.grid[r]?.[c];
    if (id !== undefined && id >= 0) {
      setInspectedVocabId(id);
      setInspectedSpecial(st.specials[r]?.[c] || "NONE");
    }
  }, []);

  useEffect(() => {
    const handlePointerUp = () => {
      const st = bStateRef.current;
      if (
        !pointerDownCellRef.current ||
        dragConsumedRef.current ||
        st.phase !== "IDLE" ||
        isBlockedRef.current
      ) {
        pointerDownCellRef.current = null;
        return;
      }
      const clicked = pointerDownCellRef.current;
      pointerDownCellRef.current = null;
      updateInspectedTile(clicked.r, clicked.c);

      if (!st.selected) {
        st.selected = clicked;
        sfxSelect();
      } else if (st.selected.r === clicked.r && st.selected.c === clicked.c) {
        st.selected = null;
      } else if (
        Math.abs(st.selected.r - clicked.r) +
          Math.abs(st.selected.c - clicked.c) ===
        1
      ) {
        attemptSwap(st.selected.r, st.selected.c, clicked.r, clicked.c);
      } else {
        st.selected = clicked;
        sfxSelect();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const st = bStateRef.current;
      if (isBlockedRef.current || st.phase !== "IDLE") return;
      if (
        document.activeElement &&
        (document.activeElement.tagName === "INPUT" ||
          document.activeElement.tagName === "TEXTAREA")
      ) {
        return;
      }

      const moveMap: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        w: [-1, 0],
        W: [-1, 0],
        ArrowDown: [1, 0],
        s: [1, 0],
        S: [1, 0],
        ArrowLeft: [0, -1],
        a: [0, -1],
        A: [0, -1],
        ArrowRight: [0, 1],
        d: [0, 1],
        D: [0, 1],
      };

      if (moveMap[e.key]) {
        e.preventDefault();
        st.kbActive = true;
        const [dr, dc] = moveMap[e.key];
        if (st.selected) {
          const nr = st.selected.r + dr;
          const nc = st.selected.c + dc;
          if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
            attemptSwap(st.selected.r, st.selected.c, nr, nc);
          }
        } else {
          st.kbCursor.r = Math.max(
            0,
            Math.min(GRID_SIZE - 1, st.kbCursor.r + dr)
          );
          st.kbCursor.c = Math.max(
            0,
            Math.min(GRID_SIZE - 1, st.kbCursor.c + dc)
          );
          updateInspectedTile(st.kbCursor.r, st.kbCursor.c);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        st.kbActive = true;
        if (
          st.selected &&
          st.selected.r === st.kbCursor.r &&
          st.selected.c === st.kbCursor.c
        ) {
          st.selected = null;
        } else {
          st.selected = { r: st.kbCursor.r, c: st.kbCursor.c };
          updateInspectedTile(st.kbCursor.r, st.kbCursor.c);
          sfxSelect();
        }
      }
    };

    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [attemptSwap, updateInspectedTile]);

  const inspectedVocab =
    inspectedVocabId !== null ? VOCAB_ITEMS[inspectedVocabId] : null;

  return (
    <div className="w-full flex flex-col items-center gap-3.5">
      <div
        ref={stageRef}
        className="evo-board-bezel w-full max-w-[540px] aspect-square relative rounded-[28px] p-3 touch-none"
      >
        {/* Subtle Corner Bioluminescent Genetics Lab Calibration Brackets & Micro-LEDs */}
        <span
          className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 rounded-tl-lg border-t-2 border-l-2 border-cyan-300/75"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 rounded-tr-lg border-t-2 border-r-2 border-emerald-300/75"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 rounded-bl-lg border-b-2 border-l-2 border-emerald-300/75"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 rounded-br-lg border-b-2 border-r-2 border-cyan-300/75"
          aria-hidden="true"
        />
        <span
          className="evo-bezel-led pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-gradient-to-r from-cyan-400 via-emerald-300 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
          aria-hidden="true"
        />

        <div className="evo-board-well w-full h-full rounded-[20px] overflow-hidden p-0.5">
          <canvas
            ref={canvasRef}
            className="w-full h-full block rounded-[18px] cursor-pointer touch-none"
            onPointerLeave={() => {
              bStateRef.current.hovered = null;
            }}
            onPointerDown={(e) => {
              const st = bStateRef.current;
              if (st.phase !== "IDLE" || isBlockedRef.current) return;
              st.kbActive = false;
              ensureAudio();
              const hit = eventToCell(e.clientX, e.clientY);
              if (!hit) return;
              st.hovered = { r: hit.r, c: hit.c };
              pointerDownCellRef.current = { r: hit.r, c: hit.c };
              pointerStartXYRef.current = {
                x: hit.x,
                y: hit.y,
                threshold: hit.cellSize * 0.28,
              };
              dragConsumedRef.current = false;
            }}
            onPointerMove={(e) => {
              const st = bStateRef.current;
              const hit = eventToCell(e.clientX, e.clientY);
              if (hit && st.phase === "IDLE" && !isBlockedRef.current) {
                st.hovered = { r: hit.r, c: hit.c };
                updateInspectedTile(hit.r, hit.c);
              } else {
                st.hovered = null;
              }
              if (
                !pointerDownCellRef.current ||
                !pointerStartXYRef.current ||
                dragConsumedRef.current ||
                st.phase !== "IDLE" ||
                isBlockedRef.current
              ) {
                return;
              }
              const canvas = canvasRef.current;
              if (!canvas) return;
              const rect = canvas.getBoundingClientRect();
              const size = logicalSizeRef.current;
              const x = ((e.clientX - rect.left) / rect.width) * size;
              const y = ((e.clientY - rect.top) / rect.height) * size;
              const dx = x - pointerStartXYRef.current.x;
              const dy = y - pointerStartXYRef.current.y;
              if (Math.hypot(dx, dy) >= pointerStartXYRef.current.threshold) {
                dragConsumedRef.current = true;
                let tr = pointerDownCellRef.current.r;
                let tc = pointerDownCellRef.current.c;
                if (Math.abs(dx) > Math.abs(dy)) {
                  tc += dx > 0 ? 1 : -1;
                } else {
                  tr += dy > 0 ? 1 : -1;
                }
                if (tr >= 0 && tr < GRID_SIZE && tc >= 0 && tc < GRID_SIZE) {
                  attemptSwap(
                    pointerDownCellRef.current.r,
                    pointerDownCellRef.current.c,
                    tr,
                    tc
                  );
                }
                pointerDownCellRef.current = null;
              }
            }}
          />
        </div>
      </div>

      <div className="w-full max-w-[540px] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1">
        <div className="text-xs text-slate-300 min-h-[20px]">
          {inspectedVocab ? (
            <span>
              <span className="font-bold text-white">
                {inspectedVocab.iconDesc}
              </span>
              {inspectedSpecial === "ROW_BLAST" && (
                <span className="text-amber-300 font-bold">
                  {" "}
                  · Row Blaster (4-Match Power!)
                </span>
              )}
              {inspectedSpecial === "BURST_BOMB" && (
                <span className="text-cyan-300 font-bold">
                  {" "}
                  · 3×3 Lab Bomb (5-Match Power!)
                </span>
              )}
              {studyAssist && (
                <span className="text-emerald-300 font-semibold">
                  {" "}
                  · Hint: &ldquo;{inspectedVocab.word[0]}...&rdquo; (
                  {inspectedVocab.syllables} syl)
                </span>
              )}
            </span>
          ) : (
            <span>
              Match 4+ in a row for 2×–4× Multipliers &amp; Screen Flourishes!
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleStudyAssist}
            aria-pressed={studyAssist}
            className={`evo-game-btn ${
              studyAssist ? "evo-game-btn-emerald" : "text-slate-100"
            } inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400`}
            title="Show first-letter & syllable hints when hovering over tiles"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {studyAssist ? "Assist On" : "Study Assist"}
          </button>

          <button
            type="button"
            onClick={handleHint}
            className="evo-game-btn evo-game-btn-amber inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-amber-100 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
            Hint
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="evo-game-btn evo-game-btn-cyan inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-cyan-100 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-300" />
            Shuffle
          </button>
        </div>
      </div>
    </div>
  );
};

function stateHintSafe(pair: [CellCoord, CellCoord] | null): CellCoord[] {
  return pair ? [pair[0], pair[1]] : [];
}
