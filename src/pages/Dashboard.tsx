import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, CheckCircle, Clock, Calendar, Plus, RotateCcw, CalendarDays } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ScheduleItem } from '../types';
import { AddRoutineModal } from '../components/AddRoutineModal';

export const Dashboard: React.FC = () => {
  const { 
    subjects, 
    recalculateRoute, 
    hasMeditatedToday, 
    setHasMeditatedToday,
    schedule, 
    updateSchedule, 
    recessDays,
    completedRoutinesToday,
    toggleRoutineCompleted,
    resetProgress
  } = useAppContext();
  const [currentSchedule, setCurrentSchedule] = useState<ScheduleItem | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const isRecessToday = recessDays.includes(new Date().toDateString());

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      if (isRecessToday) {
        setCurrentSchedule(null);
        return;
      }

      const currentDay = now.getDay();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const timeInMinutes = currentHour * 60 + currentMinute;

      const active = schedule.find(item => {
        if (!item.days.includes(currentDay)) return false;
        
        const [startH, startM] = item.start.split(':').map(Number);
        const [endH, endM] = item.end.split(':').map(Number);
        
        const startInMinutes = startH * 60 + startM;
        const endInMinutes = endH * 60 + endM;
        
        return timeInMinutes >= startInMinutes && timeInMinutes < endInMinutes;
      });

      setCurrentSchedule(active || null);
    }, 1000);

    return () => clearInterval(timer);
  }, [schedule, isRecessToday]);

  const calculateProgress = (subjectId: string) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return 0;

    let totalSubtopics = 0;
    let completedSubtopics = 0;

    subject.topics.forEach((topic) => {
      topic.subtopics.forEach((sub) => {
        totalSubtopics++;
        if (sub.completed) completedSubtopics++;
      });
    });

    return totalSubtopics === 0 ? 0 : Math.round((completedSubtopics / totalSubtopics) * 100);
  };

  const getOverallProgress = () => {
    let total = 0;
    let completed = 0;

    subjects.forEach((subject) => {
      subject.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          total++;
          if (sub.completed) completed++;
        });
      });
    });

    return total === 0 ? 0 : Math.round((completed / total) * 100);
  };

  const handleAddRoutine = (newItem: ScheduleItem) => {
    const newSchedule = [...schedule, newItem].sort((a, b) => {
      const aMins = parseInt(a.start.split(':')[0]) * 60 + parseInt(a.start.split(':')[1]);
      const bMins = parseInt(b.start.split(':')[0]) * 60 + parseInt(b.start.split(':')[1]);
      return aMins - bMins;
    });
    updateSchedule(newSchedule);
  };

  const getDuration = (start: string, end: string) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    const diffMins = (endH * 60 + endM) - (startH * 60 + startM);
    
    if (diffMins < 60) return `${diffMins}MIN`;
    const h = Math.floor(diffMins / 60);
    const m = diffMins % 60;
    return m > 0 ? `${h}H${m}M` : `${h}H`;
  };

  const getDailyDurations = () => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const durations = [0, 0, 0, 0, 0, 0, 0];

    schedule.forEach(item => {
      const [startH, startM] = item.start.split(':').map(Number);
      const [endH, endM] = item.end.split(':').map(Number);
      const diffMins = (endH * 60 + endM) - (startH * 60 + startM);
      
      item.days.forEach(day => {
        durations[day] += diffMins;
      });
    });

    return days.map((day, index) => {
      const h = Math.floor(durations[index] / 60);
      const m = durations[index] % 60;
      return {
        day,
        durationStr: durations[index] === 0 ? 'Livre' : (m > 0 ? `${h}h${m}m` : `${h}h`),
        isToday: index === currentTime.getDay()
      };
    });
  };

  const dailyDurations = getDailyDurations();

  const todaysSchedule = schedule
    .filter(s => s.days.includes(currentTime.getDay()))
    .sort((a, b) => {
      const aMins = parseInt(a.start.split(':')[0]) * 60 + parseInt(a.start.split(':')[1]);
      const bMins = parseInt(b.start.split(':')[0]) * 60 + parseInt(b.start.split(':')[1]);
      return aMins - bMins;
    });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Acompanhe seu progresso rumo à aprovação.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
          <button
            onClick={recalculateRoute}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-xl hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors font-medium shadow-sm w-full sm:w-auto"
            title="Atrasou? Clique para reajustar os blocos de hoje a partir do horário atual."
          >
            <RefreshCw size={18} />
            Recalcular Rota
          </button>
          <button
            onClick={resetProgress}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors font-medium shadow-sm w-full sm:w-auto"
            title="Apagar todo o progresso e voltar ao início."
          >
            <RotateCcw size={18} />
            Reiniciar Progresso
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1 md:col-span-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Calendar size={24} />
              Cronograma Inteligente
            </h2>
            {isRecessToday ? (
              <>
                <p className="text-emerald-50 mb-4">
                  Hoje é um dia de recesso. Descanse e recarregue as energias!
                </p>
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center">
                  <p className="font-medium text-lg">Modo Recesso Ativado</p>
                  <p className="text-sm text-emerald-100 mt-1">Nenhuma tarefa será acumulada. Amanhã você continua de onde parou.</p>
                </div>
              </>
            ) : (
              <>
                <p className="text-emerald-50 mb-4">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - O que você deve estudar agora:
                </p>
                {currentSchedule ? (
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-lg">{currentSchedule.title}</span>
                      <span className="bg-emerald-400/30 text-emerald-50 px-3 py-1 rounded-full text-sm font-bold">
                        {currentSchedule.start} - {currentSchedule.end}
                      </span>
                    </div>
                    <p className="text-emerald-50">{currentSchedule.desc}</p>
                  </div>
                ) : (
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center">
                    <p className="font-medium">Tempo Livre / Descanso</p>
                    <p className="text-sm text-emerald-100 mt-1">Aproveite para recarregar as energias ou adiantar alguma matéria.</p>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="w-full md:w-auto bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 min-w-[200px]">
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-emerald-100">Próximos Blocos</h3>
            <div className="space-y-2">
              {isRecessToday ? (
                <div className="text-center text-emerald-100 text-sm py-4">
                  Sem blocos hoje
                </div>
              ) : (
                schedule
                  .filter(s => {
                  if (!s.days.includes(currentTime.getDay())) return false;
                  const [startH, startM] = s.start.split(':').map(Number);
                  const startInMinutes = startH * 60 + startM;
                  const currentInMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
                  return startInMinutes > currentInMinutes;
                })
                .sort((a, b) => {
                  const aMins = parseInt(a.start.split(':')[0]) * 60 + parseInt(a.start.split(':')[1]);
                  const bMins = parseInt(b.start.split(':')[0]) * 60 + parseInt(b.start.split(':')[1]);
                  return aMins - bMins;
                })
                .slice(0, 3)
                .map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="truncate max-w-[120px]" title={s.title}>{s.title}</span>
                  <span className="text-emerald-200 font-mono text-xs">{s.start}</span>
                </div>
              )))}
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-3 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <CalendarDays className="text-emerald-500" size={20} />
            Calendário da Semana e Duração
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
            {dailyDurations.map((day, idx) => (
              <div 
                key={idx} 
                className={`flex flex-col items-center justify-center p-4 rounded-xl border ${
                  day.isToday 
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' 
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700'
                }`}
              >
                <span className={`text-sm font-semibold mb-1 ${day.isToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {day.day}
                </span>
                <span className={`text-lg font-bold ${day.isToday ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                  {day.durationStr}
                </span>
                {day.isToday && (
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-500 mt-1">Hoje</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <CheckCircle className="text-emerald-500" size={20} />
            Progresso Geral
          </h2>
          <div className="flex items-center justify-center mb-8">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="text-slate-100 dark:text-slate-700 stroke-current"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="text-emerald-500 stroke-current transition-all duration-1000 ease-out"
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={`${getOverallProgress() * 2.83} 283`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-slate-800 dark:text-white">{getOverallProgress()}%</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Concluído</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Clock size={20} />
              Rotina Diária
            </h2>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              title="Adicionar nova rotina"
            >
              <Plus size={18} />
            </button>
          </div>
          <p className="text-emerald-50 text-sm mb-4">Seu compromisso diário com a aprovação.</p>
          
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/10 space-y-2 flex-1 overflow-y-auto max-h-[250px] custom-scrollbar">
            {todaysSchedule.length > 0 ? (
              todaysSchedule.map((item) => {
                const isMeditation = item.title.toLowerCase().includes('medita');
                const isCompleted = completedRoutinesToday.includes(item.id) || (isMeditation && hasMeditatedToday);

                return (
                  <div 
                    key={item.id} 
                    onClick={() => {
                      if (isMeditation) {
                        setHasMeditatedToday(!hasMeditatedToday);
                      } else {
                        toggleRoutineCompleted(item.id);
                      }
                    }}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                      isCompleted ? 'bg-emerald-500/20' : 'hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-lg">{item.type === 'study' ? '📚' : item.type === 'work' ? '🛠️' : item.type === 'commute' ? '🚌' : item.type === 'rest' ? '🧘' : '📝'}</span>
                      <span className={`font-medium text-sm truncate max-w-[160px] ${isCompleted ? 'text-emerald-100 line-through opacity-70' : 'text-white'}`} title={item.title}>
                        {item.title} ({item.start})
                      </span>
                    </div>
                    {isCompleted ? (
                      <span className="bg-emerald-400/30 text-emerald-50 px-2 py-1 rounded text-xs font-bold">FEITO</span>
                    ) : (
                      <span className="bg-white/10 px-2 py-1 rounded text-xs font-bold text-white">
                        {getDuration(item.start, item.end)}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center text-emerald-100 text-sm py-4">
                Nenhuma rotina cadastrada para hoje.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg font-semibold mb-6">Progresso por Disciplina</h2>
        <div className="space-y-6">
          {subjects.map((subject) => {
            const progress = calculateProgress(subject.id);
            return (
              <div key={subject.id}>
                <div className="flex justify-between items-end mb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{subject.title}</span>
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-3 rounded-full ${
                      progress === 100 ? 'bg-emerald-500' : 'bg-teal-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AddRoutineModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddRoutine}
      />
    </div>
  );
};
