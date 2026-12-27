import { describe, expect, it } from 'vitest';
import {
  FREE_SPINS_AWARD,
  FREE_SPINS_RETRIGGER,
  LINES_COUNT,
  LINE_PAYS,
  PAYLINES,
  type SymbolId,
} from './constants';
import {
  applyStickyWilds,
  collectWilds,
  createRng,
  evaluateGrid,
  spin,
  type FeatureState,
  type Grid,
  type Rng,
} from './engine';

/** Верхний и нижний ряды из scatter: любая линия, кроме средней, обрывается на первом барабане. */
const SCATTER_ROW: SymbolId[] = ['scatter', 'scatter', 'scatter', 'scatter', 'scatter'];

function gridFromRows(rows: readonly SymbolId[][]): Grid {
  return [0, 1, 2, 3, 4].map((reel) => [rows[0][reel], rows[1][reel], rows[2][reel]]);
}

/** Барабаны длиной 3: при rng() === 0 всегда выпадает вся лента целиком. */
function fixedReels(reels: readonly SymbolId[][]): readonly (readonly SymbolId[])[] {
  return reels;
}

const zeroRng: Rng = () => 0;

describe('evaluateGrid', () => {
  it('начисляет выплату за 3 старших символа на линии', () => {
    const grid = gridFromRows([
      SCATTER_ROW,
      ['dragon', 'dragon', 'dragon', 'candle', 'candle'],
      SCATTER_ROW,
    ]);
    const evaluation = evaluateGrid(grid, 2);

    expect(evaluation.lines).toHaveLength(1);
    expect(evaluation.lines[0]).toMatchObject({
      line: 0,
      symbol: 'dragon',
      count: 3,
      amount: LINE_PAYS.dragon[0] * 2,
    });
    expect(evaluation.lines[0].cells).toEqual([
      { reel: 0, row: 1 },
      { reel: 1, row: 1 },
      { reel: 2, row: 1 },
    ]);
    expect(evaluation.totalWin).toBe(LINE_PAYS.dragon[0] * 2);
  });

  it('wild заменяет символ и продлевает линию', () => {
    const grid = gridFromRows([
      SCATTER_ROW,
      ['wild', 'raven', 'raven', 'raven', 'skull'],
      SCATTER_ROW,
    ]);
    const evaluation = evaluateGrid(grid, 1);

    expect(evaluation.lines).toHaveLength(1);
    expect(evaluation.lines[0]).toMatchObject({
      line: 0,
      symbol: 'raven',
      count: 4,
      amount: LINE_PAYS.raven[1],
    });
  });

  it('линия только из wild платит по таблице wild', () => {
    const grid = gridFromRows([
      SCATTER_ROW,
      ['wild', 'wild', 'wild', 'candle', 'candle'],
      SCATTER_ROW,
    ]);
    const evaluation = evaluateGrid(grid, 1);

    expect(evaluation.lines).toHaveLength(1);
    expect(evaluation.lines[0]).toMatchObject({
      symbol: 'wild',
      count: 3,
      amount: LINE_PAYS.wild[0],
    });
  });

  it('scatter не участвует в линиях, но платит по общей ставке', () => {
    const grid = gridFromRows([
      ['scatter', 'candle', 'scatter', 'candle', 'scatter'],
      ['candle', 'raven', 'skull', 'bone', 'raven'],
      ['bone', 'skull', 'raven', 'candle', 'candle'],
    ]);
    const evaluation = evaluateGrid(grid, 1);

    expect(evaluation.scatterCount).toBe(3);
    expect(evaluation.lines).toHaveLength(0);
    expect(evaluation.scatterWin).toBe(2 * LINES_COUNT);
    expect(evaluation.totalWin).toBe(2 * LINES_COUNT);
  });

  it('суммирует выигрыши по нескольким линиям', () => {
    const grid = gridFromRows([
      ['skull', 'skull', 'skull', 'skull', 'bone'],
      ['candle', 'candle', 'candle', 'candle', 'raven'],
      ['bone', 'skull', 'raven', 'candle', 'candle'],
    ]);
    const evaluation = evaluateGrid(grid, 1);
    const expected = LINE_PAYS.skull[1] + LINE_PAYS.candle[1];

    expect(evaluation.lineWin).toBe(expected);
  });
});

