import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, CheckCircle2, XCircle, ChevronRight, RotateCcw } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useAppContext } from '../context/AppContext';

interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

interface SubtopicTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectTitle: string;
  topicTitle: string;
  subtopicTitle: string;
  onPass: () => void;
}

export const SubtopicTestModal: React.FC<SubtopicTestModalProps> = ({
  isOpen,
  onClose,
  subjectTitle,
  topicTitle,
  subtopicTitle,
  onPass,
}) => {
  const { userApiKey } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const generateTest = async () => {
    setLoading(true);
    setError(null);
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setScore(0);

    try {
      const apiKey = userApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('API Key não configurada. Adicione nas configurações.');

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `Gere 3 questões de múltipla escolha (nível de concurso público) sobre o seguinte assunto:
Módulo: ${subjectTitle}
Tópico: ${topicTitle}
Subtópico: ${subtopicTitle}

As questões devem ser rigorosas e testar o conhecimento real do candidato. Retorne em formato JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: 'O enunciado da questão' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '4 ou 5 opções de resposta',
                },
                correctAnswerIndex: { type: Type.INTEGER, description: 'O índice (0 a N) da resposta correta' },
                explanation: { type: Type.STRING, description: 'Explicação breve do porquê esta é a resposta correta' },
              },
              required: ['question', 'options', 'correctAnswerIndex', 'explanation'],
            },
          },
        },
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        setQuestions(parsed);
      } else {
        throw new Error('Resposta vazia da IA');
      }
    } catch (err) {
      console.error(err);
      setError('Falha ao gerar a prova. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      generateTest();
    }
  }, [isOpen]);

  const handleSelectOption = (qIndex: number, optIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleSubmit = () => {
    let currentScore = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswerIndex) {
        currentScore++;
      }
    });
    setScore(currentScore);
    setSubmitted(true);

    // Pass if >= 70% (e.g., 2 out of 3)
    if (currentScore >= Math.ceil(questions.length * 0.66)) {
      onPass();
    }
  };

  if (!isOpen) return null;

  const passed = score >= Math.ceil(questions.length * 0.66);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Prova de Conhecimento</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtopicTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-slate-400">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p>Gerando questões com IA...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={generateTest}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Tentar Novamente
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {questions.map((q, qIndex) => (
                <div key={qIndex} className="space-y-4">
                  <h3 className="font-medium text-slate-800 dark:text-slate-200">
                    {qIndex + 1}. {q.question}
                  </h3>
                  <div className="space-y-2">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = answers[qIndex] === optIndex;
                      const isCorrect = q.correctAnswerIndex === optIndex;
                      const showCorrect = submitted && isCorrect;
                      const showWrong = submitted && isSelected && !isCorrect;

                      return (
                        <button
                          key={optIndex}
                          onClick={() => handleSelectOption(qIndex, optIndex)}
                          disabled={submitted}
                          className={`w-full text-left p-4 rounded-xl border transition-all ${
                            showCorrect
                              ? 'bg-emerald-50 border-emerald-500 dark:bg-emerald-900/20 dark:border-emerald-500'
                              : showWrong
                              ? 'bg-red-50 border-red-500 dark:bg-red-900/20 dark:border-red-500'
                              : isSelected
                              ? 'bg-indigo-50 border-indigo-500 dark:bg-indigo-900/20 dark:border-indigo-500'
                              : 'bg-white border-slate-200 hover:border-indigo-300 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-indigo-700'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                              {showCorrect ? (
                                <CheckCircle2 className="text-emerald-500" size={18} />
                              ) : showWrong ? (
                                <XCircle className="text-red-500" size={18} />
                              ) : (
                                <div
                                  className={`w-4 h-4 rounded-full border ${
                                    isSelected
                                      ? 'border-4 border-indigo-500'
                                      : 'border-slate-300 dark:border-slate-600'
                                  }`}
                                />
                              )}
                            </div>
                            <span
                              className={`${
                                showCorrect
                                  ? 'text-emerald-900 dark:text-emerald-100'
                                  : showWrong
                                  ? 'text-red-900 dark:text-red-100'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {opt}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                      <strong>Explicação:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {!loading && !error && questions.length > 0 && (
          <div className="p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length < questions.length}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                Finalizar Prova
              </button>
            ) : (
              <div className="space-y-4">
                <div className={`p-4 rounded-xl flex items-center gap-3 ${passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                  {passed ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                  <div>
                    <h4 className="font-bold">{passed ? 'Aprovado!' : 'Reprovado'}</h4>
                    <p className="text-sm">Você acertou {score} de {questions.length} questões.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  {!passed && (
                    <button
                      onClick={generateTest}
                      className="flex-1 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={18} /> Refazer Prova
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    {passed ? 'Continuar Trilha' : 'Voltar aos Estudos'} <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
