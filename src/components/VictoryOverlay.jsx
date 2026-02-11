import { useState } from 'react';
import './VictoryOverlay.css';

const confettiEmojis = ['🎉', '✨', '🌟', '🎊', '💫', '🏆', '👑', '⭐'];

export default function VictoryOverlay({ score, onRestart, gifts }) {
    const [confettiPieces] = useState(() => Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 2}s`,
        animationDuration: `${2 + Math.random() * 3}s`,
        fontSize: `${0.8 + Math.random() * 1.2}rem`,
        emoji: confettiEmojis[i % confettiEmojis.length]
    })));

    return (
        <div className="victory-backdrop">
            {/* Confetti */}
            <div className="confetti-container">
                {confettiPieces.map((piece) => (
                    <span
                        key={piece.id}
                        className="confetti-piece"
                        style={{
                            left: piece.left,
                            animationDelay: piece.animationDelay,
                            animationDuration: piece.animationDuration,
                            fontSize: piece.fontSize
                        }}
                    >
                        {piece.emoji}
                    </span>
                ))}
            </div>

            <div className="victory-panel">
                <div className="victory-crown">👑</div>
                <h1 className="victory-title">Victory!</h1>
                <p className="victory-subtitle">You have defeated Nagshakthi and rescued the Princess!</p>

                <div className="victory-score-card">
                    <span className="victory-score-label">Final Score</span>
                    <span className="victory-score-value">{score.toLocaleString()}</span>
                </div>

                <div className="victory-badges">
                    <span className="victory-badge">🐉 Dragon Slayer</span>
                    <span className="victory-badge">🧠 Quiz Master</span>
                    <span className="victory-badge">⭐ Legend</span>
                </div>

                {/* Collected Gifts */}
                {gifts && gifts.length > 0 && (
                    <div className="victory-gifts-section">
                        <p className="victory-gifts-title">Gifts for the Princess</p>
                        <div className="victory-gifts-grid">
                            {gifts.map((gift, idx) => (
                                <div key={idx} className="victory-gift-card" title={gift.name}>
                                    <span className="gift-emoji">{gift.emoji}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button id="play-again-btn" className="victory-restart-btn" onClick={onRestart}>
                    🔄 Play Again
                </button>
            </div>
        </div>
    );
}
