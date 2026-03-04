import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react';

const FLASHCARDS = [
  { front: 'Quais são as formas de provimento originário?', back: 'Apenas a Nomeação.' },
  { front: 'O que é Reversão?', back: 'Retorno à atividade de servidor aposentado por invalidez ou no interesse da administração.' },
  { front: 'O que é Reintegração?', back: 'Reinvestidura do servidor estável no cargo anteriormente ocupado, quando invalidada a sua demissão por decisão administrativa ou judicial.' },
  { front: 'Qual a diferença entre Concussão e Corrupção Passiva?', back: 'Concussão: EXIGIR vantagem indevida. Corrupção Passiva: SOLICITAR ou RECEBER vantagem indevida.' },
  { front: 'O que é Peculato?', back: 'Apropriar-se o funcionário público de dinheiro, valor ou qualquer outro bem móvel, público ou particular, de que tem a posse em razão do cargo.' },
  { front: 'Quais os atributos do ato administrativo?', back: 'Presunção de legitimidade, Imperatividade, Autoexecutoriedade e Tipicidade (PATI).' },
];

export const Flashcards: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % FLASHCARDS.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + FLASHCARDS.length) % FLASHCARDS.length);
    }, 150);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[70vh]">
      <div className="text-center w-full">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Modo Deslocamento</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Flashcards rápidos para revisar no ônibus ou no trânsito.</p>
      </div>

      <div className="w-full relative perspective-1000 h-80 cursor-pointer" onClick={handleFlip}>
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={currentIndex + (isFlipped ? '-back' : '-front')}
            initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`absolute inset-0 w-full h-full rounded-3xl shadow-lg border-2 flex items-center justify-center p-8 text-center ${
              isFlipped
                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-100'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="flex flex-col items-center gap-4">
              <span className="text-sm font-bold uppercase tracking-widest opacity-50">
                {isFlipped ? 'Resposta' : 'Pergunta'}
              </span>
              <h2 className="text-2xl font-medium leading-relaxed">
                {isFlipped ? FLASHCARDS[currentIndex].back : FLASHCARDS[currentIndex].front}
              </h2>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between w-full px-4">
        <button
          onClick={handlePrev}
          className="p-4 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {currentIndex + 1} / {FLASHCARDS.length}
          </span>
          <button
            onClick={handleFlip}
            className="p-4 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800/50 transition-colors"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        <button
          onClick={handleNext}
          className="p-4 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};
