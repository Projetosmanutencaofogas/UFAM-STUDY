import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar as CalendarIcon, RefreshCw, AlertCircle, Bot, Loader2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getScheduleAdvice } from '../services/geminiService';

export const RecalculateModal: React.FC = () => {
  const { isRecalculateModalOpen, closeRecalculateModal, markTodayAsRecess, schedule } = useAppContext();
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [customReason, setCustomReason] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  const reasons = [
    'Compromisso familiar',
    'Trabalho extra / hora extra',
    'Cansaço / não me senti bem',
    'Evento / viagem',
    'Outro imprevisto'
  ];

  if (!isRecalculateModalOpen) return null;

  const handleGetAdvice = async () => {
    const reason = customReason.trim() || selectedReason;
    if (!reason) return;

    setIsLoadingAdvice(true);
    setAiAdvice(null);
    try {
      const advice = await getScheduleAdvice(reason, schedule);
      setAiAdvice(advice);
    } catch (error) {
      setAiAdvice("Erro ao obter conselho da IA.");
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden border border-amber-200 dark:border-amber-900/50 max-h-[90vh] flex flex-col"
        >
          <div className="p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-amber-600 dark:text-amber-500">
                <RefreshCw size={24} />
                Recalcular Rota
              </h2>
              <button
                onClick={closeRecalculateModal}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Aconteceu um imprevisto? Você pode pedir um conselho à IA para adaptar o dia ou marcar hoje como dia de recesso.
            </p>

            <div className="mb-6">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">O que aconteceu?</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {reasons.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => {
                      setSelectedReason(reason === selectedReason ? null : reason);
                      setCustomReason('');
                    }}
                    className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                      selectedReason === reason
                        ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-300'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-amber-200 hover:bg-amber-50 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 dark:hover:border-amber-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <textarea
                value={customReason}
                onChange={(e) => {
                  setCustomReason(e.target.value);
                  setSelectedReason(null);
                }}
                placeholder="Ou digite mais detalhes sobre o imprevisto..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none min-h-[80px]"
              />
            </div>

            <div className="flex gap-3 mb-6">
              <button
                onClick={handleGetAdvice}
                disabled={(!selectedReason && !customReason.trim()) || isLoadingAdvice}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {isLoadingAdvice ? <Loader2 className="animate-spin" size={20} /> : <Bot size={20} />}
                Pedir Conselho à IA
              </button>
              <button
                onClick={() => {
                  markTodayAsRecess();
                  closeRecalculateModal();
                }}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <CalendarIcon size={20} />
                Marcar como recesso
              </button>
            </div>

            {aiAdvice && (
              <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl p-5 mb-6">
                <h3 className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-2 mb-3">
                  <Bot size={20} />
                  Conselho do Assistente
                </h3>
                <div className="text-sm text-indigo-900 dark:text-indigo-100 whitespace-pre-wrap leading-relaxed">
                  {aiAdvice}
                </div>
              </div>
            )}

            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/50 rounded-xl p-4 flex items-start gap-3">
              <span className="text-amber-500 text-xl">💡</span>
              <p className="text-sm text-amber-800 dark:text-amber-400">
                <span className="font-bold">Lembre-se:</span> Ter responsabilidades é real. Um dia de pausa não desfaz semanas de estudo. O hábito é o que importa.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
