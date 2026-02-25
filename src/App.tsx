import React, { useState } from 'react';
import SetupScreen from './components/SetupScreen';
import QuizScreen from './components/QuizScreen';
import ResultScreen from './components/ResultScreen';
import { AppState, Difficulty, Question, AnswerRecord } from './types';
import { BookOpen } from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState<AppState>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = async (words: string[], difficulty: Difficulty) => {
    if (words.length > 10) {
      alert('Please provide a maximum of 10 words to ensure the quiz generates quickly.');
      // Only take the first 10 words
      words = words.slice(0, 10);
    }
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words, difficulty }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to generate questions');
      }

      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setAppState('quiz');
      } else {
        alert('Could not generate questions. Please try different words.');
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Error generating questions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = (newRecords: AnswerRecord[]) => {
    setRecords(newRecords);
    setAppState('result');
  };

  const handleRestart = () => {
    setAppState('setup');
    setQuestions([]);
    setRecords([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 font-sans selection:bg-indigo-200 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-indigo-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => appState !== 'quiz' && handleRestart()}>
            <div className="bg-indigo-600 p-2 rounded-xl shadow-md">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">
              VocabMaster AI
            </span>
          </div>
          {appState === 'quiz' && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to quit the current quiz?')) {
                  handleRestart();
                }
              }}
              className="text-sm font-semibold text-gray-500 hover:text-red-500 transition-colors px-4 py-2 rounded-lg hover:bg-red-50"
            >
              Quit Quiz
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {appState === 'setup' && (
          <SetupScreen onStart={handleStart} isLoading={isLoading} />
        )}
        
        {appState === 'quiz' && questions.length > 0 && (
          <QuizScreen questions={questions} onComplete={handleComplete} />
        )}
        
        {appState === 'result' && records.length > 0 && (
          <ResultScreen records={records} onRestart={handleRestart} />
        )}
      </main>
    </div>
  );
}
