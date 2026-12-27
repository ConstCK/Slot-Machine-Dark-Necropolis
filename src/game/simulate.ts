import {
  BET_LEVELS,
  DEFAULT_BET_INDEX,
  LINE_PAYS,
  LINES_COUNT,
  SCATTER_PAYS,
  SYMBOL_META,
  totalBetFor,
  type LineSymbolId,
} from './constants';
import { createRng, spin, type FeatureState } from './engine';

declare const process: {
  readonly argv: readonly string[];
  readonly stdout: { write(text: string): void };
};

interface SimulationStats {
  baseSpins: number;
  freeSpins: number;
  features: number;
  retriggers: number;
  totalBet: number;
  baseLineWin: number;
  baseScatterWin: number;
  featureWin: number;
  featureScatterWin: number;
  lineBySymbol: Record<LineSymbolId, number>;
  hitBaseSpins: number;
  winAtLeast: Record<string, number>;
  maxWinMultiplier: number;
}

function parseSpinsArg(defaultValue: number): number {
  const prefix = '--spins=';
  const arg = process.argv.slice(2).find((item) => item.startsWith(prefix));
  if (arg === undefined) {
    return defaultValue;
  }
  const parsed = Number(arg.slice(prefix.length));
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : defaultValue;
}

export function simulate(spins: number, seed = 20261227, lineBet = BET_LEVELS[DEFAULT_BET_INDEX]): SimulationStats {
  const rng = createRng(seed);
  const totalBet = totalBetFor(lineBet);
  const lineBySymbol = Object.fromEntries(
    (Object.keys(LINE_PAYS) as LineSymbolId[]).map((id) => [id, 0]),
  ) as Record<LineSymbolId, number>;
  const stats: SimulationStats = {
    baseSpins: 0,
    freeSpins: 0,
    features: 0,
    retriggers: 0,
    totalBet: 0,
    baseLineWin: 0,
    baseScatterWin: 0,
    featureWin: 0,
    featureScatterWin: 0,
    lineBySymbol,
    hitBaseSpins: 0,
    winAtLeast: { '1x': 0, '5x': 0, '10x': 0, '50x': 0, '100x': 0 },
    maxWinMultiplier: 0,
  };

  for (let index = 0; index < spins; index += 1) {
    stats.baseSpins += 1;
    stats.totalBet += totalBet;

    const base = spin({ rng, lineBet, feature: null });
    stats.baseLineWin += base.evaluation.lineWin;
    stats.baseScatterWin += base.evaluation.scatterWin;
    for (const win of base.evaluation.lines) {
      stats.lineBySymbol[win.symbol] += win.amount;
    }

    let roundWin = base.totalWin;
    let feature: FeatureState | null = base.featureAfter;
    if (feature !== null) {
      stats.features += 1;
      while (feature !== null) {
        const free = spin({ rng, lineBet, feature });
        stats.freeSpins += 1;
        stats.featureWin += free.totalWin;
        stats.featureScatterWin += free.evaluation.scatterWin;
        for (const win of free.evaluation.lines) {
          stats.lineBySymbol[win.symbol] += win.amount;
        }
        roundWin += free.totalWin;
        if (free.freeSpinsAwarded > 0) {
          stats.retriggers += 1;
        }
        feature = free.featureAfter;
      }
    }

    if (roundWin > 0) {
      stats.hitBaseSpins += 1;
    }
    const multiplier = roundWin / totalBet;
    if (multiplier >= 1) stats.winAtLeast['1x'] += 1;
    if (multiplier >= 5) stats.winAtLeast['5x'] += 1;
    if (multiplier >= 10) stats.winAtLeast['10x'] += 1;
    if (multiplier >= 50) stats.winAtLeast['50x'] += 1;
    if (multiplier >= 100) stats.winAtLeast['100x'] += 1;
    if (multiplier > stats.maxWinMultiplier) {
      stats.maxWinMultiplier = multiplier;
    }
  }

  return stats;
}

function percent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

function report(stats: SimulationStats, totalBetPerSpin: number): void {
  const totalReturn = stats.baseLineWin + stats.baseScatterWin + stats.featureWin;
  const rtp = totalReturn / stats.totalBet;
  const featureLineWin = stats.featureWin - stats.featureScatterWin;
  const lines: string[] = [
    `Спинов (базовых):        ${stats.baseSpins.toLocaleString('ru-RU')}`,
    `Фриспинов:               ${stats.freeSpins.toLocaleString('ru-RU')}`,
    `Фич запущено:            ${stats.features.toLocaleString('ru-RU')} (1 на ${(stats.baseSpins / Math.max(1, stats.features)).toFixed(1)} спинов)`,
    `Ретриггеров:             ${stats.retriggers.toLocaleString('ru-RU')}`,
    '',
    `RTP:                     ${percent(rtp)}`,
    `  линии (база):          ${percent(stats.baseLineWin / stats.totalBet)}`,
    `  scatter (база):        ${percent(stats.baseScatterWin / stats.totalBet)}`,
    `  фриспины:              ${percent(stats.featureWin / stats.totalBet)}`,
    `  из них линии:          ${percent(featureLineWin / stats.totalBet)}`,
    `  из них scatter:        ${percent(stats.featureScatterWin / stats.totalBet)}`,
    '',
    `Частота выигрыша:        ${percent(stats.hitBaseSpins / stats.baseSpins)}`,
    `Средний выигрыш фичи:    ${(stats.featureWin / Math.max(1, stats.features) / totalBetPerSpin).toFixed(2)}x ставки`,
    `Максимальный выигрыш:    ${stats.maxWinMultiplier.toFixed(1)}x ставки`,
    `P(>=1x):                 ${percent(stats.winAtLeast['1x'] / stats.baseSpins)}`,
    `P(>=5x):                 ${percent(stats.winAtLeast['5x'] / stats.baseSpins)}`,
    `P(>=10x):                ${percent(stats.winAtLeast['10x'] / stats.baseSpins)}`,
    `P(>=50x):                ${percent(stats.winAtLeast['50x'] / stats.baseSpins)}`,
    `P(>=100x):               ${percent(stats.winAtLeast['100x'] / stats.baseSpins)}`,
    '',
    'Вклад линий по символам (в % от оборота):',
  ];

  (Object.keys(stats.lineBySymbol) as LineSymbolId[]).forEach((id) => {
    lines.push(
      `  ${SYMBOL_META[id].name.padEnd(18)} ${percent(stats.lineBySymbol[id] / stats.totalBet)}`,
    );
  });
  lines.push('', `Scatter pays: ${JSON.stringify(SCATTER_PAYS)}, линий: ${LINES_COUNT}`);

  process.stdout.write(`${lines.join('\n')}\n`);
}

const spins = parseSpinsArg(1_000_000);
const startedAt = Date.now();
const stats = simulate(spins);
report(stats, totalBetFor(BET_LEVELS[DEFAULT_BET_INDEX]));
process.stdout.write(`Расчёт занял ${((Date.now() - startedAt) / 1000).toFixed(1)} с\n`);
