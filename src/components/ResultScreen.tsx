import React, { useEffect } from 'react';
import { AnswerRecord } from '../types';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, Check, X, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ResultScreenProps {
  records: AnswerRecord[];
  onRestart: () => void;
}

export default function ResultScreen({ records, onRestart }: ResultScreenProps) {
  const correctCount = records.filter((r) => r.isCorrect).length;
  const totalCount = records.length;
  const percentage = Math.round((correctCount / totalCount) * 100);

  useEffect(() => {
    if (percentage >= 50) {
      const duration = 3 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#6366f1', '#a855f7', '#ec4899']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#6366f1', '#a855f7', '#ec4899']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [percentage]);

  const getMessage = () => {
    if (percentage === 100) return "Perfect Score! You're a Vocab Master!";
    if (percentage >= 80) return "Excellent Work! Keep it up!";
    if (percentage >= 50) return "Good Job! A little more practice!";
    return "Don't give up! Try again!";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Score Card */}
      <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-10"></div>
        
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="inline-flex items-center justify-center w-24 h-24 bg-yellow-100 rounded-full mb-6 shadow-inner"
        >
          <Trophy className="w-12 h-12 text-yellow-500" />
        </motion.div>

        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
          {getMessage()}
        </h2>
        
        <div className="flex items-center justify-center gap-4 text-2xl font-bold text-gray-600 mb-8">
          <div className="bg-indigo-50 px-6 py-3 rounded-2xl border-2 border-indigo-100">
            <span className="text-indigo-600 text-5xl">{correctCount}</span>
            <span className="text-gray-400 mx-2">/</span>
            <span className="text-gray-500">{totalCount}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all active:scale-95"
        >
          <RotateCcw className="w-6 h-6" />
          Play Again
        </button>
      </div>

      {/* Review Section */}
      <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 border-t-8 border-indigo-100">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Star className="w-6 h-6 text-yellow-500 fill-current" />
          Review Your Answers
        </h3>
        
        <div className="space-y-4">
          {records.map((record, index) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className={`p-6 rounded-2xl border-2 ${
                record.isCorrect ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`mt-1 p-2 rounded-full ${
                  record.isCorrect ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'
                }`}>
                  {record.isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-lg font-medium text-gray-800">
                    {record.question.sentence.replace('___', `[${record.question.answer}]`)}
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className="bg-white px-3 py-1 rounded-lg shadow-sm border border-gray-100 font-medium text-gray-600">
                      Original Word: <span className="text-indigo-600">{record.question.originalWord}</span>
                    </span>
                    {!record.isCorrect && (
                      <span className="bg-white px-3 py-1 rounded-lg shadow-sm border border-red-100 font-medium text-gray-600">
                        Your Answer: <span className="text-red-500 line-through">{record.userAnswer}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
