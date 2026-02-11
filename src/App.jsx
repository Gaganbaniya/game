import { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import TutorialScreen from './components/TutorialScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('intro'); // intro, tutorial, game
  const [userName, setUserName] = useState('');

  const handleStart = (name) => {
    setUserName(name);
    setCurrentScreen('tutorial');
  };

  const handleTutorialComplete = () => {
    setCurrentScreen('game');
  };

  return (
    <>
      {currentScreen === 'intro' && <IntroScreen onStart={handleStart} />}
      {currentScreen === 'tutorial' && <TutorialScreen userName={userName} onComplete={handleTutorialComplete} />}
      {currentScreen === 'game' && <GameScreen userName={userName} />}
    </>
  );
}
