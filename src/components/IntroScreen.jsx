import { useState } from 'react';
import './IntroScreen.css';

const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 5,
    duration: 3 + Math.random() * 4,
    size: 2 + Math.random() * 4
}));

export default function IntroScreen({ onStart }) {
    const [isExiting, setIsExiting] = useState(false);
    const [userName, setUserName] = useState('');

    const handleInputChange = (e) => {
        setUserName(e.target.value);
    };

    const handleStart = () => {
        if (!userName.trim()) {
            alert("Please enter your warrior name!");
            return;
        }
        setIsExiting(true);
        setTimeout(() => onStart(userName), 600);
    };

    return (
        <div className={`intro-screen ${isExiting ? 'intro-exit' : ''}`}>
            <div className="intro-particles">
                {particles.map(p => (
                    <div
                        key={p.id}
                        className="intro-particle"
                        style={{
                            left: `${p.left}%`,
                            animationDelay: `${p.delay}s`,
                            animationDuration: `${p.duration}s`,
                            width: `${p.size}px`,
                            height: `${p.size}px`
                        }}
                    />
                ))}
            </div>

            <div className="intro-content">
                <div className="intro-title-glow">
                    <h1 className="intro-title">
                        <span className="intro-icon">🗡️</span>
                        Fantasy Quest
                        <span className="intro-icon">🛡️</span>
                    </h1>
                    <h2 className="intro-subtitle">Aptitude Adventure</h2>
                </div>

                <div className="intro-story-card">
                    <div className="intro-story-header">
                        <span className="story-icon">📜</span>
                        <span>The Legend of Garuddwar</span>
                    </div>
                    <p className="intro-story-text">
                        The mighty dragon <strong>Nagshakthi</strong> has attacked the village of <strong>Garuddwar</strong> and kidnapped our beloved <strong>Princess</strong>!
                        Swords cannot pierce its hide—only <strong>knowledge</strong> can weaken its power.
                        Prove your intellect across <strong>7 levels</strong> to defeat the beast and rescue her!
                    </p>
                </div>

                <div className="intro-characters">
                    <div className="intro-character-card hero-card">
                        <div className="character-avatar hero-avatar">🗡️</div>
                        <div className="character-info">
                            <h3>The Hero</h3>
                            <p>Brave adventurer on a perilous quest for knowledge.</p>
                        </div>
                    </div>
                    <div className="intro-vs">VS</div>
                    <div className="intro-character-card dragon-card">
                        <div className="character-avatar dragon-avatar">🐉</div>
                        <div className="character-info">
                            <h3>Nagshakthi</h3>
                            <p>Invincible dragon whose power fades with every correct answer.</p>
                        </div>
                    </div>
                </div>

                <div className="intro-features">
                    <div className="intro-feature">
                        <span>💡</span>
                        <span>Hints & Power-ups</span>
                    </div>
                    <div className="intro-feature">
                        <span>🏆</span>
                        <span>Achievements</span>
                    </div>
                    <div className="intro-feature">
                        <span>⏳</span>
                        <span>Timed Challenges</span>
                    </div>
                    <div className="intro-feature">
                        <span>❤️</span>
                        <span>3 Lives</span>
                    </div>
                </div>

                <div className="input-group">
                    <input
                        type="text"
                        className="warrior-name-input"
                        placeholder="Enter Warrior Name"
                        value={userName}
                        onChange={handleInputChange}
                        onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                        maxLength={15}
                    />
                </div>

                <button
                    id="start-quest-btn"
                    className="intro-start-btn"
                    onClick={handleStart}
                >
                    <span className="btn-icon">⚔️</span>
                    Begin Your Quest
                    <span className="btn-icon">⚔️</span>
                </button>
            </div>
        </div>
    );
}
