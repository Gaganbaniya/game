import { useCallback, useRef, useState } from 'react';

export function useSound() {
    const [soundEnabled, setSoundEnabled] = useState(true);
    const audioContextRef = useRef(null);

    const getAudioContext = useCallback(() => {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioContextRef.current;
    }, []);

    const playSound = useCallback((type) => {
        if (!soundEnabled) return;
        try {
            const audioContext = getAudioContext();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            switch (type) {
                case 'correct':
                    oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(783.99, audioContext.currentTime + 0.08);
                    oscillator.frequency.exponentialRampToValueAtTime(1046.5, audioContext.currentTime + 0.15);
                    gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.2);
                    break;
                case 'wrong':
                    oscillator.type = 'sawtooth';
                    oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.3);
                    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.4);
                    break;
                case 'levelUp':
                    oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(659.25, audioContext.currentTime + 0.1);
                    oscillator.frequency.exponentialRampToValueAtTime(783.99, audioContext.currentTime + 0.2);
                    oscillator.frequency.exponentialRampToValueAtTime(1046.5, audioContext.currentTime + 0.3);
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.4);
                    break;
                case 'gameOver':
                    oscillator.type = 'sawtooth';
                    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.8);
                    gainNode.gain.setValueAtTime(0.25, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.8);
                    break;
                case 'tick':
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.05);
                    break;
                case 'powerup':
                    oscillator.type = 'triangle';
                    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.15);
                    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.2);
                    break;
                case 'hint':
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(900, audioContext.currentTime + 0.1);
                    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.15);
                    break;
                default:
                    break;
            }
        } catch {
            // Silently fail if audio context unavailable
        }
    }, [soundEnabled, getAudioContext]);

    const musicNodesRef = useRef([]);
    const musicSchedulerRef = useRef(null);
    const musicGainRef = useRef(null);

    const toggleSound = useCallback(() => {
        setSoundEnabled(prev => !prev);
    }, []);

    const stopMusic = useCallback(() => {
        if (musicSchedulerRef.current) {
            clearTimeout(musicSchedulerRef.current);
            musicSchedulerRef.current = null;
        }
        musicNodesRef.current.forEach(node => {
            try { node.stop(); } catch { /* ignore */ }
            try { node.disconnect(); } catch { /* ignore */ }
        });
        musicNodesRef.current = [];
    }, []);

    const playNote = (ctx, freq, time, duration, vol = 0.1) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.frequency.value = freq;
        osc.type = 'triangle'; // Softer than sawtooth, gamey feel

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.05);
        gain.gain.linearRampToValueAtTime(0, time + duration - 0.05);

        osc.connect(gain);
        gain.connect(musicGainRef.current);

        osc.start(time);
        osc.stop(time + duration);

        osc.onended = () => {
            // Remove from active nodes list to prevent memory leak
            musicNodesRef.current = musicNodesRef.current.filter(n => n !== osc);
        };

        musicNodesRef.current.push(osc);
    };

    const startMusic = useCallback(() => {
        if (!soundEnabled) return;
        const ctx = getAudioContext();

        // Resume context if suspended (browser policy)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        stopMusic();

        // Master music volume
        if (!musicGainRef.current) {
            musicGainRef.current = ctx.createGain();
            musicGainRef.current.gain.value = 0.3; // Background level
            musicGainRef.current.connect(ctx.destination);
        }

        let nextNoteTime = ctx.currentTime;
        const tempo = 120;
        const secondsPerBeat = 60.0 / tempo;

        // Adventurous Melody Sequence (C Minor / Heroic)
        // Bass: C2 (65.41), G2 (98.00), Eb2 (77.78), F2 (87.31)
        // Melody: C4(261.6), Eb4(311.1), G4(392.0), Bb4(466.1), C5(523.2)

        const sequenceLength = 16; // 4 bars of 4 beats
        let step = 0;

        const schedule = () => {
            // Schedule ahead
            while (nextNoteTime < ctx.currentTime + 0.5) {
                // Bass Line (Marching)
                if (step % 4 === 0) playNote(ctx, 65.41, nextNoteTime, secondsPerBeat, 0.2); // C2
                if (step % 4 === 2) playNote(ctx, 98.00, nextNoteTime, secondsPerBeat, 0.15); // G2

                // Melody Line
                if (step === 0) playNote(ctx, 261.63, nextNoteTime, secondsPerBeat * 2, 0.1); // C4
                if (step === 2) playNote(ctx, 311.13, nextNoteTime, secondsPerBeat * 2, 0.1); // Eb4
                if (step === 4) playNote(ctx, 392.00, nextNoteTime, secondsPerBeat * 2, 0.1); // G4
                if (step === 6) playNote(ctx, 311.13, nextNoteTime, secondsPerBeat, 0.1); // Eb4
                if (step === 7) playNote(ctx, 261.63, nextNoteTime, secondsPerBeat, 0.1); // C4

                if (step === 8) playNote(ctx, 233.08, nextNoteTime, secondsPerBeat * 2, 0.1); // Bb3
                if (step === 10) playNote(ctx, 261.63, nextNoteTime, secondsPerBeat * 2, 0.1); // C4
                if (step === 12) playNote(ctx, 196.00, nextNoteTime, secondsPerBeat * 4, 0.1); // G3

                // Arpeggio / Ostinato
                if (step % 2 === 0) playNote(ctx, 523.25, nextNoteTime, 0.1, 0.05); // High C tick

                nextNoteTime += secondsPerBeat;
                step = (step + 1) % sequenceLength;
            }
            musicSchedulerRef.current = setTimeout(schedule, 100);
        };

        schedule();
    }, [soundEnabled, getAudioContext, stopMusic]);

    return { soundEnabled, toggleSound, playSound, startMusic, stopMusic };
}
