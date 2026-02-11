import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { categories, rooms, achievementDefinitions } from '../data/questions';
import { getMotivationalQuotes } from '../data/quotes';
import { useTimer } from '../hooks/useTimer';
import { useSound } from '../hooks/useSound';
import HUD from './HUD';
import QuestionCard from './QuestionCard';
import AchievementsModal from './AchievementsModal';
import GameOverOverlay from './GameOverOverlay';
import VictoryOverlay from './VictoryOverlay';
import './GameScreen.css';

const ADVICE_MESSAGES = [
    "Focus! Do not let your guard down!",
    "Patience is key. Think before you strike!",
    "A warrior learns more from defeat than victory!",
    "Calm your mind. The answer is within reach.",
    "Do not rush! Haste leads to errors.",
    "Observe carefully. Every detail matters.",
    "Failure is just a stepping stone to mastery!",
    "Breath. Focus. Strike again!"
];

const PRINCESS_GIFTS = [
    { name: "Golden Rose", emoji: "🌹" },
    { name: "Diamond Tiara", emoji: "👑" },
    { name: "Crystal Necklace", emoji: "💎" },
    { name: "Magical Harp", emoji: "🎵" },
    { name: "Enchanted Ring", emoji: "💍" },
    { name: "Phoenix Feather", emoji: "🪶" }
];

const generateQuestions = () => {
    // Flatten all questions from all categories into one big pool
    const allQuestions = categories.flatMap(cat => cat.questions);

    // Shuffle the entire pool
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);

    // Take the first 35 questions
    const gameQuestions = shuffled.slice(0, 35);

    // Sort by difficulty (1 -> 2 -> 3)
    gameQuestions.sort((a, b) => {
        const da = a.difficulty || 2;
        const db = b.difficulty || 2;
        return da - db;
    });

    return gameQuestions;
};

