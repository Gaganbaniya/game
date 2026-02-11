
import { useState, useEffect, useCallback } from 'react';
import './TutorialScreen.css';

export default function TutorialScreen({ userName, onComplete }) {
    const [step, setStep] = useState(0);

    const dialogues = [
        `Ah, welcome young ${userName}! I see the fire in your eyes.`,
        "I am Master Roshi. Listen closely to the rules of survival!",
        "Rule 1: Answer correctly to WEAKEN Nagshakthi's immense power.",
        "Rule 2: Wrong answers strengthen the beast and invite its WRATH!",
        "Rule 3: You have 3 LIVES. Lose them all, and your quest ends.",
        "Rule 4: Time is essence! Answer before the timer runs out.",
        "Need help? Tap on me during battle for a wise HINT.",
        "Now go! Use your knowledge to defeat Nagshakthi!"
    ];

    const handleNext = useCallback(() => {
        if (step < dialogues.length - 1) {
            setStep(prev => prev + 1);
        } else {
            onComplete();
        }
    }, [step, dialogues.length, onComplete]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Enter') {
                handleNext();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleNext]);

    return (
        <div className="tutorial-screen">
            <div className="tutorial-overlay">
                <div className="tutorial-content">
                    <div className="tutorial-roshi-container">
                        <div className="tutorial-roshi">👴🐢</div>
                    </div>

                    <div className="tutorial-dialogue-box">
                        <div className="dialogue-name">Master Roshi</div>
                        <p className="dialogue-text">
                            {dialogues[step]}
                        </p>
                        <button className="tutorial-next-btn" onClick={handleNext}>
                            {step < dialogues.length - 1 ? 'Next ▶' : 'Begin Quest ⚔️'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
