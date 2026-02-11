import './GameOverOverlay.css';

export default function GameOverOverlay({ score, level, questionsAnswered, onRestart, keysCount, onRevive }) {
    return (
        <div className="gameover-backdrop">
            <div className="gameover-panel">
                <div className="gameover-dragon">🐉</div>
                <h1 className="gameover-title">Game Over</h1>
                <p className="gameover-subtitle">The dragon has caught you!</p>

                <div className="gameover-stats">
                    <div className="gameover-stat">
                        <span className="stat-value">{score.toLocaleString()}</span>
                        <span className="stat-label">Final Score</span>
                    </div>
                    <div className="gameover-divider" />
                    <div className="gameover-stat">
                        <span className="stat-value">Lvl {level}</span>
                        <span className="stat-label">Level Reached</span>
                    </div>
                    <div className="gameover-divider" />
                    <div className="gameover-stat">
                        <span className="stat-value">{questionsAnswered}</span>
                        <span className="stat-label">Questions</span>
                    </div>
                </div>

                <div className="gameover-actions">
                    {keysCount > 0 && (
                        <button className="gameover-revive-btn" onClick={onRevive}>
                            🔑 Use Key to Revive
                        </button>
                    )}
                    <button id="restart-game-btn" className="gameover-restart-btn" onClick={onRestart}>
                        ⚔️ Try Again
                    </button>
                </div>
            </div>
        </div>
    );
}
