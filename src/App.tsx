import { useEffect, useRef, useState, type ReactElement } from 'react';
import Banner from './components/Banner';
import { LinesPaytable, SpecialsPaytable } from './components/Paytable';
import Reels from './components/Reels';
import SlotControls from './components/SlotControls';
import { useSlots } from './game/useSlots';
import './styles/slots.css';

const SIDE_PANEL_MIN_WIDTH = 230;
const STAGE_GAP = 12;
const WIDE_STAGE_MIN_FREE = SIDE_PANEL_MIN_WIDTH * 2 + STAGE_GAP * 2;

export default function App(): ReactElement {
  const slots = useSlots();
  const stageRef = useRef<HTMLDivElement>(null);
  const [wideStage, setWideStage] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (stage === null) {
      return undefined;
    }
    const measure = () => {
      const reels = stage.querySelector<HTMLElement>('.reels');
      const reelsWidth = reels?.getBoundingClientRect().width ?? stage.clientWidth;
      setWideStage(stage.clientWidth - reelsWidth >= WIDE_STAGE_MIN_FREE);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div className="app">
      <div className="app__mist" aria-hidden="true" />
      <div className="app__moon" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <h1 className="brand__title">Dark Necropolis</h1>
          <p className="brand__subtitle">Тёмный некрополь · слот 5×3</p>
        </div>
        <span className="topbar__badge">Демо · виртуальные фишки</span>
      </header>

      <main className="cabinet" aria-label="Игровое поле">
        <Banner
          message={slots.message}
          lastWin={slots.lastWin}
          phase={slots.phase}
          outcome={slots.outcome}
          feature={slots.feature}
        />
        <div
          ref={stageRef}
          className={`stage${wideStage ? ' stage--wide' : ''}`}
        >
          <LinesPaytable lineBet={slots.lineBet} />
          <Reels grid={slots.grid} phase={slots.phase} outcome={slots.outcome} />
          <SpecialsPaytable lineBet={slots.lineBet} totalBet={slots.totalBet} />
        </div>
      </main>

      <SlotControls
        balance={slots.balance}
        betIndex={slots.betIndex}
        lineBet={slots.lineBet}
        totalBet={slots.totalBet}
        lastWin={slots.lastWin}
        phase={slots.phase}
        isFree={slots.feature !== null}
        muted={slots.muted}
        canSpin={slots.canSpin}
        canChangeBet={slots.canChangeBet}
        canReset={slots.canReset}
        onSpin={slots.spin}
        onBetChange={slots.changeBet}
        onToggleMute={slots.toggleMute}
        onReset={slots.resetBalance}
      />

      <footer className="footer">
        Эмулятор для развлечения. Виртуальные фишки не имеют денежной ценности.
      </footer>
    </div>
  );
}