describe('spin и фриспины', () => {
  it('3 scatter в базовом спине запускают 10 фриспинов и платят scatter', () => {
    const reels = fixedReels([
      ['scatter', 'candle', 'candle'],
      ['scatter', 'candle', 'candle'],
      ['scatter', 'candle', 'candle'],
      ['candle', 'candle', 'candle'],
      ['candle', 'candle', 'candle'],
    ]);
    const outcome = spin({ rng: zeroRng, lineBet: 1, feature: null, reels });

    expect(outcome.isFreeSpin).toBe(false);
    expect(outcome.totalBet).toBe(LINES_COUNT);
    expect(outcome.evaluation.scatterCount).toBe(3);
    expect(outcome.evaluation.scatterWin).toBe(2 * LINES_COUNT);
    expect(outcome.freeSpinsAwarded).toBe(FREE_SPINS_AWARD);
    expect(outcome.featureAfter).toEqual({
      spinsLeft: FREE_SPINS_AWARD,
      spinsTotal: FREE_SPINS_AWARD,
      stickyWilds: [],
    });
  });

  it('без 3 scatter фриспины не запускаются', () => {
    const reels = fixedReels([
      ['candle', 'raven', 'skull'],
      ['candle', 'raven', 'skull'],
      ['candle', 'raven', 'skull'],
      ['bone', 'ghost', 'vampire'],
      ['bone', 'ghost', 'vampire'],
    ]);
    const outcome = spin({ rng: zeroRng, lineBet: 1, feature: null, reels });

    expect(outcome.evaluation.scatterCount).toBe(0);
    expect(outcome.freeSpinsAwarded).toBe(0);
    expect(outcome.featureAfter).toBeNull();
  });

  it('wild из фриспина становится липким и остаётся на следующем спине', () => {
    const feature: FeatureState = { spinsLeft: 2, spinsTotal: 10, stickyWilds: [] };
    const reelsWithWild = fixedReels([
      ['candle', 'wild', 'candle'],
      ['candle', 'candle', 'candle'],
      ['candle', 'candle', 'candle'],
      ['candle', 'candle', 'candle'],
      ['candle', 'candle', 'candle'],
    ]);
    const first = spin({ rng: zeroRng, lineBet: 1, feature, reels: reelsWithWild });

    expect(first.isFreeSpin).toBe(true);
    expect(first.totalBet).toBe(0);
    expect(first.grid[0][1]).toBe('wild');
    expect(first.featureAfter).not.toBeNull();
    expect(first.featureAfter?.spinsLeft).toBe(1);
    expect(first.featureAfter?.stickyWilds).toEqual([{ reel: 0, row: 1 }]);

    const reelsWithoutWild = fixedReels([
      ['raven', 'raven', 'raven'],
      ['raven', 'raven', 'raven'],
      ['raven', 'raven', 'raven'],
      ['raven', 'raven', 'raven'],
      ['raven', 'raven', 'raven'],
    ]);
    const second = spin({
      rng: zeroRng,
      lineBet: 1,
      feature: first.featureAfter,
      reels: reelsWithoutWild,
    });

    expect(second.grid[0][1]).toBe('wild');
    expect(second.featureAfter).toBeNull();
    const middleLine = second.evaluation.lines.find((win) => win.line === 0);
    expect(middleLine).toMatchObject({
      symbol: 'raven',
      count: 5,
      amount: LINE_PAYS.raven[2],
    });
  });

  it('3 scatter во фриспине добавляют 5 спинов', () => {
    const feature: FeatureState = {
      spinsLeft: 1,
      spinsTotal: 10,
      stickyWilds: [{ reel: 4, row: 0 }],
    };
    const reels = fixedReels([
      ['scatter', 'candle', 'candle'],
      ['scatter', 'candle', 'candle'],
      ['scatter', 'candle', 'candle'],
      ['bone', 'skull', 'raven'],
      ['bone', 'skull', 'raven'],
    ]);
    const outcome = spin({ rng: zeroRng, lineBet: 1, feature, reels });

    expect(outcome.isFreeSpin).toBe(true);
    expect(outcome.freeSpinsAwarded).toBe(FREE_SPINS_RETRIGGER);
    expect(outcome.featureAfter).not.toBeNull();
    expect(outcome.featureAfter?.spinsLeft).toBe(FREE_SPINS_RETRIGGER);
    expect(outcome.featureAfter?.spinsTotal).toBe(15);
    expect(outcome.featureAfter?.stickyWilds).toContainEqual({ reel: 4, row: 0 });
  });

  it('applyStickyWilds не мутирует исходную сетку', () => {
    const grid = gridFromRows([
      ['candle', 'raven', 'skull', 'bone', 'candle'],
      ['bone', 'skull', 'raven', 'candle', 'raven'],
      ['candle', 'raven', 'skull', 'bone', 'candle'],
    ]);
    const snapshot = grid.map((column) => [...column]);
    const patched = applyStickyWilds(grid, [{ reel: 0, row: 0 }]);

    expect(grid).toEqual(snapshot);
    expect(patched[0][0]).toBe('wild');
  });
});

describe('математика', () => {
  it('линии в PAYLINES состоят из 5 рядов и описывают 10 линий', () => {
    expect(LINES_COUNT).toBe(10);
    expect(PAYLINES).toHaveLength(10);
    for (const line of PAYLINES) {
      expect(line).toHaveLength(5);
      for (const row of line) {
        expect([0, 1, 2]).toContain(row);
      }
    }
  });

  it('симуляция на фиксированном seed даёт RTP в диапазоне 93–98%', () => {
    const rng = createRng(20261227);
    const lineBet = 1;
    const totalBet = lineBet * LINES_COUNT;
    const spins = 400_000;
    let returned = 0;

    for (let index = 0; index < spins; index += 1) {
      const base = spin({ rng, lineBet, feature: null });
      returned += base.totalWin;
      let feature = base.featureAfter;
      while (feature !== null) {
        const free = spin({ rng, lineBet, feature });
        returned += free.totalWin;
        feature = free.featureAfter;
      }
    }

    const rtp = returned / (spins * totalBet);
    expect(rtp).toBeGreaterThan(0.93);
    expect(rtp).toBeLessThan(0.98);
  });

  it('collectWilds находит все wild на сетке', () => {
    const grid = gridFromRows([
      ['wild', 'candle', 'raven', 'bone', 'ghost'],
      ['bone', 'ghost', 'skull', 'candle', 'vampire'],
      ['candle', 'vampire', 'skull', 'raven', 'wild'],
    ]);

    expect(collectWilds(grid)).toEqual([
      { reel: 0, row: 0 },
      { reel: 4, row: 2 },
    ]);
  });
});
