import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BET_LEVELS,
  DEFAULT_BET_INDEX,
  STORAGE_KEY,
  START_BALANCE,
  totalBetFor,
  winTierFor,
  type WinTier,
} from './constants';
import {
  createCryptoRng,
  spin,
  type FeatureState,
  type Grid,
  type Rng,
  type SpinOutcome,
} from './engine';
import { playSound, type SoundName } from './sfx';

export type Phase = 'idle' | 'spinning' | 'win';

const SPIN_MS = 1200;
const RESULT_MS = 1200;
const BONUS_RESULT_MS = 1900;
const FREE_SPIN_GAP_MS = 600;

const WIN_SOUNDS: Record<WinTier, SoundName> = {
  win: 'win',
  big: 'bigWin',
  mega: 'megaWin',
  legendary: 'legendaryWin',
};

const IDLE_GRID: Grid = [
  ['skull', 'candle', 'raven'],
  ['bone', 'ghost', 'skull'],
  ['candle', 'vampire', 'raven'],
  ['raven', 'bone', 'skull'],
  ['lich', 'candle', 'dragon'],
];

interface PersistedState {
  balance: number;
  betIndex: number;
  muted: boolean;
}

function defaultPersisted(): PersistedState {
  return { balance: START_BALANCE, betIndex: DEFAULT_BET_INDEX, muted: false };
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return defaultPersisted();
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return defaultPersisted();
    }
    const record = parsed as Record<string, unknown>;
    const balance =
      typeof record.balance === 'number' && Number.isFinite(record.balance) && record.balance >= 0
        ? Math.floor(record.balance)
        : START_BALANCE;
    const betIndex =
      typeof record.betIndex === 'number' &&
      Number.isInteger(record.betIndex) &&
      record.betIndex >= 0 &&
      record.betIndex < BET_LEVELS.length
        ? record.betIndex
        : DEFAULT_BET_INDEX;
    const muted = record.muted === true;
    return { balance, betIndex, muted };
  } catch {
    return defaultPersisted();
  }
}

interface TimerHandle {
  readonly id: number;
  readonly resolve: () => void;
}