export default function GameScreen({ userName }) {
    // Core game state
    const [currentLevel, setCurrentLevel] = useState(1);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [currentRoomIndex, setCurrentRoomIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [gameStatus, setGameStatus] = useState('playing'); // playing | gameOver | victory

    // Question state
    const [levelQuestions, setLevelQuestions] = useState(() => generateQuestions());
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [answerResult, setAnswerResult] = useState(null); // null | 'correct' | 'wrong'
    const [resultMessage, setResultMessage] = useState('');
    const [showHint, setShowHint] = useState(false);
    const [hintText, setHintText] = useState('');

    // Power-ups and achievements
    const [powerUps, setPowerUps] = useState([]);
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [collectedGifts, setCollectedGifts] = useState([]); // Gifts collected for the princess
    const [hasShield, setHasShield] = useState(false); // Shield of Knowledge
    const [keysCount, setKeysCount] = useState(0); // Subway Surfers style Revive Keys
    const [isCritical, setIsCritical] = useState(false); // Visual for critical hit
    const [showAchievements, setShowAchievements] = useState(false);
    const [newAchievement, setNewAchievement] = useState(null);

    // Animation state
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [dragonAttack, setDragonAttack] = useState(false);
    const [screenShake, setScreenShake] = useState(false);
    const [enterAnim, setEnterAnim] = useState(true);
    const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
    const [battleState, setBattleState] = useState('idle'); // idle, warriorAttack, warriorDefend, dragonAttack, dragonSpecial, dragonDie
    const [roshiState, setRoshiState] = useState('idle'); // idle, talking, advice, scold
    const [roshiMessage, setRoshiMessage] = useState(null);
    const [fullScreenQuote, setFullScreenQuote] = useState(null);

    // Sound
    const { soundEnabled, toggleSound, playSound, startMusic, stopMusic } = useSound();

    // Start music on mount
    useEffect(() => {
        if (soundEnabled) {
            startMusic();
        }
        return () => stopMusic();
    }, [soundEnabled, startMusic, stopMusic]);

    // Prevent duplicate timeout handling
    const timeoutHandled = useRef(false);
    const startTimerRef = useRef(() => { });



    // Timer logic
    const baseTime = useMemo(() => 15 + (currentLevel - 1) * 2, [currentLevel]);

    const handleTimeout = useCallback(() => {
        if (timeoutHandled.current) return;
        timeoutHandled.current = true;

        setScreenShake(true);
        setDragonAttack(true);
        playSound('wrong');

        if (hasShield) {
            setHasShield(false);
            setResultMessage('🛡️ Shield of Knowledge absorbed the attack!');
            playSound('powerup');
            setTimeout(() => {
                setDragonAttack(false);
                setScreenShake(false);
                setResultMessage('');
                setSelectedAnswer(null);
                setAnswerResult(null);
                setShowHint(false);
                startTimerRef.current(baseTime);
                timeoutHandled.current = false;
            }, 2000);
            return;
        }

        // Timer to zero is now an immediate Game Over
        setLives(0);
        setBattleState('dragonSpecial');
        setResultMessage('⏳ TIMES UP! The dragon caught you!');

        setTimeout(() => {
            setBattleState('warriorDie');
            setTimeout(() => {
                playSound('gameOver');
                setGameStatus('gameOver');
            }, 1500);
        }, 2000);
    }, [playSound, hasShield, baseTime]);

    const { timeLeft, startTimer, stopTimer, addTime, subtractTime } = useTimer(baseTime, handleTimeout, isPaused);

    useEffect(() => {
        startTimerRef.current = startTimer;
    }, [startTimer]);

    // Current question & room
    // Current question & room
    // Use modulo to safely wrap around if for some reason we exceed 42, but ideally the game ends before that
    const currentQuestion = levelQuestions[currentQuestionIndex % levelQuestions.length] || levelQuestions[0];
    const currentRoom = rooms[currentRoomIndex % rooms.length];

    // Dynamically compute background image
    const bgImage = useMemo(() => {
        if (!currentRoom) return 'url(https://loremflickr.com/1280/720/fantasy,space)';

        // Use LoremFlickr as a reliable fallback since Pollinations is undergoing maintenance
        // Keyword combo: fantasy, landscape, and the specific room name (e.g., forest, castle)
        // lock param ensures the image is consistent for this specific question index but changes for the next
        return `url(https://loremflickr.com/1280/720/fantasy,landscape,${currentRoom.name.toLowerCase()}?lock=${currentRoomIndex})`;
    }, [currentRoom, currentRoomIndex]);

    // Check achievements
    const checkAchievements = useCallback((totalCorrect) => {
        achievementDefinitions.forEach(ach => {
            if (totalCorrect >= ach.threshold) {
                setUnlockedAchievements(prev => {
                    if (!prev.includes(ach.id)) {
                        setNewAchievement(ach);
                        setTimeout(() => setNewAchievement(null), 3000);
                        return [...prev, ach.id];
                    }
                    return prev;
                });
            }
        });
    }, []);

    // Initialize
    useEffect(() => {
        if (levelQuestions.length > 0) {
            startTimer(baseTime);
            timeoutHandled.current = false;
        }
        setTimeout(() => setEnterAnim(false), 600);
    }, [levelQuestions.length, startTimer, baseTime]);

    // Handle answer selection
    const handleSelectAnswer = useCallback((option) => {
        if (selectedAnswer || isPaused || gameStatus !== 'playing') return;

        stopTimer();
        setSelectedAnswer(option);

        const correct = option.toLowerCase().trim() === currentQuestion.answer.toLowerCase().trim();

        if (correct) {
            setAnswerResult('correct');
            playSound('correct');

            // Battle Animation: Defend then Attack
            setBattleState('warriorDefend');
            setTimeout(() => {
                setBattleState('warriorAttack');
                setTimeout(() => setBattleState('idle'), 600);
            }, 400);

            // Critical hit check (within 4 seconds of question appearing)
            const resolvedMaxTime = baseTime;
            const isCrit = timeLeft >= (resolvedMaxTime - 4);
            if (isCrit) {
                setIsCritical(true);
                setTimeout(() => setIsCritical(false), 1500);
            }

            const points = timeLeft * 10 * currentLevel * (isCrit ? 2 : 1);
            setScore(prev => prev + points);
            setResultMessage(isCrit ? `🔥 CRITICAL HIT! +${points} points!` : `✨ +${points} points!`);

            const newStreak = consecutiveCorrect + 1;
            setConsecutiveCorrect(newStreak);

            // Grant shield on 3-streak
            if (newStreak > 0 && newStreak % 3 === 0 && !hasShield) {
                setHasShield(true);
                setRoshiState('advice');
                setRoshiMessage("You have earned the Shield of Knowledge!");
                setTimeout(() => {
                    setRoshiMessage(null);
                    setRoshiState('idle');
                }, 3000);
            }

            // Grant Key on 4-streak (Subway Surfers style)
            if (newStreak > 0 && newStreak % 4 === 0) {
                setKeysCount(prev => prev + 1);
                setRoshiState('advice');
                setRoshiMessage("Incredible! You earned a Magic Key 🔑");
                playSound('powerup');
                setTimeout(() => {
                    setRoshiMessage(null);
                    setRoshiState('idle');
                }, 3000);
            }

            const totalCorrect = currentQuestionIndex + 1;
            checkAchievements(totalCorrect);

            // Power-up chance
            if (Math.random() < 0.3) {
                const powerUp = Math.random() < 0.5 ? 'extraTime' : 'freeHint';
                setPowerUps(prev => [...prev, powerUp]);
                playSound('powerup');
            }

            // Check for motivational quote
            const showQuote = newStreak > 0 && newStreak % 3 === 0;
            const transitionDelay = showQuote ? 5000 : 1200;

            if (showQuote) {
                const quotes = getMotivationalQuotes(userName);
                const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

                // Trigger full screen quote overlay
                setFullScreenQuote(randomQuote);
                setRoshiState('talking'); // Roshi still reacts

                setTimeout(() => {
                    setFullScreenQuote(null);
                    setRoshiState('idle');
                }, 4000);
            }

            // Move to next question after delay
            setTimeout(() => {
                setIsTransitioning(true);
                setTimeout(() => {
                    const nextIndex = currentQuestionIndex + 1;

                    if (nextIndex >= 35) {
                        checkAchievements(35);
                        playSound('levelUp');
                        setBattleState('dragonDie');
                        setTimeout(() => setGameStatus('victory'), 2000); // Delay victory screen for death anim
                        return;
                    }

                    if (nextIndex % 5 === 0 && nextIndex < 35) {
                        const newLevel = Math.floor(nextIndex / 5) + 1;
                        setCurrentLevel(newLevel);

                        // Questions are pre-generated, so no need to call generateLevelQuestions(newLevel)
                        playSound('levelUp');

                        // Award a gift for the princess
                        const giftIndex = newLevel - 2; // Level 2 gives first gift (index 0)
                        if (giftIndex >= 0 && giftIndex < PRINCESS_GIFTS.length) {
                            const gift = PRINCESS_GIFTS[giftIndex];
                            setCollectedGifts(prev => [...prev, gift]);
                            setRoshiState('advice');
                            setRoshiMessage(`You found a ${gift.name} for the Princess!`);
                            setTimeout(() => {
                                setRoshiMessage(null);
                                setRoshiState('idle');
                            }, 4000);
                        }
                        setCurrentRoomIndex(prev => prev + 1);
                    }

                    setCurrentQuestionIndex(nextIndex);
                    setSelectedAnswer(null);
                    setAnswerResult(null);
                    setResultMessage('');
                    setResultMessage('');
                    setShowHint(false);
                    setIsTransitioning(false);
                    const newTime = 15 + (Math.floor(nextIndex / 5)) * 2;
                    startTimer(newTime);
                    timeoutHandled.current = false;
                }, 400);
            }, transitionDelay);
        } else {
            setAnswerResult('wrong');
            playSound('wrong');
            setScreenShake(true);
            setDragonAttack(true);

            // Battle Animation: Dragon Attack
            setBattleState('dragonAttack');
            setTimeout(() => setBattleState('idle'), 800);

            setConsecutiveCorrect(0); // Reset streak on wrong answer
            setResultMessage('❌ Wrong! The dragon attacks!');

            // Master Roshi Scolds/Advises
            setRoshiState('scold');
            const randomAdvice = ADVICE_MESSAGES[Math.floor(Math.random() * ADVICE_MESSAGES.length)];
            setRoshiMessage(randomAdvice);
            setTimeout(() => {
                setRoshiMessage(null);
                setRoshiState('idle');
            }, 3500);

            setLives(prev => {
                if (hasShield) {
                    setHasShield(false);
                    setResultMessage('🛡️ Shield of Knowledge absorbed the attack!');
                    setTimeout(() => {
                        setDragonAttack(false);
                        setScreenShake(false);
                        setSelectedAnswer(null);
                        setAnswerResult(null);
                        setResultMessage('');
                        setShowHint(false);
                        startTimer(baseTime);
                        timeoutHandled.current = false;
                    }, 2000);
                    return prev;
                }

                const newLives = prev - 1;
                if (newLives <= 0) {
                    setBattleState('dragonSpecial'); // Special attack heavily
                    setTimeout(() => {
                        setBattleState('warriorDie');
                        setTimeout(() => {
                            playSound('gameOver');
                            setGameStatus('gameOver');
                        }, 1500); // Wait for death animation
                    }, 2000); // Wait for dragon special attack
                } else {
                    setTimeout(() => {
                        setDragonAttack(false);
                        setScreenShake(false);
                        setSelectedAnswer(null);
                        setAnswerResult(null);
                        setResultMessage('');
                        setShowHint(false);
                        startTimer(baseTime);
                        timeoutHandled.current = false;
                    }, 2000);
                }
                return newLives;
            });
        }
    }, [selectedAnswer, isPaused, gameStatus, currentQuestion, timeLeft, currentLevel, currentQuestionIndex, playSound, checkAchievements, startTimer, stopTimer, baseTime, consecutiveCorrect, userName, hasShield]);

    // Use hint
    const handleHint = useCallback(() => {
        if (timeLeft <= 5 || !currentQuestion || showHint) return;
        subtractTime(5);
        playSound('hint');
        const hint = currentQuestion.hint || `The answer starts with '${currentQuestion.answer.charAt(0)}'`;
        setHintText(hint);

        // Master Roshi gives the hint
        setRoshiState('advice');
        setRoshiMessage(`Listen closely... ${hint}`);
        setTimeout(() => {
            setRoshiMessage(null);
            setRoshiState('idle');
        }, 5000);

        setShowHint(true);
        setTimeout(() => setShowHint(false), 4000);
    }, [timeLeft, currentQuestion, showHint, subtractTime, playSound]);

    // Use power-up
    const handleUsePowerUp = useCallback((index) => {
        const pu = powerUps[index];
        if (pu === 'extraTime') {
            addTime(5);
            playSound('powerup');
        } else if (pu === 'freeHint') {
            if (currentQuestion) {
                playSound('hint');
                setHintText(currentQuestion.hint || `The answer starts with '${currentQuestion.answer.charAt(0)}'`);
                setShowHint(true);
                setTimeout(() => setShowHint(false), 4000);
            }
        }
        setPowerUps(prev => prev.filter((_, i) => i !== index));
    }, [powerUps, addTime, playSound, currentQuestion]);

    // Revive with key
    const handleRevive = useCallback(() => {
        if (keysCount <= 0) return;
        setKeysCount(prev => prev - 1);
        setLives(3);
        setBattleState('idle');
        setGameStatus('playing');
        setDragonAttack(false);
        setScreenShake(false);
        setSelectedAnswer(null);
        setAnswerResult(null);
        setResultMessage('🔑 Revived with Magic Key!');
        startTimer(baseTime);
        timeoutHandled.current = false;
        playSound('powerup');
    }, [keysCount, baseTime, startTimer, playSound]);

    // Pause toggle
    const handleTogglePause = useCallback(() => {
        setIsPaused(prev => !prev);
    }, []);

    // Restart game
    const handleRestart = useCallback(() => {
        setCurrentLevel(1);
        setCurrentQuestionIndex(0);
        setScore(0);
        setLives(3);
        setConsecutiveCorrect(0);
        setConsecutiveCorrect(0);
        setBattleState('idle');
        setCurrentRoomIndex(0);
        setIsPaused(false);
        setGameStatus('playing');
        setSelectedAnswer(null);
        setAnswerResult(null);
        setResultMessage('');
        setShowHint(false);
        setShowHint(false);
        setPowerUps([]);
        setCollectedGifts([]);
        setHasShield(false);
        setKeysCount(0);
        setDragonAttack(false);
        setScreenShake(false);
        setIsTransitioning(false);
        timeoutHandled.current = false;

        const questions = generateQuestions();
        setLevelQuestions(questions);
        if (questions.length > 0) {
            startTimer(15);
        }
    }, [startTimer]);

    // Progress bar percent
    const progress = (currentQuestionIndex / 35) * 100;

    return (
        <div
            className={`game-screen ${screenShake ? 'screen-shake' : ''} ${enterAnim ? 'game-enter' : ''}`}
            style={{ backgroundImage: bgImage }}
        >
            {/* Background ambient effects */}
            <div className="game-ambient">
                <div className="ambient-orb orb-1" />
                <div className="ambient-orb orb-2" />
                <div className="ambient-orb orb-3" />
            </div>

            {/* Overall progress bar */}
            <div className="game-progress-bar">
                <div className="game-progress-fill" style={{ width: `${progress}%` }} />
            </div>

            {/* HUD */}
            <HUD
                level={currentLevel}
                score={score}
                lives={lives}
                room={currentRoom}
                timeLeft={timeLeft}
                maxTime={baseTime}
                isPaused={isPaused}
                soundEnabled={soundEnabled}
                powerUps={powerUps}
                hasShield={hasShield}
                keysCount={keysCount}
                onTogglePause={handleTogglePause}
                onToggleSound={toggleSound}
                onShowAchievements={() => setShowAchievements(true)}
                onUsePowerUp={handleUsePowerUp}
            />

            {/* Battle Arena */}
            <div className="battle-arena">
                <div className={`fighter warrior ${battleState === 'warriorAttack' ? 'attacking' : ''} ${battleState === 'warriorDefend' ? 'defending' : ''} ${battleState === 'dragonAttack' || battleState === 'dragonSpecial' ? 'hit' : ''} ${battleState === 'warriorDie' ? 'dying' : ''}`}>
                    {hasShield && <div className="warrior-shield-aura"></div>}
                    <div className="fighter-main">
                        <span className="weapon shield">🛡️</span>
                        <span className="hero-face">🦸‍♂️</span>
                        <span className="weapon sword">⚔️</span>
                    </div>
                    <div className="fighter-label">{userName || 'Warrior'}</div>
                    {isCritical && <div className="critical-label">CRITICAL!</div>}
                </div>

                <div className={`fighter dragon ${battleState === 'dragonAttack' ? 'attacking' : ''} ${battleState === 'dragonSpecial' ? 'special-attacking' : ''} ${battleState === 'warriorAttack' ? 'hit' : ''} ${battleState === 'dragonDie' ? 'dying' : ''}`}>
                    <div className="fighter-emoji">🐉 🔥</div>
                    <div className="fighter-label">Nagshakthi</div>
                </div>

                {/* Visual Effects */}
                {battleState === 'warriorDefend' && <div className="effect shield-effect">🛡️</div>}
                {battleState === 'dragonAttack' && <div className="effect fire-breath">🔥🔥🔥</div>}
                {battleState === 'dragonSpecial' && (
                    <div className="effect special-attack-sequence">
                        <div className="charge-aura"></div>
                        <div className="mega-beam"></div>
                        <div className="impact-explosion">💀</div>
                    </div>
                )}
            </div>

            {/* Master Roshi Helper */}
            <div className={`master-roshi-container ${roshiState !== 'idle' ? 'active' : ''}`} onClick={handleHint}>
                <div className={`roshi-bubble ${roshiMessage ? 'visible' : ''}`}>
                    {roshiMessage || "Tap me for a hint!"}
                </div>
                <div className={`roshi-image ${roshiState}`}>👴🐢</div>
            </div>

            {/* Central Game Area */}
            <div className="game-central">
                {currentQuestion && (
                    <QuestionCard
                        question={currentQuestion}
                        selectedAnswer={selectedAnswer}
                        answerResult={answerResult}
                        onSelectAnswer={handleSelectAnswer}
                        isPaused={isPaused}
                        isTransitioning={isTransitioning}
                        showHint={showHint}
                        hintText={hintText}
                        onHint={handleHint}
                        resultMessage={resultMessage}
                        questionNumber={currentQuestionIndex + 1}
                        totalQuestions={35}
                    />
                )}
            </div>

            {/* Achievement Notification */}
            {newAchievement && (
                <div className="achievement-notification">
                    <div className="achievement-notif-icon">{newAchievement.icon}</div>
                    <div className="achievement-notif-text">
                        <span className="notif-label">Achievement Unlocked!</span>
                        <span className="notif-name">{newAchievement.name}</span>
                    </div>
                </div>
            )}

            {/* Cinematic Dragon Attack Overlay */}
            {dragonAttack && gameStatus === 'playing' && (
                <div className="dragon-attack-overlay">
                    <div className="dragon-flash"></div>

                    {/* Fire Breath Effect */}
                    <div className="fire-container">
                        <div className="fire-particle p1"></div>
                        <div className="fire-particle p2"></div>
                        <div className="fire-particle p3"></div>
                        <div className="fire-particle p4"></div>
                        <div className="fire-particle p5"></div>
                    </div>

                    {/* Dragon Silhouette/Eyes */}
                    <div className="dragon-visual">
                        <div className="dragon-eyes">
                            <div className="eye left"></div>
                            <div className="eye right"></div>
                        </div>
                        <div className="dragon-maw"></div>
                    </div>

                    {/* Blood Splatter Lens Effect */}
                    <div className="blood-overlay"></div>

                    {/* Screen Crack Effect */}
                    <div className="screen-crack"></div>

                    <div className="claw-marks">
                        <div className="claw claw-1"></div>
                        <div className="claw claw-2"></div>
                        <div className="claw claw-3"></div>
                    </div>

                    <h2 className="dragon-attack-text">DRAGON ATTACK!</h2>
                </div>
            )}

            {/* Motivational Quote Overlay */}
            {fullScreenQuote && (
                <div className="quote-overlay">
                    <div className="quote-content">
                        <div className="quote-roshi">👴🐢</div>
                        <div className="quote-icon">✨</div>
                        <h2 className="quote-text">"{fullScreenQuote}"</h2>
                        <div className="quote-label">Master Roshi's Wisdom</div>
                    </div>
                </div>
            )}

            {/* Pause Overlay */}
            {isPaused && (
                <div className="pause-overlay" onClick={handleTogglePause}>
                    <div className="pause-content">
                        <span className="pause-icon">⏸️</span>
                        <h2>Game Paused</h2>
                        <p>Click anywhere to resume</p>
                    </div>
                </div>
            )}

            {/* Achievements Modal */}
            {showAchievements && (
                <AchievementsModal
                    achievements={achievementDefinitions}
                    unlocked={unlockedAchievements}
                    onClose={() => setShowAchievements(false)}
                />
            )}

            {/* Game Over */}
            {gameStatus === 'gameOver' && (
                <GameOverOverlay
                    score={score}
                    level={currentLevel}
                    questionsAnswered={currentQuestionIndex}
                    keysCount={keysCount}
                    onRevive={handleRevive}
                    onRestart={handleRestart}
                />
            )}

            {/* Victory */}
            {gameStatus === 'victory' && (
                <VictoryOverlay
                    score={score}
                    onRestart={handleRestart}
                    gifts={collectedGifts}
                />
            )}
        </div>
    );
}
