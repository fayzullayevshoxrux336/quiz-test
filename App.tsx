
import React, { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { QUESTIONS } from './questions';
import { QuizState, QuizResult } from './types';
import { getPerformanceAdvice, explainQuestion } from './geminiService';

const COLORS = ['#10b981', '#ef4444'];

const App: React.FC = () => {
  const [state, setState] = useState<QuizState>('INTRO');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [explanation, setExplanation] = useState<{ [key: number]: string }>({});
  const [loadingExpl, setLoadingExpl] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'All') return QUESTIONS;
    return QUESTIONS.filter(q => q.category === selectedCategory);
  }, [selectedCategory]);

  const startQuiz = () => {
    setResults([]);
    setCurrentIdx(0);
    setState('QUIZ');
    setAiAdvice('');
    setExplanation({});
  };

  const handleAnswer = (optionIdx: number) => {
    const currentQ = filteredQuestions[currentIdx];
    const isCorrect = optionIdx === currentQ.correctAnswer;
    
    const newResult: QuizResult = {
      questionId: currentQ.id,
      userAnswer: optionIdx,
      isCorrect,
    };

    setResults(prev => [...prev, newResult]);

    if (currentIdx < filteredQuestions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setState('RESULT');
    }
  };

  const getScore = () => results.filter(r => r.isCorrect).length;

  useEffect(() => {
    if (state === 'RESULT') {
      const fetchAdvice = async () => {
        setLoadingAdvice(true);
        const advice = await getPerformanceAdvice(getScore(), filteredQuestions.length, results);
        setAiAdvice(advice || '');
        setLoadingAdvice(false);
      };
      fetchAdvice();
    }
  }, [state]);

  const handleExplain = async (qId: number, uIdx: number, cIdx: number) => {
    if (explanation[qId]) return;
    setLoadingExpl(qId);
    const q = QUESTIONS.find(q => q.id === qId);
    if (!q) return;
    const expl = await explainQuestion(q.text, q.options[uIdx], q.options[cIdx]);
    setExplanation(prev => ({ ...prev, [qId]: expl || 'Tushuntirish topilmadi.' }));
    setLoadingExpl(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-slate-50">
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 py-4 px-6 flex justify-between items-center z-50">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-800 hidden sm:block">C++ Logic Pro</h1>
        </div>
        {state === 'QUIZ' && (
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-500">
              {currentIdx + 1} / {filteredQuestions.length}
            </span>
            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
              <div 
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / filteredQuestions.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <main className="w-full max-w-2xl mt-20 mb-12">
        {state === 'INTRO' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100 animate-in fade-in zoom-in duration-500">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">Programming Mastery Quiz</h2>
            <p className="text-slate-600 mb-8">Yo'nalishni tanlang va bilimingizni sinab ko'ring:</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
              {[
                { id: 'All', label: 'Barcha savollar', icon: '🌟', count: QUESTIONS.length },
                { id: 'Math-Functions', label: 'Math (cmath)', icon: '📐', count: QUESTIONS.filter(q => q.category === 'Math-Functions').length },
                { id: 'Control-Flow', label: 'Shartlar & Sikllar', icon: '🔄', count: QUESTIONS.filter(q => q.category === 'Control-Flow').length },
                { id: 'C-Language', label: 'C Tili Basics', icon: '⚡', count: QUESTIONS.filter(q => q.category === 'C-Language').length },
                { id: 'CPP-Language', label: 'C++ Advanced', icon: '🛠️', count: QUESTIONS.filter(q => q.category === 'CPP-Language').length },
                { id: 'Number-Systems', label: 'Sanoq Sistemalari', icon: '🔢', count: QUESTIONS.filter(q => q.category === 'Number-Systems').length }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${
                    selectedCategory === cat.id ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="font-bold text-slate-700">{cat.label}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">
                    {cat.count} ta
                  </span>
                </button>
              ))}
            </div>

            <button 
              onClick={startQuiz}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-12 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-3"
            >
              <span>Testni Boshlash ({filteredQuestions.length} ta)</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
          </div>
        )}

        {state === 'QUIZ' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-100 min-h-[400px] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wider">
                  {filteredQuestions[currentIdx].category.replace('-', ' ')}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">ID: #{filteredQuestions[currentIdx].id}</span>
              </div>
              <div className="mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed whitespace-pre-wrap code-font bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {filteredQuestions[currentIdx].text}
                </h3>
              </div>
              
              <div className="space-y-3 flex-grow">
                {filteredQuestions[currentIdx].options.map((option, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="w-full text-left p-4 rounded-xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center group"
                  >
                    <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold mr-4 group-hover:bg-indigo-500 group-hover:text-white transition-colors shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-base font-medium text-slate-700 code-font break-all">{option}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {state === 'RESULT' && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 mb-6">
              <div className="flex flex-col md:flex-row items-center justify-between mb-8">
                <div className="text-center md:text-left">
                  <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Quiz Yakunlandi</h2>
                  <p className="text-slate-500 font-medium">To'g'ri javoblar: <span className="text-emerald-600 font-bold">{getScore()}</span> / {filteredQuestions.length}</p>
                </div>
                <div className="w-32 h-32 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'To\'g\'ri', value: getScore() },
                          { name: 'Noto\'g\'ri', value: filteredQuestions.length - getScore() }
                        ]}
                        innerRadius={35}
                        outerRadius={50}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {COLORS.map((color, index) => <Cell key={index} fill={color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="absolute text-xl font-bold">{Math.round((getScore() / filteredQuestions.length) * 100)}%</span>
                </div>
              </div>

              <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100 mb-8">
                <p className="text-xs font-bold text-indigo-600 uppercase mb-2 flex items-center">
                  <span className="mr-2">✨</span> AI Performance Analysis
                </p>
                {loadingAdvice ? (
                  <div className="h-4 w-32 bg-indigo-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-slate-700 italic text-sm leading-relaxed">"{aiAdvice}"</p>
                )}
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                <h3 className="font-bold text-slate-800 sticky top-0 bg-white py-2 z-10">Xatolar tahlili</h3>
                {results.filter(r => !r.isCorrect).map((res, i) => {
                  const q = QUESTIONS.find(question => question.id === res.questionId);
                  if (!q) return null;
                  return (
                    <div key={i} className="bg-slate-50 rounded-xl p-4 border border-slate-200 group">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-semibold text-slate-800 text-xs leading-snug pr-4 code-font line-clamp-2">{q.text}</p>
                        <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded shrink-0">#{q.id}</span>
                      </div>
                      <div className="flex flex-col gap-1 text-xs mb-3">
                        <span className="text-red-600 font-medium bg-red-50 p-1.5 rounded-lg border border-red-100">Sizniki: {q.options[res.userAnswer]}</span>
                        <span className="text-emerald-600 font-medium bg-emerald-50 p-1.5 rounded-lg border border-emerald-100">To'g'ri: {q.options[q.correctAnswer]}</span>
                      </div>
                      {!explanation[q.id] ? (
                        <button 
                          onClick={() => handleExplain(q.id, res.userAnswer, q.correctAnswer)}
                          disabled={loadingExpl === q.id}
                          className="text-indigo-600 text-[10px] font-bold hover:underline flex items-center"
                        >
                          {loadingExpl === q.id ? 'Yuklanmoqda...' : 'AI tushuntirishi'}
                          <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      ) : (
                        <div className="mt-2 text-xs text-slate-600 p-3 bg-white rounded-xl border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-top-1">
                          <p className="font-bold text-indigo-700 mb-1">Mantiq:</p>
                          {explanation[q.id]}
                        </div>
                      )}
                    </div>
                  );
                })}
                {results.every(r => r.isCorrect) && (
                  <div className="text-center py-12">
                    <span className="text-4xl mb-4 block">🏆</span>
                    <p className="text-emerald-600 font-black text-xl">HAMMASI TO'G'RI!</p>
                    <p className="text-slate-400 text-sm">Siz haqiqiy mastersiz.</p>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setState('INTRO')}
                className="w-full mt-10 bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95"
              >
                Menuga qaytish
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 w-full bg-white border-t border-slate-200 py-3 text-center text-[10px] text-slate-400 z-50">
        &copy; 2024 C++ Logic Pro - Barcha so'ralgan savollar (ID 231) muvaffaqiyatli yuklandi.
      </footer>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
};

export default App;