export function useSlots() {
  const initialRef = useRef<PersistedState | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadPersisted();
  }
  const initial = initialRef.current;

  const [balance, setBalance] = useState(initial.balance);
  const balanceRef = useRef(initial.balance);
  const [betIndex, setBetIndex] = useState(initial.betIndex);
  const betIndexRef = useRef(initial.betIndex);
  const [muted, setMuted] = useState(initial.muted);
  const mutedRef = useRef(initial.muted);

  const [grid, setGrid] = useState<Grid>(IDLE_GRID);
  const [phase, setPhase] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');
  const [outcome, setOutcome] = useState<SpinOutcome | null>(null);
  const [feature, setFeature] = useState<FeatureState | null>(null);
  const featureRef = useRef<FeatureState | null>(null);
  const [lastWin, setLastWin] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const timerRef = useRef<TimerHandle | null>(null);
  const rngRef = useRef<Rng | null>(null);

  const setBalanceSync = useCallback((next: number) => {
    balanceRef.current = next;
    setBalance(next);
  }, []);

  const setFeatureSync = useCallback((next: FeatureState | null) => {
    featureRef.current = next;
    setFeature(next);
  }, []);

  const setPhaseSync = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const sound = useCallback((name: SoundName) => {
    if (!mutedRef.current) {
      playSound(name);
    }
  }, []);

  const wait = useCallback(
    (ms: number): Promise<void> =>
      new Promise((resolve) => {
        const id = window.setTimeout(() => {
          if (timerRef.current?.id === id) {
            timerRef.current = null;
          }
          resolve();
        }, ms);
        timerRef.current = { id, resolve };
      }),
    [],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const handle = timerRef.current;
      if (handle !== null) {
        window.clearTimeout(handle.id);
        timerRef.current = null;
        handle.resolve();
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ balance, betIndex, muted }));
    } catch {
      // Хранилище может быть недоступно (приватный режим) — игра продолжает работать без сохранения.
    }
  }, [balance, betIndex, muted]);

  const runSpinRef = useRef<() => Promise<void>>(async () => {});

  const runSpin = useCallback(async (): Promise<void> => {
    if (busyRef.current || !mountedRef.current) {
      return;
    }

    const featureNow = featureRef.current;
    const isFree = featureNow !== null;
    const lineBet = BET_LEVELS[betIndexRef.current];
    const cost = totalBetFor(lineBet);

    if (!isFree && balanceRef.current < cost) {
      setMessage('Недостаточно фишек');
      sound('noFunds');
      return;
    }

    busyRef.current = true;
    if (rngRef.current === null) {
      rngRef.current = createCryptoRng();
    }

    const spinOutcome = spin({ rng: rngRef.current, lineBet, feature: featureNow });

    if (!isFree) {
      setBalanceSync(balanceRef.current - cost);
    }

    setOutcome(null);
    setLastWin(0);
    setMessage(null);
    setPhaseSync('spinning');
    sound('spin');

    await wait(SPIN_MS);
    if (!mountedRef.current) {
      busyRef.current = false;
      return;
    }

    setGrid(spinOutcome.grid);
    setOutcome(spinOutcome);
    setLastWin(spinOutcome.totalWin);
    if (spinOutcome.totalWin > 0) {
      setBalanceSync(balanceRef.current + spinOutcome.totalWin);
    }

    const featureBefore = spinOutcome.featureBefore;
    const featureAfter = spinOutcome.featureAfter;
    setFeatureSync(featureAfter);
    setPhaseSync('win');
    sound('reelStops');

    const gridHasWild = spinOutcome.grid.some((column) => column.includes('wild'));
    const referenceBet = totalBetFor(lineBet);
    const winRatio = spinOutcome.totalWin / referenceBet;
    const winSound = WIN_SOUNDS[winTierFor(winRatio)];
    const featureEnded =
      featureBefore !== null && featureAfter === null && spinOutcome.freeSpinsAwarded === 0;
    const newStickyWild =
      spinOutcome.isFreeSpin &&
      featureBefore !== null &&
      featureAfter !== null &&
      featureAfter.stickyWilds.length > featureBefore.stickyWilds.length;

    if (spinOutcome.freeSpinsAwarded > 0) {
      setMessage(
        isFree
          ? `Ретриггер! +${spinOutcome.freeSpinsAwarded} фриспинов`
          : `Книга мёртвых! ${spinOutcome.freeSpinsAwarded} фриспинов`,
      );
      sound(isFree ? 'retrigger' : 'freeSpins');
    } else if (featureEnded) {
      setMessage('Фриспины завершены');
      sound(spinOutcome.totalWin > 0 ? winSound : 'featureEnd');
    } else if (spinOutcome.evaluation.scatterCount >= 2) {
      sound('scatter');
    } else if (spinOutcome.totalWin > 0) {
      sound(winSound);
    } else if (spinOutcome.isFreeSpin && gridHasWild) {
      sound(newStickyWild ? 'stickyWild' : 'curse');
    }

    const isBonusMoment =
      spinOutcome.freeSpinsAwarded > 0 || (featureBefore === null && featureAfter !== null);
    const baseResultMs = isBonusMoment ? BONUS_RESULT_MS : RESULT_MS;
    const winExtraMs =
      spinOutcome.totalWin > 0
        ? Math.min(1000, Math.round(Math.log10(spinOutcome.totalWin + 1) * 220))
        : 0;

    await wait(baseResultMs + winExtraMs);
    if (!mountedRef.current) {
      busyRef.current = false;
      return;
    }

    setPhaseSync('idle');
    busyRef.current = false;

    if (featureRef.current !== null) {
      await wait(FREE_SPIN_GAP_MS);
      if (!mountedRef.current) {
        return;
      }
      void runSpinRef.current();
    }
  }, [setBalanceSync, setFeatureSync, setPhaseSync, sound, wait]);

  useEffect(() => {
    runSpinRef.current = runSpin;
  }, [runSpin]);

  const spinNow = useCallback(() => {
    if (busyRef.current || featureRef.current !== null) {
      return;
    }
    setMessage(null);
    void runSpin();
  }, [runSpin]);

  const changeBet = useCallback(
    (direction: -1 | 1) => {
      if (phaseRef.current !== 'idle' || busyRef.current || featureRef.current !== null) {
        return;
      }
      const nextIndex = Math.min(
        BET_LEVELS.length - 1,
        Math.max(0, betIndexRef.current + direction),
      );
      if (nextIndex === betIndexRef.current) {
        return;
      }
      if (totalBetFor(BET_LEVELS[nextIndex]) > balanceRef.current) {
        setMessage('Недостаточно фишек для такой ставки');
        sound('noFunds');
        return;
      }
      betIndexRef.current = nextIndex;
      setBetIndex(nextIndex);
      sound('click');
    },
    [sound],
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (!next) {
      playSound('click');
    }
  }, []);

  const resetBalance = useCallback(() => {
    if (phaseRef.current !== 'idle' || busyRef.current || featureRef.current !== null) {
      return;
    }
    setBalanceSync(START_BALANCE);
    setFeatureSync(null);
    setOutcome(null);
    setLastWin(0);
    setGrid(IDLE_GRID);
    setMessage('Баланс восстановлен');
    sound('click');
  }, [setBalanceSync, setFeatureSync, sound]);

  const lineBet = BET_LEVELS[betIndex];
  const totalBet = totalBetFor(lineBet);
  const isIdle = phase === 'idle' && !busyRef.current;
  const canSpin = isIdle && feature === null && balance >= totalBet;
  const canChangeBet = isIdle && feature === null;
  const canReset = isIdle && feature === null;

  return {
    balance,
    betIndex,
    lineBet,
    totalBet,
    grid,
    phase,
    outcome,
    feature,
    lastWin,
    message,
    muted,
    canSpin,
    canChangeBet,
    canReset,
    spin: spinNow,
    changeBet,
    toggleMute,
    resetBalance,
  };
}

export type SlotsController = ReturnType<typeof useSlots>;
