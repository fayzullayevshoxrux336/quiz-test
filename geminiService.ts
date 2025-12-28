
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function getPerformanceAdvice(score: number, total: number, results: any[]) {
  if (!process.env.API_KEY) return "AI feedback unavailable. Please check API configuration.";

  const prompt = `
    Analyze a student's C/C++ and Number Systems quiz performance.
    Score: ${score} out of ${total}.
    Results: ${JSON.stringify(results.slice(0, 10))}
    Provide a professional, encouraging summary in Uzbek (no more than 3 sentences) 
    focusing on what areas to improve (Operators, C++ Basics, or Number Systems).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Xatolik yuz berdi. Iltimos keyinroq urinib ko'ring.";
  }
}

export async function explainQuestion(questionText: string, userAnswer: string, correctAnswer: string) {
  const prompt = `
    Explain the following programming concept in Uzbek:
    Question: ${questionText}
    Student answered: ${userAnswer}
    Correct answer: ${correctAnswer}
    
    Provide a clear, educational explanation in 2-3 sentences.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "Tushuntirish olishda xatolik yuz berdi.";
  }
}
