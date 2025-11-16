import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Play, Pause, Target, Clock, Award, BookOpen, Shuffle, MousePointer } from 'lucide-react';
import { TypingDisplay } from '../components/TypingDisplay';
import { useTypingGame } from '../hooks/useTypingGame';
import { getRandomTypingText } from '../utils/typingUtils';
import { formatTime } from '../utils/typingUtils';
import { practiceCategories, getRandomTextFromCategory } from '../utils/practiceCategories';

export const SoloPractice: React.FC = () => {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [textLength, setTextLength] = useState(100);
  const [selectedCategory, setSelectedCategory] = useState('random');
  const [cursorStyle, setCursorStyle] = useState<'highlight' | 'caret'>('highlight');
  const [practiceText, setPracticeText] = useState(getRandomTypingText('medium'));
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [bestWPM, setBestWPM] = useState(() => {
    const saved = localStorage.getItem('bestWPM');
    return saved ? parseInt(saved) : 0;
  });

  const userId = 'solo_player';
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isGameStarted && !showResults) {
      inputRef.current?.focus();
    }
  }, [isGameStarted, showResults]);

  const {
    typedText,
    currentPosition,
    wpm,
    accuracy,
    errors,
    isCompleted,
    elapsedTime,
    errorPositions,
    handleKeyPress,
    resetGame,
    isGameActive
  } = useTypingGame({
    text: practiceText,
    userId,
    onComplete: (progress) => {
      setIsGameStarted(false);
      setShowResults(true);
      
      // Update best WPM if current is better
      if (progress.wpm > bestWPM) {
        setBestWPM(progress.wpm);
        localStorage.setItem('bestWPM', progress.wpm.toString());
      }
    }
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isGameStarted && !isCompleted) {
      e.preventDefault();
      handleKeyPress(e.key);
    }
  };

  useEffect(() => {
    if (!isGameStarted || showResults) return;
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (!isGameStarted || showResults) return;
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') {
        if (e.key !== 'Tab') e.preventDefault();
        e.stopPropagation();
        handleKeyPress(e.key === 'Enter' ? '\n' : e.key);
      }
    };
    window.addEventListener('keydown', onWindowKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onWindowKeyDown, { capture: true } as any);
  }, [isGameStarted, showResults, handleKeyPress]);

  const startNewPractice = () => {
    let newText;
    if (selectedCategory === 'random') {
      newText = getRandomTypingText(difficulty);
    } else {
      newText = getRandomTextFromCategory(selectedCategory);
    }
    setPracticeText(newText);
    setIsGameStarted(true);
    setShowResults(false);
    resetGame();
  };

  const resetPractice = () => {
    setIsGameStarted(false);
    setShowResults(false);
    resetGame();
  };

  const handleDifficultyChange = (newDifficulty: 'easy' | 'medium' | 'hard') => {
    setDifficulty(newDifficulty);
    let newText;
    if (selectedCategory === 'random') {
      newText = getRandomTypingText(newDifficulty);
    } else {
      newText = getRandomTextFromCategory(selectedCategory);
    }
    setPracticeText(newText);
    resetPractice();
  };

  const handleTextLengthChange = (length: number) => {
    setTextLength(length);
    // For demo purposes, we'll use the same text but in real app we'd generate text of specific length
    resetPractice();
  };

  const difficultyOptions = [
    { value: 'easy', label: 'Easy', color: 'bg-green-100 text-green-800', activeColor: 'bg-green-600 text-white' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800', activeColor: 'bg-yellow-600 text-white' },
    { value: 'hard', label: 'Hard', color: 'bg-red-100 text-red-800', activeColor: 'bg-red-600 text-white' }
  ];

  const textLengthOptions = [
    { value: 50, label: 'Short' },
    { value: 100, label: 'Medium' },
    { value: 200, label: 'Long' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </button>
            
            <h1 className="text-2xl font-bold text-gray-900">Solo Practice</h1>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-yellow-500" />
                <span className="text-sm font-medium text-gray-700">
                  Best: {bestWPM} WPM
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Settings Panel */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <MousePointer className="w-4 h-4 inline mr-2" />
              Cursor Style
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setCursorStyle('highlight')}
                className={`${cursorStyle === 'highlight' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} px-4 py-2 rounded-lg font-medium transition-colors`}
              >
                Highlight
              </button>
              <button
                onClick={() => setCursorStyle('caret')}
                className={`${cursorStyle === 'caret' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} px-4 py-2 rounded-lg font-medium transition-colors`}
              >
                Caret
              </button>
            </div>
          </div>
          {/* Practice Category Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <BookOpen className="w-4 h-4 inline mr-2" />
              Practice Category
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <button
                onClick={() => {
                  setSelectedCategory('random');
                  const newText = getRandomTypingText(difficulty);
                  setPracticeText(newText);
                  resetPractice();
                }}
                className={`
                  p-3 rounded-lg border-2 transition-all duration-200 text-left
                  ${selectedCategory === 'random'
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center mb-1">
                  <Shuffle className="w-4 h-4 text-purple-600 mr-2" />
                  <span className="font-medium text-sm">Random</span>
                </div>
                <p className="text-xs text-gray-600">Mixed content</p>
              </button>
              
              {practiceCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      const newText = getRandomTextFromCategory(category.id);
                      setPracticeText(newText);
                      resetPractice();
                    }}
                    className={`
                      p-3 rounded-lg border-2 transition-all duration-200 text-left
                      ${selectedCategory === category.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="flex items-center mb-1">
                      <Icon className="w-4 h-4 text-purple-600 mr-2" />
                      <span className="font-medium text-sm">{category.name}</span>
                    </div>
                    <p className="text-xs text-gray-600">{category.description}</p>
                    <span className={`
                      inline-block px-2 py-1 rounded text-xs font-medium mt-1
                      ${category.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                        category.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    `}>
                      {category.difficulty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Difficulty Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Target className="w-4 h-4 inline mr-2" />
                Difficulty Level
              </label>
              <div className="flex space-x-2">
                {difficultyOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleDifficultyChange(option.value as 'easy' | 'medium' | 'hard')}
                    className={`
                      flex-1 py-2 px-4 rounded-lg font-medium transition-colors
                      ${difficulty === option.value 
                        ? option.activeColor 
                        : option.color + ' hover:opacity-80'
                      }
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Length Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Clock className="w-4 h-4 inline mr-2" />
                Text Length
              </label>
              <div className="flex space-x-2">
                {textLengthOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleTextLengthChange(option.value)}
                    className={`
                      flex-1 py-2 px-4 rounded-lg font-medium transition-colors
                      ${textLength === option.value 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Practice Area */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          {!isGameStarted && !showResults && (
            <div className="text-center py-12">
              <div className="mb-8">
                <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="w-10 h-10 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Ready to Practice?
                </h2>
                <p className="text-gray-600 mb-6">
                  Click the button below to start your typing practice session.
                </p>
              </div>
              
              <button
                onClick={startNewPractice}
                className="inline-flex items-center px-8 py-4 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors text-lg"
              >
                <Play className="w-5 h-5 mr-2" />
                Start Practice
              </button>
            </div>
          )}

          {isGameStarted && !showResults && (
            <div>
              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-3xl font-bold text-purple-600">{wpm}</div>
                  <div className="text-sm text-purple-700">WPM</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{accuracy}%</div>
                  <div className="text-sm text-green-700">Accuracy</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{formatTime(elapsedTime)}</div>
                  <div className="text-sm text-blue-700">Time</div>
                </div>
              </div>

              {/* Typing Display */}
              <div className="mb-6">
              <TypingDisplay
                text={practiceText}
                typedText={typedText}
                currentPosition={currentPosition}
                errorPositions={errorPositions}
                cursorStyle={cursorStyle}
                className="mb-4"
              />
              </div>

              {/* Progress Info */}
              <div className="flex justify-between items-center mb-6">
                <div className="text-sm text-gray-600">
                  Progress: {currentPosition}/{practiceText.length} characters
                </div>
                <div className="text-sm text-gray-600">
                  Errors: {errors}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={resetPractice}
                  className="flex items-center px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </button>
              </div>
            </div>
          )}

          {showResults && (
            <div className="text-center py-8">
              <div className="mb-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🎉</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Practice Complete!
                </h2>
                <p className="text-gray-600 mb-6">
                  Great job! Here are your results:
                </p>
              </div>

              {/* Results Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
                <div className="text-center p-6 bg-purple-50 rounded-lg">
                  <div className="text-3xl font-bold text-purple-600">{wpm}</div>
                  <div className="text-sm text-purple-700">Final WPM</div>
                </div>
                <div className="text-center p-6 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{accuracy}%</div>
                  <div className="text-sm text-green-700">Final Accuracy</div>
                </div>
                <div className="text-center p-6 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{errors}</div>
                  <div className="text-sm text-blue-700">Total Errors</div>
                </div>
              </div>

              {/* Best WPM Achievement */}
              {wpm >= bestWPM && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md mx-auto">
                  <div className="flex items-center justify-center space-x-2">
                    <Award className="w-5 h-5 text-yellow-600" />
                    <span className="text-yellow-800 font-medium">
                      New Personal Best! {bestWPM} WPM
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={resetPractice}
                  className="flex items-center px-6 py-3 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </button>
                <button
                  onClick={startNewPractice}
                  className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Play className="w-4 h-4 mr-2" />
                  New Text
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      
    </div>
  );
};

export default SoloPractice;
