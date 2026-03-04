import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useAppContext } from '../context/AppContext';

interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const Simulator: React.FC = () => {
  const { userApiKey } = useAppContext();
  const [topic, setTopic] = useState('Conhecimentos Gerais');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const generateQuestions = async () => {
    setIsLoading(true);
    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setIsFinished(false);

    try {
      const apiKey = userApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('API Key não configurada. Adicione nas configurações.');

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Gere 3 questões de múltipla escolha (A, B, C, D) nível concurso público (Técnico Administrativo UFAM) sobre o tema: ${topic}.`;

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
                text: { type: Type.STRING, description: 'O enunciado da questão.' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'As 4 alternativas da questão.',
                },
                correctIndex: { type: Type.INTEGER, description: 'O índice (0 a 3) da alternativa correta.' },
                explanation: { type: Type.STRING, description: 'Explicação detalhada da resposta correta.' },
              },
              required: ['text', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const generatedQuestions = JSON.parse(response.text || '[]');
      setQuestions(generatedQuestions);
    } catch (error) {
      console.error('Erro ao gerar questões:', error);
      alert('Erro ao gerar questões. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
    if (index === questions[currentQuestion].correctIndex) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setIsFinished(true);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Simulador de Questões</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Gere simulados personalizados com a Inteligência Artificial.</p>
      </div>

      {questions.length === 0 && !isLoading && (
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 text-center space-y-6">
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setTopic('Conhecimentos Gerais')}
              className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                topic === 'Conhecimentos Gerais'
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-2 border-transparent hover:bg-slate-100 dark:hover:bg-slate-600'
              }`}
            >
              Conhecimentos Gerais
            </button>
            <button
              onClick={() => setTopic('Conhecimentos Específicos')}
              className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                topic === 'Conhecimentos Específicos'
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-2 border-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-2 border-transparent hover:bg-slate-100 dark:hover:bg-slate-600'
              }`}
            >
              Conhecimentos Específicos
            </button>
          </div>
          <button
            onClick={generateQuestions}
            className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-bold shadow-lg shadow-emerald-500/30"
          >
            <PlayCircle size={24} />
            Gerar Simulado
          </button>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <RefreshCw className="animate-spin text-emerald-500" size={48} />
          <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">A IA está elaborando as questões...</p>
        </div>
      )}

      {questions.length > 0 && !isFinished && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
            <span>Questão {currentQuestion + 1} de {questions.length}</span>
            <span>Acertos: {score}</span>
          </div>

          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h2 className="text-xl font-medium text-slate-800 dark:text-slate-100 leading-relaxed mb-8">
              {questions[currentQuestion].text}
            </h2>

            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === questions[currentQuestion].correctIndex;
                const showStatus = selectedAnswer !== null;

                let btnClass = 'bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300';
                
                if (showStatus) {
                  if (isCorrect) {
                    btnClass = 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-400';
                  } else if (isSelected && !isCorrect) {
                    btnClass = 'bg-red-50 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-400';
                  } else {
                    btnClass = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 opacity-50';
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    disabled={showStatus}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${btnClass}`}
                  >
                    <span>{option}</span>
                    {showStatus && isCorrect && <CheckCircle className="text-emerald-500" size={20} />}
                    {showStatus && isSelected && !isCorrect && <XCircle className="text-red-500" size={20} />}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 p-6 rounded-2xl"
              >
                <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-2">Explicação:</h3>
                <p className="text-blue-700 dark:text-blue-400 leading-relaxed">
                  {questions[currentQuestion].explanation}
                </p>
                <button
                  onClick={handleNext}
                  className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {currentQuestion < questions.length - 1 ? 'Próxima Questão' : 'Ver Resultado'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {isFinished && (
        <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 text-center space-y-6">
          <div className="w-24 h-24 mx-auto bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center">
            <CheckCircle size={48} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Simulado Concluído!</h2>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Você acertou <span className="font-bold text-emerald-500">{score}</span> de {questions.length} questões.
          </p>
          <button
            onClick={generateQuestions}
            className="mt-8 inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-bold shadow-lg shadow-emerald-500/30"
          >
            <RefreshCw size={20} />
            Gerar Novo Simulado
          </button>
        </div>
      )}
    </div>
  );
};
