import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import './ConnectFour.css';

type Player = 'blue' | 'pink' | null;
type GameResult = Player | 'draw';

type HistoryEntry = {
  board: Player[][];
  winner: GameResult | null;
  lastDrop: { row: number; col: number } | null;
  currentPlayer: 'blue' | 'pink';
};

type GameState = {
  board: Player[][];
  currentPlayer: 'blue' | 'pink';
  winner: GameResult | null;
  lastDrop: { row: number; col: number } | null;
  history: HistoryEntry[];
};

const COLS = 7;
const ROWS = 6;
const STORAGE_KEY = '4line-game';

function createEmptyBoard(): Player[][] {
  return Array(ROWS)
    .fill(null)
    .map(() => Array(COLS).fill(null));
}

function getLowestEmptyRow(board: Player[][], col: number): number {
  if (col < 0 || col >= COLS || !board.length) return -1;
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row]?.[col] === null) return row;
  }
  return -1;
}

function checkWinner(board: Player[][], lastRow: number, lastCol: number): Player {
  const player = board[lastRow][lastCol];
  if (!player) return null;

  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal \
    [1, -1],  // diagonal /
  ];

  for (const [dr, dc] of directions) {
    let count = 1;
    // Avanzar en una dirección
    for (let i = 1; i < 4; i++) {
      const r = lastRow + dr * i;
      const c = lastCol + dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++;
      } else break;
    }
    // Retroceder en la dirección opuesta
    for (let i = 1; i < 4; i++) {
      const r = lastRow - dr * i;
      const c = lastCol - dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++;
      } else break;
    }
    if (count >= 4) return player;
  }
  return null;
}

function isBoardFull(board: Player[][]): boolean {
  return board[0]?.every((cell) => cell !== null) ?? false;
}

function countPieces(board: Player[][]): { blue: number; pink: number } {
  let blue = 0;
  let pink = 0;
  board.forEach((row) =>
    row.forEach((cell) => {
      if (cell === 'blue') blue++;
      if (cell === 'pink') pink++;
    })
  );
  return { blue, pink };
}

function isValidCell(cell: unknown): cell is Player {
  return cell === null || cell === 'blue' || cell === 'pink';
}

function loadSavedGame(): GameState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as GameState;
    if (
      !parsed.board ||
      !Array.isArray(parsed.board) ||
      parsed.board.length !== ROWS ||
      !parsed.board.every(
        (row) =>
          Array.isArray(row) &&
          row.length === COLS &&
          row.every(isValidCell)
      )
    )
      return null;
    if (!['blue', 'pink'].includes(parsed.currentPlayer)) return null;
    if (
      parsed.winner !== null &&
      parsed.winner !== 'draw' &&
      !['blue', 'pink'].includes(parsed.winner)
    )
      return null;
    if (!Array.isArray(parsed.history)) parsed.history = [];
    parsed.history = parsed.history.filter(
      (h: unknown) =>
        h &&
        typeof h === 'object' &&
        Array.isArray((h as HistoryEntry).board) &&
        (h as HistoryEntry).board.length === ROWS &&
        ['blue', 'pink'].includes((h as HistoryEntry).currentPlayer)
    );
    if (
      !parsed.lastDrop ||
      typeof parsed.lastDrop.row !== 'number' ||
      typeof parsed.lastDrop.col !== 'number' ||
      parsed.lastDrop.row < 0 ||
      parsed.lastDrop.row >= ROWS ||
      parsed.lastDrop.col < 0 ||
      parsed.lastDrop.col >= COLS
    )
      parsed.lastDrop = null;
    return parsed;
  } catch {
    return null;
  }
}

function saveGame(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage puede estar deshabilitado o lleno
  }
}

function getInitialState(): GameState {
  const saved = loadSavedGame();
  if (saved) return saved;
  return {
    board: createEmptyBoard(),
    currentPlayer: 'blue',
    winner: null,
    lastDrop: null,
    history: [],
  };
}

