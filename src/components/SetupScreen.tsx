import React, { useState, useRef } from 'react';
import { Camera, Upload, Play, Loader2, BookOpen } from 'lucide-react';
import { Difficulty } from '../types';
import { motion } from 'motion/react';

interface SetupScreenProps {
  onStart: (words: string[], difficulty: Difficulty) => void;
  isLoading: boolean;
}

export default function SetupScreen({ onStart, isLoading }: SetupScreenProps) {
  const [inputText, setInputText] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Primary 1-3');
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/extract-words', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to extract words');
      }

      const data = await response.json();
      if (data.words && data.words.length > 0) {
        setInputText((prev) => {
          const newText = prev ? `${prev}, ${data.words.join(', ')}` : data.words.join(', ');
          return newText;
        });
      } else {
        alert('No words found in the image.');
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Error extracting words from image.');
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleStart = () => {
    const words = inputText
      .split(/[,\n]+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0);

    if (words.length === 0) {
      alert('Please enter some words or upload an image first!');
      return;
    }

    if (words.length > 10) {
      alert('Please enter a maximum of 10 words at a time to ensure the quiz generates quickly.');
      return;
    }

    onStart(words, difficulty);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-indigo-100"
    >
      <div className="bg-indigo-500 p-6 text-white text-center">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
        <h1 className="text-3xl font-bold mb-2">VocabMaster AI</h1>
        <p className="text-indigo-100">Turn any words into a fun fill-in-the-blank quiz!</p>
      </div>

      <div className="p-8 space-y-8">
        {/* Input Section */}
        <div className="space-y-4">
          <label className="block text-lg font-semibold text-gray-700">
            1. Enter Words to Practice
          </label>
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g. apple, banana, cat, dog... or paste a list here"
              className="w-full h-32 p-4 border-2 border-indigo-100 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none text-lg"
              disabled={isLoading || isExtracting}
            />
            
            <div className="absolute bottom-4 right-4 flex gap-2">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isExtracting}
                className="flex items-center gap-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {isExtracting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
                <span>Scan Photo</span>
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Separate words with commas or new lines. You can also take a photo of a textbook!
          </p>
        </div>

        {/* Difficulty Section */}
        <div className="space-y-4">
          <label className="block text-lg font-semibold text-gray-700">
            2. Select Difficulty Level
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(['Primary 1-3', 'Primary 4-6', 'Secondary 1-3', 'Secondary 4-6'] as Difficulty[]).map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`p-3 rounded-xl border-2 font-medium text-sm transition-all ${
                  difficulty === level
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:border-indigo-200 text-gray-600'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStart}
          disabled={isLoading || isExtracting || !inputText.trim()}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xl font-bold py-4 rounded-2xl shadow-lg transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Generating Quiz...
            </>
          ) : (
            <>
              <Play className="w-6 h-6 fill-current" />
              Start Quiz!
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
