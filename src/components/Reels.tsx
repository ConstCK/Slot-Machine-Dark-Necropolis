import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
} from 'react';
import { PAYLINES, SYMBOL_META, SYMBOL_ORDER, type SymbolId } from '../game/constants';
import {
  cellKey,
  collectWilds,
  type Cell,
  type Grid,
  type LineWin,
  type SpinOutcome,
} from '../game/engine';
import type { Phase } from '../game/useSlots';
import SymbolIcon from './SymbolIcon';

interface ReelsProps {
  readonly grid: Grid;
  readonly phase: Phase;
  readonly outcome: SpinOutcome | null;
}

interface WinningCell {
  readonly lines: number[];
  readonly symbol: SymbolId;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

const STRIP_ROWS = 8;

const LINE_COLORS = [
  '#ffd76a',
  '#4de2ff',
  '#5ff2b0',
  '#ff6bd6',
  '#ff9f4d',
  '#b490ff',
  '#ff5c72',
  '#c8ff5c',
  '#7db8ff',
  '#ffb38a',
] as const;

function spinStrip(reel: number): SymbolId[] {
  const rows: SymbolId[] = [];
  for (let index = 0; index < STRIP_ROWS; index += 1) {
    const symbolIndex = (reel * 3 + index * 3 + 1) % SYMBOL_ORDER.length;
    rows.push(SYMBOL_ORDER[symbolIndex]);
  }
  return [...rows, ...rows];
}

function offsetWithin(element: HTMLElement, ancestor: HTMLElement): Point {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node !== null && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return { x, y };
}

function measureCenters(board: HTMLElement): Point[][] {
  const originX = board.clientLeft;
  const originY = board.clientTop;
  return Array.from(board.querySelectorAll<HTMLElement>('.reel')).map((reel) =>
    Array.from(reel.querySelectorAll<HTMLElement>('.slot-cell')).map((cell) => {
      const offset = offsetWithin(cell, board);
      return {
        x: offset.x - originX + cell.offsetWidth / 2,
        y: offset.y - originY + cell.offsetHeight / 2,
      };
    }),
  );
}

function toPointsString(points: readonly Point[]): string {
  return points
    .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(' ');
}

function cellsToPoints(cells: readonly Cell[], centers: readonly Point[][]): Point[] {
  const points: Point[] = [];
  for (const cell of cells) {
    const point = centers[cell.reel]?.[cell.row];
    if (point !== undefined) {
      points.push(point);
    }
  }
  return points;
}

export default function Reels({ grid, phase, outcome }: ReelsProps): ReactElement {
  const spinning = phase === 'spinning';
  const boardRef = useRef<HTMLDivElement>(null);
  const [centers, setCenters] = useState<Point[][]>([]);

  const winMap = new Map<string, WinningCell>();
  const stickyKeys = new Set<string>();
  const scatterKeys = new Set<string>();
  const winningLines: readonly LineWin[] =
    spinning || outcome === null ? [] : outcome.evaluation.lines;
  const hasLineWins = winningLines.length > 0;

  if (outcome !== null) {
    for (const win of outcome.evaluation.lines) {
      for (const cell of win.cells) {
        const key = cellKey(cell);
        const existing = winMap.get(key);
        if (existing !== undefined) {
          existing.lines.push(win.line + 1);
        } else {
          winMap.set(key, { lines: [win.line + 1], symbol: win.symbol });
        }
      }
    }
    if (outcome.isFreeSpin) {
      for (const cell of collectWilds(outcome.grid)) {
        stickyKeys.add(cellKey(cell));
      }
    }
    if (outcome.evaluation.scatterCount >= 3) {
      outcome.grid.forEach((column, reel) => {
        column.forEach((symbol, row) => {
          if (symbol === 'scatter') {
            scatterKeys.add(cellKey({ reel, row }));
          }
        });
      });
    }
  }

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (board === null || spinning) {
      return undefined;
    }
    const measure = () => {
      setCenters(measureCenters(board));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    return () => observer.disconnect();
  }, [spinning, outcome, grid]);

  const gridKey = grid.map((column) => column.join('-')).join('|');
  const showLines = !spinning && hasLineWins && centers.length === 5;

  return (
    <div
      ref={boardRef}
      className={`reels${spinning ? ' reels--spinning' : ''}${hasLineWins ? ' reels--lines' : ''}`}
    >
      {grid.map((column, reel) => {
        const reelStyle = { '--reel-index': reel } as CSSProperties;
        return (
          <div
            key={reel}
            className={`reel ${spinning ? 'reel--spinning' : ''}`}
            style={reelStyle}
          >
            {spinning ? (
              <div className="reel__strip" aria-hidden="true">
                {spinStrip(reel).map((symbol, index) => (
                  <div key={index} className="slot-cell slot-cell--spin">
                    <SymbolIcon symbol={symbol} />
                  </div>
                ))}
              </div>
            ) : (
              <div key={`${gridKey}-${reel}`} className="reel__cells">
                {column.map((symbol, row) => {
                  const key = `${reel}:${row}`;
                  const win = winMap.get(key);
                  const classes = ['slot-cell'];
                  if (win !== undefined) classes.push('slot-cell--win');
                  if (stickyKeys.has(key)) classes.push('slot-cell--sticky');
                  if (scatterKeys.has(key)) classes.push('slot-cell--scatter');

                  const label = SYMBOL_META[symbol].name;
                  const winLabel =
                    win === undefined
                      ? undefined
                      : `Линия ${win.lines.join(', ')}: ${SYMBOL_META[win.symbol].name}`;

                  return (
                    <div
                      key={row}
                      className={classes.join(' ')}
                      title={winLabel ?? label}
                      aria-label={label}
                    >
                      <SymbolIcon symbol={symbol} />
                      {win !== undefined && (
                        <span className="slot-cell__line">
                          {win.lines.length > 1
                            ? `${win.lines[0]}+${win.lines.length - 1}`
                            : win.lines[0]}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {showLines && (
        <svg className="win-lines" aria-hidden="true" focusable="false">
          {winningLines.map((win, index) => {
            const lineRows = PAYLINES[win.line];
            const fullPoints =
              lineRows === undefined
                ? []
                : cellsToPoints(
                    lineRows.map((row, reel) => ({ reel, row })),
                    centers,
                  );
            const winPoints = cellsToPoints(win.cells, centers);
            if (winPoints.length < 2) {
              return null;
            }
            const lineStyle = {
              '--line-color': LINE_COLORS[win.line % LINE_COLORS.length],
              '--line-index': index,
            } as CSSProperties;

            return (
              <g key={win.line} className="win-line" style={lineStyle}>
                {fullPoints.length >= 2 && (
                  <polyline className="win-line__path" points={toPointsString(fullPoints)} />
                )}
                <polyline className="win-line__glow" points={toPointsString(winPoints)} />
                <polyline
                  className="win-line__stroke"
                  points={toPointsString(winPoints)}
                  pathLength={1}
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
