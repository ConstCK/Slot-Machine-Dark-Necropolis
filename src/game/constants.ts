export type SymbolId =
  | 'candle'
  | 'raven'
  | 'skull'
  | 'bone'
  | 'ghost'
  | 'vampire'
  | 'lich'
  | 'dragon'
  | 'wild'
  | 'scatter';

export type LineSymbolId = Exclude<SymbolId, 'scatter'>;

export type SymbolTier = 'low' | 'high' | 'wild' | 'scatter';

export interface SymbolMeta {
  readonly id: SymbolId;
  readonly name: string;
  readonly tier: SymbolTier;
}

export const SYMBOL_ORDER: readonly SymbolId[] = [
  'candle',
  'raven',
  'skull',
  'bone',
  'ghost',
  'vampire',
  'lich',
  'dragon',
  'wild',
  'scatter',
];

export const SYMBOL_META: Record<SymbolId, SymbolMeta> = {
  candle: { id: 'candle', name: 'Свеча', tier: 'low' },
  raven: { id: 'raven', name: 'Ворон', tier: 'low' },
  skull: { id: 'skull', name: 'Череп', tier: 'low' },
  bone: { id: 'bone', name: 'Кость', tier: 'low' },
  ghost: { id: 'ghost', name: 'Призрак', tier: 'high' },
  vampire: { id: 'vampire', name: 'Вампир', tier: 'high' },
  lich: { id: 'lich', name: 'Лич', tier: 'high' },
  dragon: { id: 'dragon', name: 'Костяной дракон', tier: 'high' },
  wild: { id: 'wild', name: 'Проклятая корона', tier: 'wild' },
  scatter: { id: 'scatter', name: 'Книга мёртвых', tier: 'scatter' },
};

/** Выплаты за линию в множителях ставки на линию: [3 символа, 4 символа, 5 символов]. */
export const LINE_PAYS: Record<LineSymbolId, readonly [number, number, number]> = {
  candle: [8, 20, 60],
  raven: [11, 27, 85],
  skull: [13, 43, 110],
  bone: [15, 50, 150],
  ghost: [27, 108, 320],
  vampire: [43, 172, 535],
  lich: [65, 270, 1080],
  dragon: [135, 650, 2700],
  wild: [100, 600, 4300],
};

/** Выплаты за Scatter в множителях общей ставки. */
export const SCATTER_PAYS: Readonly<Record<number, number>> = {
  3: 2,
  4: 10,
  5: 50,
};

export const REELS_COUNT = 5;
export const ROWS_COUNT = 3;
export const LINES_COUNT = 10;

/** Номера рядов (0 — верхний, 2 — нижний) для каждой из 10 линий. */
export const PAYLINES: readonly (readonly number[])[] = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 0, 0],
  [2, 2, 1, 2, 2],
  [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2],
  [1, 0, 1, 0, 1],
];

/** Вес каждого символа на барабане (сколько раз встречается в ленте). */
const REEL_WEIGHTS: readonly Record<SymbolId, number>[] = [
  { candle: 9, raven: 8, skull: 7, bone: 7, ghost: 5, vampire: 4, lich: 3, dragon: 2, wild: 1, scatter: 2 },
  { candle: 10, raven: 8, skull: 7, bone: 7, ghost: 5, vampire: 4, lich: 3, dragon: 2, wild: 1, scatter: 1 },
  { candle: 9, raven: 8, skull: 7, bone: 7, ghost: 5, vampire: 4, lich: 3, dragon: 2, wild: 1, scatter: 1 },
  { candle: 10, raven: 8, skull: 7, bone: 7, ghost: 5, vampire: 4, lich: 3, dragon: 2, wild: 1, scatter: 1 },
  { candle: 9, raven: 8, skull: 7, bone: 7, ghost: 5, vampire: 4, lich: 3, dragon: 2, wild: 1, scatter: 2 },
];

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Детерминированно перемешивает ленту, чтобы одинаковые символы не стояли подряд. */
function buildStrip(weights: Record<SymbolId, number>, seed: number): SymbolId[] {
  const strip: SymbolId[] = [];
  for (const id of SYMBOL_ORDER) {
    for (let index = 0; index < (weights[id] ?? 0); index += 1) {
      strip.push(id);
    }
  }
  const random = mulberry32(seed);
  for (let index = strip.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [strip[index], strip[swapIndex]] = [strip[swapIndex], strip[index]];
  }
  return strip;
}

export const REELS: readonly (readonly SymbolId[])[] = REEL_WEIGHTS.map((weights, index) =>
  buildStrip(weights, 0x9e3779b9 + index * 7919),
);

/** Ставка на линию. Общая ставка = ставка на линию × 10 линий. */
export const BET_LEVELS: readonly number[] = [1, 2, 3, 5, 10];
export const DEFAULT_BET_INDEX = 0;
export const START_BALANCE = 1000;
export const FREE_SPINS_AWARD = 10;
export const FREE_SPINS_RETRIGGER = 5;
export const FREE_SPINS_MIN_SCATTER = 3;
export const MAX_FREE_SPINS = 60;
export const STORAGE_KEY = 'dark-necropolis:v1';

export function totalBetFor(lineBet: number): number {
  return lineBet * LINES_COUNT;
}

/** Ступени выигрыша по отношению выигрыша к общей ставке. */
export type WinTier = 'win' | 'big' | 'mega' | 'legendary';

export const BIG_WIN_MULTIPLIER = 20;
export const MEGA_WIN_MULTIPLIER = 50;
export const LEGENDARY_WIN_MULTIPLIER = 150;

export function winTierFor(ratio: number): WinTier {
  if (ratio >= LEGENDARY_WIN_MULTIPLIER) {
    return 'legendary';
  }
  if (ratio >= MEGA_WIN_MULTIPLIER) {
    return 'mega';
  }
  if (ratio >= BIG_WIN_MULTIPLIER) {
    return 'big';
  }
  return 'win';
}
