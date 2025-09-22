
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Volume2, SkipForward, SkipBack, Play, Pause, Star, Heart, Sparkles } from 'lucide-react';
import ttsService from '../services/ttsService.js';
import '../App.css';

// Alphabet data with example words
const alphabetData = [
  { letter: 'A', word: 'Apple', emoji: '🍎', sound: 'ay', color: 'text-red-500' },
  { letter: 'B', word: 'Ball', emoji: '⚽', sound: 'bee', color: 'text-blue-500' },
  { letter: 'C', word: 'Cat', emoji: '🐱', sound: 'see', color: 'text-orange-500' },
  { letter: 'D', word: 'Dog', emoji: '🐶', sound: 'dee', color: 'text-brown-500' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', sound: 'ee', color: 'text-gray-500' },
  { letter: 'F', word: 'Fish', emoji: '🐟', sound: 'eff', color: 'text-blue-400' },
  { letter: 'G', word: 'Giraffe', emoji: '🦒', sound: 'jee', color: 'text-yellow-600' },
  { letter: 'H', word: 'House', emoji: '🏠', sound: 'aych', color: 'text-green-600' },
  { letter: 'I', word: 'Ice cream', emoji: '🍦', sound: 'eye', color: 'text-pink-400' },
  { letter: 'J', word: 'Juice', emoji: '🧃', sound: 'jay', color: 'text-orange-400' },
  { letter: 'K', word: 'Kite', emoji: '🪁', sound: 'kay', color: 'text-purple-500' },
  { letter: 'L', word: 'Lion', emoji: '🦁', sound: 'ell', color: 'text-yellow-500' },
  { letter: 'M', word: 'Mouse', emoji: '🐭', sound: 'em', color: 'text-gray-600' },
  { letter: 'N', word: 'Nest', emoji: '🪺', sound: 'en', color: 'text-brown-400' },
  { letter: 'O', word: 'Orange', emoji: '🍊', sound: 'oh', color: 'text-orange-500' },
  { letter: 'P', word: 'Penguin', emoji: '🐧', sound: 'pee', color: 'text-blue-600' },
  { letter: 'Q', word: 'Queen', emoji: '👸', sound: 'cue', color: 'text-purple-600' },
  { letter: 'R', word: 'Rainbow', emoji: '🌈', sound: 'ar', color: 'rainbow-text' },
  { letter: 'S', word: 'Sun', emoji: '☀️', sound: 'ess', color: 'text-yellow-400' },
  { letter: 'T', word: 'Tree', emoji: '🌳', sound: 'tee', color: 'text-green-500' },
  { letter: 'U', word: 'Umbrella', emoji: '☂️', sound: 'you', color: 'text-blue-500' },
  { letter: 'V', word: 'Violin', emoji: '🎻', sound: 'vee', color: 'text-purple-400' },
  { letter: 'W', word: 'Whale', emoji: '🐋', sound: 'double-you', color: 'text-blue-700' },
  { letter: 'X', word: 'X-ray', emoji: '🩻', sound: 'ex', color: 'text-gray-700' },
  { letter: 'Y', word: 'Yellow', emoji: '💛', sound: 'why', color: 'text-yellow-500' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓', sound: 'zee', color: 'text-black' }
];

// Fun encouraging messages
const encouragementMessages = [
  "Great job! 🌟",
  "You're amazing! 🎉",
  "Keep learning! 📚",
  "Fantastic! ✨",
  "Well done! 👏",
  "Super! 🚀",
  "Excellent! 🏆"
];

const AlphabetGame = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [encouragementText, setEncouragementText] = useState('');
  const [letterAnimation, setLetterAnimation] = useState('');
  const [score, setScore] = useState(0);
  const [gameMode, setGameMode] = useState('explore'); // 'explore', 'quiz'
  const [quizTarget, setQuizTarget] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const audioRef = useRef(null);
  const currentLetter = alphabetData[currentIndex];

  // Auto-play functionality
  useEffect(() => {
    if (autoPlay) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % alphabetData.length);
        playSound();
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [autoPlay]);

  // Letter animation trigger
  useEffect(() => {
    setLetterAnimation('letter-pop');
    const timer = setTimeout(() => setLetterAnimation(''), 600);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  const nextLetter = () => {
    setCurrentIndex((prev) => (prev + 1) % alphabetData.length);
    showEncouragementMessage();
  };

  const prevLetter = () => {
    setCurrentIndex((prev) => (prev - 1 + alphabetData.length) % alphabetData.length);
    showEncouragementMessage();
  };

  const playSound = async () => {
    setIsPlaying(true);
    
    try {
      // Try Cloudflare MeloTTS first
      const textToSpeak = `${currentLetter.letter}. ${currentLetter.word}`;
      await ttsService.speak(textToSpeak, 'EN-US', 0.8);
      setIsPlaying(false);
    } catch (error) {
      console.warn('Cloudflare TTS failed, falling back to browser TTS:', error);
      
      // Fallback to Web Speech API
      if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(`${currentLetter.letter}. ${currentLetter.word}`);
        utterance.rate = 0.6;
        utterance.pitch = 1.3;
        utterance.volume = 0.8;
        
        utterance.onend = () => {
          setIsPlaying(false);
        };
        
        utterance.onerror = () => {
          setIsPlaying(false);
        };
        
        speechSynthesis.speak(utterance);
      } else {
        // Final fallback
        setTimeout(() => setIsPlaying(false), 1500);
      }
    }
    
    // Show celebration effect
    triggerCelebration();
  };

  const toggleAutoPlay = () => {
    setAutoPlay(!autoPlay);
    if (!autoPlay) {
      playSound();
    }
  };

  const showEncouragementMessage = () => {
    const message = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
    setEncouragementText(message);
    setShowEncouragement(true);
    setScore(prev => prev + 1);
    
    setTimeout(() => {
      setShowEncouragement(false);
    }, 2000);
  };

  const startQuizMode = () => {
    setGameMode('quiz');
    const randomIndex = Math.floor(Math.random() * alphabetData.length);
    setQuizTarget(alphabetData[randomIndex]);
    setCurrentIndex(0); // Reset to start
  };

  const handleQuizAnswer = (selectedLetter) => {
    if (selectedLetter.letter === quizTarget.letter) {
      setScore(prev => prev + 10);
      showEncouragementMessage();
      triggerCelebration();
      
      // Start new quiz after delay
      setTimeout(() => {
        const randomIndex = Math.floor(Math.random() * alphabetData.length);
        setQuizTarget(alphabetData[randomIndex]);
      }, 2000);
    }
  };

  const triggerCelebration = () => {
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 1000);
  };

  const resetGame = () => {
    setGameMode('explore');
    setQuizTarget(null);
    setCurrentIndex(0);
    setScore(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 p-4 relative overflow-hidden">
      {/* Floating decorative elements */}
      <div className="absolute top-10 left-10 text-4xl animate-bounce" style={{animationDelay: '0s'}}>⭐</div>
      <div className="absolute top-20 right-20 text-3xl animate-bounce" style={{animationDelay: '1s'}}>🎈</div>
      <div className="absolute bottom-20 left-20 text-3xl animate-bounce" style={{animationDelay: '2s'}}>🌟</div>
      <div className="absolute bottom-10 right-10 text-4xl animate-bounce" style={{animationDelay: '0.5s'}}>🎨</div>

      {/* Header */}
      <div className="text-center mb-8 relative z-10">
        <h1 className="text-4xl md:text-6xl font-bold text-purple-600 mb-2 wiggle-animation">
          🎓 Alphabet Adventure 🎓
        </h1>
        <p className="text-lg text-gray-600 mb-4">Learn letters with fun and sounds!</p>
        
        {/* Score and Game Mode */}
        <div className="flex justify-center items-center gap-4 mb-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
            <span className="text-purple-600 font-bold">Score: {score}</span>
          </div>
          <Button
            onClick={gameMode === 'explore' ? startQuizMode : resetGame}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full px-6 py-2 shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            {gameMode === 'explore' ? 'Quiz Mode' : 'Explore Mode'}
          </Button>
        </div>
      </div>

      {/* Quiz Mode Display */}
      {gameMode === 'quiz' && quizTarget && (
        <Card className="max-w-2xl mx-auto mb-6 shadow-xl border-4 border-yellow-300 bg-yellow-50/90 backdrop-blur-sm">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-yellow-700 mb-4">
              🎯 Find the letter that starts with:
            </h2>
            <div className="flex items-center justify-center gap-4">
              <span className="text-6xl">{quizTarget.emoji}</span>
              <div>
                <h3 className="text-3xl font-bold text-gray-800">{quizTarget.word}</h3>
                <Button 
                  onClick={() => {
                    if ('speechSynthesis' in window) {
                      const utterance = new SpeechSynthesisUtterance(quizTarget.word);
                      utterance.rate = 0.7;
                      speechSynthesis.speak(utterance);
                    }
                  }}
                  className="mt-2 bg-yellow-500 hover:bg-yellow-600 text-white"
                >
                  <Volume2 className="h-4 w-4 mr-1" />
                  Hear Word
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Letter Display */}
      <div className="max-w-4xl mx-auto relative z-10">
        {gameMode === 'explore' && (
          <Card className="mb-8 shadow-2xl border-4 border-purple-200 bg-white/90 backdrop-blur-sm glow-effect">
            <CardContent className="p-8 text-center relative">
              {/* Celebration overlay */}
              {showCelebration && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-6xl animate-ping">🎉</div>
                </div>
              )}
              
              {/* Large Letter Display */}
              <div className="mb-6">
                <div className={`text-9xl md:text-[12rem] font-bold ${currentLetter.color} mb-4 ${letterAnimation} hover:animate-pulse transition-all duration-300 cursor-pointer select-none letter-hover`}
                     onClick={playSound}>
                  {currentLetter.letter}
                </div>
                
                {/* Word and Emoji */}
                <div className="flex items-center justify-center gap-4 mb-6">
                  <span className="text-6xl float-animation responsive-emoji">
                    {currentLetter.emoji}
                  </span>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-800 responsive-word">
                      {currentLetter.word}
                    </h2>
                    <p className="text-lg text-gray-600">
                      starts with "{currentLetter.letter}"
                    </p>
                  </div>
                </div>

                {/* Sound Button */}
                <Button 
                  onClick={playSound}
                  className={`bg-green-500 hover:bg-green-600 text-white text-xl px-8 py-4 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 button-hover ${isPlaying ? 'loading-spin' : ''}`}
                  disabled={isPlaying}
                >
                  <Volume2 className={`mr-2 h-6 w-6 ${isPlaying ? 'sound-wave' : ''}`} />
                  {isPlaying ? 'Playing...' : 'Say It!'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Controls */}
        {gameMode === 'explore' && (
          <div className="flex justify-center items-center gap-4 mb-8">
            <Button 
              onClick={prevLetter}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 button-hover"
            >
              <SkipBack className="h-5 w-5" />
            </Button>

            <Button 
              onClick={toggleAutoPlay}
              className={`px-6 py-3 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 button-hover ${
                autoPlay ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'
              } text-white`}
            >
              {autoPlay ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span className="ml-2">{autoPlay ? 'Stop' : 'Auto Play'}</span>
            </Button>

            <Button 
              onClick={nextLetter}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 button-hover"
            >
              <SkipForward className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Alphabet Grid */}
        <Card className="shadow-xl border-2 border-purple-100 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <h3 className="text-2xl font-bold text-center mb-4 text-purple-600">
              {gameMode === 'quiz' ? 'Click the correct letter!' : 'Click any letter to explore!'}
            </h3>
            <div className="grid grid-cols-6 md:grid-cols-13 gap-2">
              {alphabetData.map((item, index) => (
                <Button
                  key={item.letter}
                  onClick={() => {
                    if (gameMode === 'quiz') {
                      handleQuizAnswer(item);
                    } else {
                      setCurrentIndex(index);
                      showEncouragementMessage();
                    }
                  }}
                  className={`aspect-square text-xl font-bold rounded-lg transition-all duration-200 transform hover:scale-110 button-hover ${
                    gameMode === 'explore' && index === currentIndex
                      ? 'bg-purple-500 text-white shadow-lg scale-110 pulse-active'
                      : gameMode === 'quiz' && quizTarget && item.letter === quizTarget.letter
                      ? 'bg-green-500 text-white shadow-lg animate-pulse'
                      : 'bg-gray-100 hover:bg-purple-100 text-purple-600'
                  }`}
                >
                  {item.letter}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Progress Indicator */}
        {gameMode === 'explore' && (
          <div className="mt-8 text-center">
            <div className="bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 inline-block shadow-lg">
              <span className="text-lg font-semibold text-purple-600">
                Letter {currentIndex + 1} of {alphabetData.length}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Encouragement Message */}
      {showEncouragement && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="bg-yellow-400 text-white text-2xl font-bold px-8 py-4 rounded-full shadow-2xl animate-bounce">
            {encouragementText}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center mt-12 text-gray-600 relative z-10">
        <p className="text-sm flex items-center justify-center gap-2">
          <Star className="h-4 w-4 text-yellow-500" />
          Keep learning and have fun!
          <Heart className="h-4 w-4 text-red-500" />
        </p>
      </div>
    </div>
  );
};

export default AlphabetGame;

