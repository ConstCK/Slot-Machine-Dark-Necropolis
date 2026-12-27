import type { ReactElement } from 'react';
import {
  LINE_PAYS,
  SCATTER_PAYS,
  SYMBOL_META,
  type LineSymbolId,
} from '../game/constants';
import SymbolIcon from './SymbolIcon';

interface LinesPaytableProps {
  readonly lineBet: number;
}

interface SpecialsPaytableProps {
  readonly lineBet: number;
  readonly totalBet: number;
}

const LINE_SYMBOL_IDS = (Object.keys(LINE_PAYS) as LineSymbolId[]).filter(
  (id) => id !== 'wild',
);

export function LinesPaytable({ lineBet }: LinesPaytableProps): ReactElement {
  return (
    <aside className="paytable-panel paytable-panel--lines" aria-label="Выплаты за линии">
      <h2 className="paytable-panel__title">Линии</h2>
      <table className="paytable">
        <thead>
          <tr>
            <th>Символ</th>
            <th>3</th>
            <th>4</th>
            <th>5</th>
          </tr>
        </thead>
        <tbody>
          {LINE_SYMBOL_IDS.map((id) => (
            <tr key={id}>
              <td className="paytable__symbol">
                <SymbolIcon symbol={id} className="paytable__icon" />
                <span>{SYMBOL_META[id].name}</span>
              </td>
              {LINE_PAYS[id].map((pay, index) => (
                <td key={index} className="paytable__pay">
                  {pay * lineBet}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="paytable-panel__note">
        Выплаты в фишках при ставке на линию {lineBet}. Линии — слева направо, от 3 символов.
      </p>
    </aside>
  );
}

export function SpecialsPaytable({
  lineBet,
  totalBet,
}: SpecialsPaytableProps): ReactElement {
  return (
    <aside className="paytable-panel paytable-panel--special" aria-label="Особые символы и правила">
      <h2 className="paytable-panel__title">Особые символы</h2>

      <div className="special-card">
        <div className="special-card__head">
          <SymbolIcon symbol="wild" className="special-card__icon" />
          <h3 className="special-card__title">
            {SYMBOL_META.wild.name} <span className="tag tag--wild">Wild</span>
          </h3>
        </div>
        <p className="special-card__pays">
          <span>3 — {LINE_PAYS.wild[0] * lineBet}</span>
          <span>4 — {LINE_PAYS.wild[1] * lineBet}</span>
          <span>5 — {LINE_PAYS.wild[2] * lineBet}</span>
        </p>
        <p className="special-card__text">
          Выплаты в фишках. Заменяет любой символ, кроме Книги мёртвых; во фриспинах остаётся на
          барабанах до конца фриспинов.
        </p>
      </div>

      <div className="special-card special-card--scatter">
        <div className="special-card__head">
          <SymbolIcon symbol="scatter" className="special-card__icon" />
          <h3 className="special-card__title">
            {SYMBOL_META.scatter.name} <span className="tag tag--scatter">Scatter</span>
          </h3>
        </div>
        <p className="special-card__pays">
          <span>3 — {SCATTER_PAYS[3]}×</span>
          <span>4 — {SCATTER_PAYS[4]}×</span>
          <span>5 — {SCATTER_PAYS[5]}×</span>
        </p>
        <p className="special-card__text">
          Множители общей ставки ({totalBet}). 3+ Книги: 10 фриспинов; 3+ во фриспинах: +5.
        </p>
      </div>

      <ul className="paytable-rules">
        <li>Линии — слева направо, от 3 символов.</li>
        <li>RTP ≈ 95.8% · демо-фишки.</li>
      </ul>
    </aside>
  );
}
