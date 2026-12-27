import type { ReactElement } from 'react';
import { totalBetFor, winTierFor, type WinTier } from '../game/constants';
import type { FeatureState, SpinOutcome } from '../game/engine';
import type { Phase } from '../game/useSlots';

const WIN_LABELS: Record<WinTier, string> = {
  win: 'Выигрыш',
  big: 'Крупный выигрыш',
  mega: 'Мега-выигрыш',
  legendary: 'Легендарный выигрыш',
};

interface BannerProps {
  readonly message: string | null;
  readonly lastWin: number;
  readonly phase: Phase;
  readonly outcome: SpinOutcome | null;
  readonly feature: FeatureState | null;
}

export default function Banner({
  message,
  lastWin,
  phase,
  outcome,
  feature,
}: BannerProps): ReactElement {
  const referenceBet = outcome === null ? 0 : totalBetFor(outcome.lineBet);
  const winTier: WinTier = referenceBet > 0 ? winTierFor(lastWin / referenceBet) : 'win';
  const showHint = feature === null && message === null;

  return (
    <div className="banner" aria-live="polite">
      <div className="banner__left">
        {feature !== null && (
          <div className="banner__feature">
            <span className="banner__feature-title">Фриспины</span>
            <span className="banner__feature-count">
              {feature.spinsLeft} / {feature.spinsTotal}
            </span>
            {feature.stickyWilds.length > 0 && (
              <span className="banner__sticky">
                Липких корон: {feature.stickyWilds.length}
              </span>
            )}
          </div>
        )}
        {message !== null && <div className="banner__message">{message}</div>}
        {showHint && (
          <div className="banner__hint">
            {phase === 'spinning'
              ? 'Барабаны крутятся…'
              : 'Ловите 3 Книги мёртвых в любом месте'}
          </div>
        )}
      </div>
      <div className="banner__right">
        {lastWin > 0 && (
          <div className={`banner__win banner__win--${winTier}`}>
            <span className="banner__win-label">{WIN_LABELS[winTier]}</span>
            <span className="banner__win-value">+{lastWin}</span>
          </div>
        )}
      </div>
    </div>
  );
}
