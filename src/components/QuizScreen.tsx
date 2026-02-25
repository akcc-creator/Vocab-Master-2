import React, { useState, useEffect, useRef } from 'react';
import { Question, AnswerRecord } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import clsx from 'clsx';

interface QuizScreenProps {
  questions: Question[];
  onComplete: (records: AnswerRecord[]) => void;
}

export default function QuizScreen({ questions, onComplete }: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentIndex]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const isCorrect = inputValue.trim().toLowerCase() === currentQuestion.answer.toLowerCase();
    
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    setTimeout(() => {
      const newRecord: AnswerRecord = {
        question: currentQuestion,
        userAnswer: inputValue.trim(),
        isCorrect,
      };

      const updatedRecords = [...records, newRecord];
      setRecords(updatedRecords);

      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setInputValue('');
        setShowHint(false);
        setFeedback(null);
      } else {
        onComplete(updatedRecords);
      }
    }, 1000);
  };

  const renderSentence = () => {
    const parts = currentQuestion.sentence.split('___');
    return (
      <div className="text-2xl md:text-3xl font-medium leading-relaxed text-gray-800 flex flex-wrap items-center gap-2">
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            <span>{part}</span>
            {index < parts.length - 1 && (
              <div className="relative inline-block min-w-[120px]">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={feedback !== null}
                  className={clsx(
                    "w-full border-b-4 bg-transparent outline-none text-center transition-colors px-2 py-1",
                    feedback === null ? "border-indigo-400 focus:border-indigo-600 text-indigo-700" :
                    feedback === 'correct' ? "border-green-500 text-green-600 font-bold" :
                    "border-red-500 text-red-600 font-bold line-through"
                  )}
                  placeholder="?"
                />
                {feedback === 'incorrect' && (
                  <div className="absolute -bottom-8 left-0 w-full text-center text-green-600 font-bold text-lg animate-bounce">
                    {currentQuestion.answer}
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-semibold text-gray-500 mb-2">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(((currentIndex) / questions.length) * 100)}%</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex) / questions.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="bg-white rounded-3xl shadow-xl p-8 md:p-12 border-4 border-indigo-50 relative overflow-hidden"
        >
          {/* Feedback Overlay */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className={clsx(
                  "absolute top-4 right-4 p-3 rounded-full shadow-lg z-10",
                  feedback === 'correct' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                )}
              >
                {feedback === 'correct' ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-12">
            <div className="min-h-[150px] flex items-center justify-center">
              {renderSentence()}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t-2 border-gray-100">
              <button
                type="button"
                onClick={() => setShowHint(true)}
                disabled={showHint || feedback !== null}
                className="flex items-center gap-2 text-amber-500 hover:text-amber-600 font-medium px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors disabled:opacity-50"
              >
                <Lightbulb className="w-5 h-5" />
                {showHint ? "Hint revealed" : "Need a hint?"}
              </button>

              <button
                type="submit"
                disabled={!inputValue.trim() || feedback !== null}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
              >
                <span>{currentIndex === questions.length - 1 ? "Finish" : "Next"}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl text-amber-800"
                >
                  <p className="font-medium flex items-start gap-2">
                    <Lightbulb className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{currentQuestion.hint}</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
