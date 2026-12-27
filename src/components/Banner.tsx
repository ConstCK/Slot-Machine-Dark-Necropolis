import type { ReactElement } from 'react';
import { totalBetFor } from '../game/constants';
import type { FeatureState, SpinOutcome } from '../game/engine';
import type { Phase } from '../game/useSlots';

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
  const bigWin = outcome !== null && referenceBet > 0 && lastWin / referenceBet >= 20;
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
          <div className={`banner__win ${bigWin ? 'banner__win--big' : ''}`}>
            <span className="banner__win-label">{bigWin ? 'Крупный выигрыш' : 'Выигрыш'}</span>
            <span className="banner__win-value">+{lastWin}</span>
          </div>
        )}
      </div>
    </div>
  );
}
