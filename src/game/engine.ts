import {
  FREE_SPINS_AWARD,
  FREE_SPINS_MIN_SCATTER,
  FREE_SPINS_RETRIGGER,
  LINES_COUNT,
  LINE_PAYS,
  MAX_FREE_SPINS,
  PAYLINES,
  REELS,
  SCATTER_PAYS,
  type LineSymbolId,
  type SymbolId,
} from './constants';

export type Rng = () => number;

/** Барабаны по столбцам: grid[reel][row]. */
export type Grid = SymbolId[][];

export interface Cell {
  readonly reel: number;
  readonly row: number;
}

export interface LineWin {
  readonly line: number;
  readonly symbol: LineSymbolId;
  readonly count: number;
  readonly amount: number;
  readonly cells: readonly Cell[];
}

export interface Evaluation {
  readonly grid: Grid;
  readonly lines: readonly LineWin[];
  readonly lineWin: number;
  readonly scatterCount: number;
  readonly scatterWin: number;
  readonly totalWin: number;
}

export interface FeatureState {
  readonly spinsLeft: number;
  readonly spinsTotal: number;
  readonly stickyWilds: readonly Cell[];
}

export interface SpinOutcome {
  readonly grid: Grid;
  readonly evaluation: Evaluation;
  readonly lineBet: number;
  readonly totalBet: number;
  readonly isFreeSpin: boolean;
  readonly freeSpinsAwarded: number;
  readonly featureBefore: FeatureState | null;
  readonly featureAfter: FeatureState | null;
  readonly totalWin: number;
}

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function createCryptoRng(): Rng {
  const buffer = new Uint32Array(1);
  return () => {
    crypto.getRandomValues(buffer);
    return buffer[0] / 4294967296;
  };
}

export function cellKey(cell: Cell): string {
  return `${cell.reel}:${cell.row}`;
}

export function rollGrid(rng: Rng): Grid {
  return REELS.map((strip) => {
    const start = Math.floor(rng() * strip.length);
    return [0, 1, 2].map((row) => strip[(start + row) % strip.length]);
  });
}

export function applyStickyWilds(grid: Grid, stickyWilds: readonly Cell[]): Grid {
  const next = grid.map((column) => [...column]);
  for (const cell of stickyWilds) {
    next[cell.reel][cell.row] = 'wild';
  }
  return next;
}

export function collectWilds(grid: Grid): Cell[] {
  const cells: Cell[] = [];
  grid.forEach((column, reel) => {
    column.forEach((symbol, row) => {
      if (symbol === 'wild') {
        cells.push({ reel, row });
      }
    });
  });
  return cells;
}

function evaluateLine(grid: Grid, rows: readonly number[], lineBet: number): LineWin | null {
  const cells: Cell[] = rows.map((row, reel) => ({ reel, row }));
  const symbols = cells.map((cell) => grid[cell.reel][cell.row]);
  if (symbols[0] === 'scatter') {
    return null;
  }

  // Wild может платить как отдельный символ или заменять любой символ линии.
  // Выбираем вариант с максимальной выплатой (при равенстве — с большей длиной линии).
  const candidates = new Set<LineSymbolId>(['wild']);
  for (const symbol of symbols) {
    if (symbol !== 'scatter') {
      candidates.add(symbol);
    }
  }

  let best: { symbol: LineSymbolId; count: number; amount: number } | null = null;
  for (const candidate of candidates) {
    let count = 0;
    for (const symbol of symbols) {
      const matches = symbol === candidate || (candidate !== 'wild' && symbol === 'wild');
      if (!matches) {
        break;
      }
      count += 1;
    }
    if (count < 3) {
      continue;
    }
    const amount = LINE_PAYS[candidate][count - 3] * lineBet;
    if (
      best === null ||
      amount > best.amount ||
      (amount === best.amount && count > best.count)
    ) {
      best = { symbol: candidate, count, amount };
    }
  }

  if (best === null) {
    return null;
  }
  return {
    line: 0,
    symbol: best.symbol,
    count: best.count,
    amount: best.amount,
    cells: cells.slice(0, best.count),
  };
}

