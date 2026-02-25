export type Difficulty = "Primary 1-3" | "Primary 4-6" | "Secondary 1-3" | "Secondary 4-6";

export interface Question {
  originalWord: string;
  sentence: string;
  answer: string;
  hint: string;
}

export interface AnswerRecord {
  question: Question;
  userAnswer: string;
  isCorrect: boolean;
}

export type AppState = "setup" | "loading" | "quiz" | "result";
