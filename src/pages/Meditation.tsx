import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const Meditation: React.FC = () => {
  const { hasMeditatedToday, setHasMeditatedToday } = useAppContext();
  const [timeLeft, setTimeLeft] = useState(40 * 60); // 40 minutes
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setHasMeditatedToday(true);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, setHasMeditatedToday]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(40 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((40 * 60 - timeLeft) / (40 * 60)) * 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">🧘 Modo Meditação</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Horário: 04:30 às 05:10. Prepare sua mente para absorver o conteúdo. O estudo só será liberado após a conclusão.
        </p>
      </div>

      <div className="relative w-72 h-72 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            className="text-slate-100 dark:text-slate-800 stroke-current"
            strokeWidth="4"
            fill="transparent"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            className="text-emerald-500 stroke-current"
            strokeWidth="4"
            fill="transparent"
            strokeDasharray="283"
            strokeDashoffset={283 - (283 * progress) / 100}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-6xl font-mono font-light text-slate-800 dark:text-white tracking-tighter">
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={resetTimer}
          className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <RotateCcw size={24} />
        </button>
        <button
          onClick={toggleTimer}
          className="p-6 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/30"
        >
          {isActive ? <Pause size={32} /> : <Play size={32} className="ml-2" />}
        </button>
        <button
          onClick={() => {
            setTimeLeft(0);
            setIsActive(false);
            setHasMeditatedToday(true);
          }}
          className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          title="Pular (Apenas para teste)"
        >
          <CheckCircle2 size={24} />
        </button>
      </div>

      {hasMeditatedToday && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-6 py-4 rounded-2xl flex items-center gap-3 font-medium border border-emerald-200 dark:border-emerald-800/50"
        >
          <CheckCircle2 size={24} />
          Meditação concluída hoje. Conteúdo de estudo liberado!
        </motion.div>
      )}
    </div>
  );
};
