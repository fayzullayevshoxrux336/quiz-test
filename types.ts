
export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; // Index of options array
  explanation?: string;
  category: 'C-Language' | 'CPP-Language' | 'Number-Systems' | 'Control-Flow' | 'Math-Functions';
}

export interface QuizResult {
  questionId: number;
  userAnswer: number;
  isCorrect: boolean;
}

export type QuizState = 'INTRO' | 'QUIZ' | 'RESULT';
