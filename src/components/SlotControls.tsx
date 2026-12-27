import type { ReactElement } from 'react';
import { BET_LEVELS } from '../game/constants';
import type { Phase } from '../game/useSlots';

interface SlotControlsProps {
  readonly balance: number;
  readonly betIndex: number;
  readonly lineBet: number;
  readonly totalBet: number;
  readonly lastWin: number;
  readonly phase: Phase;
  readonly isFree: boolean;
  readonly muted: boolean;
  readonly canSpin: boolean;
  readonly canChangeBet: boolean;
  readonly canReset: boolean;
  readonly onSpin: () => void;
  readonly onBetChange: (direction: -1 | 1) => void;
  readonly onToggleMute: () => void;
  readonly onReset: () => void;
}

export default function SlotControls({
  balance,
  betIndex,
  lineBet,
  totalBet,
  lastWin,
  phase,
  isFree,
  muted,
  canSpin,
  canChangeBet,
  canReset,
  onSpin,
  onBetChange,
  onToggleMute,
  onReset,
}: SlotControlsProps): ReactElement {
  const spinLabel =
    phase === 'spinning'
      ? isFree
        ? 'Фриспин…'
        : 'Вращение…'
      : isFree
        ? 'Фриспин'
        : 'Вращать';

  return (
    <section className="panel" aria-label="Панель управления">
      <div className="panel__stats">
        <div className="stat">
          <span className="stat__label">Баланс</span>
          <span className="stat__value stat__value--gold">{balance}</span>
        </div>
        <div className="stat stat--bet">
          <span className="stat__label">Ставка</span>
          <div className="bet">
            <button
              type="button"
              className="bet__btn"
              onClick={() => onBetChange(-1)}
              disabled={!canChangeBet || betIndex === 0}
              aria-label="Уменьшить ставку"
            >
              −
            </button>
            <span className="stat__value">{totalBet}</span>
            <button
              type="button"
              className="bet__btn"
              onClick={() => onBetChange(1)}
              disabled={!canChangeBet || betIndex === BET_LEVELS.length - 1}
              aria-label="Увеличить ставку"
            >
              +
            </button>
          </div>
          <span className="stat__hint">на линию {lineBet} · 10 линий</span>
        </div>
        <div className="stat">
          <span className="stat__label">Последний выигрыш</span>
          <span className="stat__value stat__value--win">
            {phase === 'spinning' ? '…' : lastWin}
          </span>
        </div>
      </div>
      <div className="panel__actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={onSpin}
          disabled={!canSpin}
        >
          {spinLabel}
        </button>
        <button type="button" className="btn" onClick={onToggleMute}>
          {muted ? 'Звук: выкл' : 'Звук: вкл'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onReset} disabled={!canReset}>
          Сброс
        </button>
      </div>
    </section>
  );
}