export default function ConnectFour() {
  const [gameState, setGameState] = useState<GameState>(getInitialState);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const { board, currentPlayer, winner, lastDrop, history } = gameState;

  useEffect(() => {
    saveGame(gameState);
  }, [gameState]);

  useEffect(() => {
    setIsPlacing(false);
  }, [board]);

  useEffect(() => {
    if (!showRestartModal) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowRestartModal(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showRestartModal]);

  function handleColumnClick(col: number) {
    if (winner || isPlacing) return;
    if (col < 0 || col >= COLS) return;

    const newBoard = board.map((row) => [...row]);
    const row = getLowestEmptyRow(newBoard, col);

    if (row === -1) return; // Columna llena

    setIsPlacing(true);
    newBoard[row][col] = currentPlayer;

    const win = checkWinner(newBoard, row, col);
    const newWinner = win ?? (isBoardFull(newBoard) ? 'draw' : null);

    setGameState({
      board: newBoard,
      currentPlayer,
      winner: newWinner,
      lastDrop: { row, col },
      history: [
        ...history,
        { board: board.map((r) => [...r]), winner, lastDrop, currentPlayer },
      ],
    });
  }

  function handleUndo() {
    if (history.length === 0 || isPlacing) return;

    const previous = history[history.length - 1];
    if (!previous) return;
    setGameState({
      ...previous,
      board: previous.board.map((r) => [...r]),
      history: history.slice(0, -1),
    });
  }

  function handleRestart() {
    setGameState({
      board: createEmptyBoard(),
      currentPlayer: 'blue',
      winner: null,
      lastDrop: null,
      history: [],
    });
    setShowRestartModal(false);
  }

  const scores = countPieces(board);

  return (
    <div className="connect-four">
      <h1 className="game-title">
        <FontAwesomeIcon icon={faBook} className="game-title-icon" />
        4 en Línea
      </h1>

      <div className="game-content">
        <div className="game-main">
          <div className="board-container">
        {/* Indicadores de columna clickeables */}
        <div className="column-headers">
          {Array.from({ length: COLS }, (_, col) => (
            <button
              key={col}
              type="button"
              className="column-btn"
              onClick={() => handleColumnClick(col)}
              disabled={winner !== null || board[0]?.[col] !== null || isPlacing}
              aria-label={`Soltar ficha en columna ${col + 1}`}
            >
              {col + 1}
            </button>
          ))}
        </div>

        <div className="board" role="grid">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="cell"
                data-row={rowIndex}
                data-col={colIndex}
              >
                <div
                  className={`slot ${
                    lastDrop?.row === rowIndex && lastDrop?.col === colIndex
                      ? 'slot--last-drop'
                      : ''
                  }`}
                >
                  {cell && (
                    <div
                      className={`piece piece--${cell}`}
                      style={
                        {
                          '--drop-start': `-${(ROWS - rowIndex) * 100}%`,
                          '--drop-duration': `${0.3 + (ROWS - 1 - rowIndex) * 0.05}s`,
                        } as React.CSSProperties
                      }
                    />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="undo-btn"
            onClick={handleUndo}
            disabled={history.length === 0}
            aria-label="Deshacer último movimiento"
          >
            Deshacer
          </button>
          <button
            type="button"
            className="restart-btn"
            onClick={() => setShowRestartModal(true)}
          >
            Nueva Partida
          </button>
        </div>
        </div>

        <aside className="game-sidebar">
        <div className="score-board">
          <div className="score-item score-item--blue">
            <span className="score-chip player-chip--blue" />
            <span className="score-label">Varones</span>
            <span className="score-value">{scores.blue}</span>
          </div>
          <div className="score-divider" />
          <div className="score-item score-item--pink">
            <span className="score-chip player-chip--pink" />
            <span className="score-label">Mujeres</span>
            <span className="score-value">{scores.pink}</span>
          </div>
        </div>

        <div className="game-status">
          {winner === null ? (
            <div className="turn-selector">
              <p className="turn-label">¿Quién juega? Elige el grupo:</p>
              <div className="player-buttons">
                <button
                  type="button"
                  className={`player-btn player-btn--blue ${currentPlayer === 'blue' ? 'player-btn--active' : ''}`}
                  onClick={() => setGameState((prev) => ({ ...prev, currentPlayer: 'blue' }))}
                >
                  <span className="player-btn-chip player-chip--blue" />
                  Varones
                </button>
                <button
                  type="button"
                  className={`player-btn player-btn--pink ${currentPlayer === 'pink' ? 'player-btn--active' : ''}`}
                  onClick={() => setGameState((prev) => ({ ...prev, currentPlayer: 'pink' }))}
                >
                  <span className="player-btn-chip player-chip--pink" />
                  Mujeres
                </button>
              </div>
            </div>
          ) : winner === 'draw' ? (
            <p className="game-over game-over--draw">¡Empate!</p>
          ) : (
            <p className={`game-over game-over--${winner}`}>
              ¡Gana <span>{winner === 'blue' ? 'Varones' : 'Mujeres'}</span>!
            </p>
          )}
        </div>
        </aside>
      </div>

      {showRestartModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowRestartModal(false)}
          role="presentation"
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <h2 id="modal-title" className="modal-title">
              ¿Estás seguro?
            </h2>
            <p className="modal-text">
              Se perderá el progreso actual. ¿Deseas iniciar una nueva partida?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn modal-btn--cancel"
                onClick={() => setShowRestartModal(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="modal-btn modal-btn--confirm"
                onClick={handleRestart}
              >
                Sí, nueva partida
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