export function evaluateGrid(grid: Grid, lineBet: number): Evaluation {
  const lines: LineWin[] = [];
  PAYLINES.forEach((rows, lineIndex) => {
    const win = evaluateLine(grid, rows, lineBet);
    if (win !== null) {
      lines.push({ ...win, line: lineIndex });
    }
  });

  let scatterCount = 0;
  grid.forEach((column) => {
    column.forEach((symbol) => {
      if (symbol === 'scatter') {
        scatterCount += 1;
      }
    });
  });

  const lineWin = lines.reduce((sum, win) => sum + win.amount, 0);
  const totalBet = lineBet * LINES_COUNT;
  const scatterWin = (SCATTER_PAYS[scatterCount] ?? 0) * totalBet;

  return {
    grid,
    lines,
    lineWin,
    scatterCount,
    scatterWin,
    totalWin: lineWin + scatterWin,
  };
}

function mergeStickyWilds(previous: readonly Cell[], grid: Grid): Cell[] {
  const merged = new Map<string, Cell>();
  for (const cell of previous) {
    merged.set(cellKey(cell), cell);
  }
  for (const cell of collectWilds(grid)) {
    merged.set(cellKey(cell), cell);
  }
  return [...merged.values()].sort((left, right) =>
    left.reel === right.reel ? left.row - right.row : left.reel - right.reel,
  );
}

export interface SpinOptions {
  readonly rng: Rng;
  readonly lineBet: number;
  readonly feature: FeatureState | null;
  readonly reels?: readonly (readonly SymbolId[])[];
}

function rollFromReels(reels: readonly (readonly SymbolId[])[], rng: Rng): Grid {
  return reels.map((strip) => {
    const start = Math.floor(rng() * strip.length);
    return [0, 1, 2].map((row) => strip[(start + row) % strip.length]);
  });
}

export function spin({ rng, lineBet, feature, reels = REELS }: SpinOptions): SpinOutcome {
  const activeFeature = feature !== null && feature.spinsLeft > 0 ? feature : null;
  const isFreeSpin = activeFeature !== null;
  const totalBet = isFreeSpin ? 0 : lineBet * LINES_COUNT;

  const rolled = rollFromReels(reels, rng);
  const grid = isFreeSpin && activeFeature.stickyWilds.length > 0
    ? applyStickyWilds(rolled, activeFeature.stickyWilds)
    : rolled;

  const evaluation = evaluateGrid(grid, lineBet);
  const scatterTriggered = evaluation.scatterCount >= FREE_SPINS_MIN_SCATTER;
  const freeSpinsAwarded = scatterTriggered
    ? isFreeSpin
      ? FREE_SPINS_RETRIGGER
      : FREE_SPINS_AWARD
    : 0;

  let featureAfter: FeatureState | null = null;

  if (isFreeSpin) {
    const spinsLeft = Math.min(
      activeFeature.spinsLeft - 1 + freeSpinsAwarded,
      MAX_FREE_SPINS,
    );
    if (spinsLeft > 0) {
      featureAfter = {
        spinsLeft,
        spinsTotal: activeFeature.spinsTotal + freeSpinsAwarded,
        stickyWilds: mergeStickyWilds(activeFeature.stickyWilds, grid),
      };
    }
  } else if (scatterTriggered) {
    featureAfter = {
      spinsLeft: FREE_SPINS_AWARD,
      spinsTotal: FREE_SPINS_AWARD,
      stickyWilds: [],
    };
  }

  return {
    grid,
    evaluation,
    lineBet,
    totalBet,
    isFreeSpin,
    freeSpinsAwarded,
    featureBefore: activeFeature,
    featureAfter,
    totalWin: evaluation.totalWin,
  };
}
