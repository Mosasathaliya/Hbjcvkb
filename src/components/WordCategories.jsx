
import React, { useState, useEffect, useRef } from 'react';
import wordCategories from '../data/wordCategories.json';
import ttsService from '../services/ttsService.js';

const WordCategories = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);
  const [highlightedLetterIndex, setHighlightedLetterIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showArabicTranslation, setShowArabicTranslation] = useState(false);
  const utteranceRef = useRef(null);

  const handleSpeakWord = async (word) => {
    setHighlightedLetterIndex(-1); // Reset highlighting
    setIsPlaying(true);
    
    try {
      // Try Cloudflare MeloTTS first
      await ttsService.speak(word.english, 'EN-US', 0.8);
      setIsPlaying(false);
    } catch (error) {
      console.warn('Cloudflare TTS failed, falling back to browser TTS:', error);
      
      // Fallback to Web Speech API
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel(); // Stop any ongoing speech
        
        const utterance = new SpeechSynthesisUtterance(word.english);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1.0;
        utterance.volume = 0.9;
        
        utterance.onend = () => {
          setHighlightedLetterIndex(-1);
          setIsPlaying(false);
        };
        
        utterance.onerror = () => {
          setHighlightedLetterIndex(-1);
          setIsPlaying(false);
        };
        
        window.speechSynthesis.speak(utterance);
      } else {
        setIsPlaying(false);
        alert("Speech synthesis not supported in this browser.");
      }
    }
  };

  const handleSpeakLetterByLetter = async (word) => {
    setHighlightedLetterIndex(-1); // Reset highlighting
    setIsPlaying(true);
    
    try {
      // Try Cloudflare MeloTTS with highlighting first
      await ttsService.speakWithHighlighting(
        word.english, 
        (index) => setHighlightedLetterIndex(index),
        'EN-US',
        0.7
      );
      setIsPlaying(false);
    } catch (error) {
      console.warn('Cloudflare TTS with highlighting failed, falling back to browser TTS:', error);
      
      // Fallback to Web Speech API with manual highlighting
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel(); // Stop any ongoing speech
        
        let charIndex = 0;
        const speakNextLetter = () => {
          if (charIndex < word.english.length) {
            // Skip spaces and special characters
            if (word.english[charIndex] === ' ' || /[^a-zA-Z]/.test(word.english[charIndex])) {
              setHighlightedLetterIndex(charIndex);
              setTimeout(() => {
                charIndex++;
                speakNextLetter();
              }, 200);
              return;
            }
            
            setHighlightedLetterIndex(charIndex);
            const letterUtterance = new SpeechSynthesisUtterance(word.english[charIndex]);
            letterUtterance.lang = 'en-US';
            letterUtterance.rate = 0.6;
            letterUtterance.pitch = 1.2;
            letterUtterance.volume = 0.9;
            
            letterUtterance.onend = () => {
              charIndex++;
              setTimeout(() => {
                speakNextLetter();
              }, 300);
            };
            
            letterUtterance.onerror = () => {
              charIndex++;
              speakNextLetter();
            };
            
            window.speechSynthesis.speak(letterUtterance);
          } else {
            setHighlightedLetterIndex(-1);
            // After spelling, pronounce the whole word
            setTimeout(() => {
              handleSpeakWord(word);
            }, 500);
          }
        };
        speakNextLetter();
      } else {
        setIsPlaying(false);
        alert("Speech synthesis not supported in this browser.");
      }
    }
  };

  const toggleArabicTranslation = () => {
    setShowArabicTranslation(!showArabicTranslation);
  };

  // Function to get appropriate emoji for words
  const getEmojiForWord = (word) => {
    const emojiMap = {
      // Animals
      'Cat': '🐱', 'Dog': '🐶', 'Bird': '🐦', 'Fish': '🐟', 'Horse': '🐴',
      'Cow': '🐄', 'Sheep': '🐑', 'Pig': '🐷', 'Chicken': '🐔', 'Duck': '🦆',
      'Rabbit': '🐰', 'Mouse': '🐭', 'Elephant': '🐘', 'Lion': '🦁', 'Tiger': '🐅',
      'Bear': '🐻', 'Wolf': '🐺', 'Fox': '🦊', 'Deer': '🦌', 'Monkey': '🐵',
      'Giraffe': '🦒', 'Zebra': '🦓', 'Kangaroo': '🦘', 'Penguin': '🐧', 'Dolphin': '🐬',
      'Whale': '🐋', 'Shark': '🦈', 'Snake': '🐍', 'Frog': '🐸', 'Butterfly': '🦋',
      
      // Food & Drinks
      'Apple': '🍎', 'Banana': '🍌', 'Bread': '🍞', 'Rice': '🍚',
      'Milk': '🥛', 'Water': '💧', 'Tea': '🍵', 'Coffee': '☕', 'Juice': '🧃',
      'Meat': '🥩', 'Egg': '🥚', 'Cheese': '🧀', 'Butter': '🧈', 'Sugar': '🍯',
      'Salt': '🧂', 'Cake': '🎂', 'Cookie': '🍪', 'Pizza': '🍕', 'Burger': '🍔',
      'Sandwich': '🥪', 'Soup': '🍲', 'Salad': '🥗', 'Pasta': '🍝', 'Ice cream': '🍦',
      'Chocolate': '🍫', 'Honey': '🍯', 'Lemon': '🍋',
      
      // Colors
      'Red': '🔴', 'Blue': '🔵', 'Green': '🟢', 'Yellow': '🟡', 'Purple': '🟣',
      'Pink': '🩷', 'Black': '⚫', 'White': '⚪', 'Brown': '🤎', 'Gray': '🩶',
      'Silver': '🥈', 'Gold': '🥇', 'Violet': '🟣', 'Orange': '🟠',
      
      // Body Parts
      'Head': '👤', 'Eye': '👁️', 'Nose': '👃', 'Mouth': '👄', 'Ear': '👂',
      'Hair': '💇', 'Hand': '✋', 'Finger': '👆', 'Arm': '💪', 'Leg': '🦵',
      'Foot': '🦶', 'Heart': '❤️', 'Brain': '🧠', 'Tooth': '🦷', 'Tongue': '👅',
      
      // Family
      'Mother': '👩', 'Father': '👨', 'Sister': '👧', 'Brother': '👦', 'Son': '👶',
      'Daughter': '👧', 'Baby': '👶', 'Child': '🧒', 'Grandma': '👵', 'Grandpa': '👴',
      'Family': '👨‍👩‍👧‍👦',
      
      // Home & Furniture
      'House': '🏠', 'Room': '🏠', 'Door': '🚪', 'Window': '🪟', 'Bed': '🛏️',
      'Chair': '🪑', 'Table': '🪑', 'Sofa': '🛋️', 'Kitchen': '🍳', 'Bathroom': '🚿',
      'Television': '📺', 'Computer': '💻', 'Refrigerator': '🧊', 'Lamp': '💡',
      
      // Clothing
      'Shirt': '👕', 'Pants': '👖', 'Dress': '👗', 'Shoes': '👟', 'Hat': '👒',
      'Jacket': '🧥', 'Coat': '🧥', 'Socks': '🧦', 'Jeans': '👖', 'Tie': '👔',
      
      // Transportation
      'Car': '🚗', 'Bus': '🚌', 'Train': '🚂', 'Plane': '✈️', 'Bike': '🚲',
      'Boat': '⛵', 'Ship': '🚢', 'Truck': '🚚', 'Taxi': '🚕',
      
      // Weather
      'Sun': '☀️', 'Rain': '🌧️', 'Snow': '❄️', 'Wind': '💨', 'Cloud': '☁️',
      'Storm': '⛈️', 'Thunder': '⚡', 'Lightning': '⚡', 'Rainbow': '🌈',
      
      // Numbers
      'Zero': '0️⃣', 'One': '1️⃣', 'Two': '2️⃣', 'Three': '3️⃣', 'Four': '4️⃣',
      'Five': '5️⃣', 'Six': '6️⃣', 'Seven': '7️⃣', 'Eight': '8️⃣', 'Nine': '9️⃣',
      'Ten': '🔟',
      
      // Emotions
      'Happy': '😊', 'Sad': '😢', 'Angry': '😠', 'Excited': '🤩', 'Scared': '😨',
      'Surprised': '😲', 'Worried': '😟', 'Calm': '😌', 'Proud': '😤',
      
      // Actions
      'Run': '🏃', 'Walk': '🚶', 'Jump': '🤸', 'Sit': '🪑', 'Sleep': '😴',
      'Eat': '🍽️', 'Drink': '🥤', 'Read': '📖', 'Write': '✍️', 'Play': '🎮',
      
      // Default fallback
      default: '📝'
    };
    
    return emojiMap[word] || emojiMap.default;
  };

  return (
    <div className="p-4 bg-gradient-to-br from-purple-400 to-indigo-600 min-h-screen text-white">
      <h1 className="text-4xl font-bold text-center mb-8">Common English Words</h1>

      {/* Category List */}
      {!selectedCategory && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wordCategories.map(category => (
            <div
              key={category.id}
              className={`${category.color} p-6 rounded-lg shadow-lg cursor-pointer transform transition-transform hover:scale-105 flex flex-col items-center justify-center`}
              onClick={() => setSelectedCategory(category)}
            >
              <span className="text-5xl mb-2">{category.icon}</span>
              <h2 className="text-2xl font-semibold text-center">{category.name}</h2>
              <p className="text-lg text-center">({category.nameArabic})</p>
            </div>
          ))}
        </div>
      )}

      {/* Word List for Selected Category */}
      {selectedCategory && !selectedWord && (
        <div className="bg-white bg-opacity-20 p-6 rounded-lg shadow-xl">
          <button
            className="mb-4 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => setSelectedCategory(null)}
          >
            ← Back to Categories
          </button>
          <h2 className="text-3xl font-bold mb-6 text-center">{selectedCategory.name} ({selectedCategory.nameArabic})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {selectedCategory.words.map((word, index) => (
              <div
                key={index}
                className="bg-white bg-opacity-30 p-4 rounded-lg shadow-md cursor-pointer transform transition-transform hover:scale-105 flex flex-col items-center justify-center"
                onClick={() => setSelectedWord(word)}
              >
                <div className="w-20 h-20 flex items-center justify-center mb-2 text-4xl bg-white bg-opacity-20 rounded-lg">
                  {getEmojiForWord(word.english)}
                </div>
                <p className="text-xl font-semibold text-center">{word.english}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Word Pop-up */}
      {selectedWord && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white text-gray-800 p-8 rounded-lg shadow-2xl max-w-md w-full relative">
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl font-bold"
              onClick={() => {
                setSelectedWord(null);
                cancel(); // Stop speech when closing pop-up
                setHighlightedLetterIndex(-1);
              }}
            >
              &times;
            </button>
            <h3 className="text-4xl font-bold text-center mb-4">
              {selectedWord.english.split('').map((char, index) => (
                <span
                  key={index}
                  className={index === highlightedLetterIndex ? 'text-blue-600 animate-pulse' : ''}
                >
                  {char}
                </span>
              ))}
            </h3>
            <div className="w-48 h-48 flex items-center justify-center mx-auto mb-4 text-8xl bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl shadow-inner">
              {getEmojiForWord(selectedWord.english)}
            </div>
            <p className="text-2xl text-center mb-6">{selectedWord.arabic}</p>
            <div className="flex justify-center space-x-4 mb-4">
              <button
                className={`px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center ${isPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => handleSpeakLetterByLetter(selectedWord)}
                disabled={isPlaying}
              >
                <span className="mr-2">🔊</span> {isPlaying ? 'Speaking...' : 'Pronounce'}
              </button>
              <button
                className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex items-center"
                onClick={toggleArabicTranslation}
              >
                <span className="mr-2">📖</span> {showArabicTranslation ? 'Hide' : 'Show'} Arabic
              </button>
            </div>
            
            {/* Arabic Translation Display */}
            {showArabicTranslation && (
              <div className="bg-yellow-100 text-gray-800 p-4 rounded-lg border-2 border-yellow-300">
                <h4 className="text-lg font-semibold mb-2">Arabic Translation:</h4>
                <p className="text-2xl font-bold text-right" dir="rtl">{selectedWord.arabic}</p>
                <p className="text-sm text-gray-600 mt-2">Meaning in Arabic</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WordCategories;

