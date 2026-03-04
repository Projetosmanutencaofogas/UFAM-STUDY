import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, RefreshCw, Trash2, CalendarPlus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ScheduleItem } from '../types';

const WEEK_DAYS = [
  { id: 1, label: 'Segunda', short: 'Seg' },
  { id: 2, label: 'Terça', short: 'Ter' },
  { id: 3, label: 'Quarta', short: 'Qua' },
  { id: 4, label: 'Quinta', short: 'Qui' },
  { id: 5, label: 'Sexta', short: 'Sex' },
  { id: 6, label: 'Sábado', short: 'Sáb' },
  { id: 0, label: 'Domingo', short: 'Dom' },
];

const ScheduleItemCard: React.FC<{ item: ScheduleItem; onUpdate: (item: ScheduleItem) => void; onDelete: (id: string) => void }> = ({ item, onUpdate, onDelete }) => {
  const [localItem, setLocalItem] = useState(item);

  useEffect(() => {
    setLocalItem(item);
  }, [item]);

  const handleBlur = () => {
    if (JSON.stringify(localItem) !== JSON.stringify(item)) {
      onUpdate(localItem);
    }
  };

  const toggleDay = (dayId: number) => {
    const newDays = localItem.days.includes(dayId)
      ? localItem.days.filter(d => d !== dayId)
      : [...localItem.days, dayId].sort();
    
    const updatedItem = { ...localItem, days: newDays };
    setLocalItem(updatedItem);
    onUpdate(updatedItem);
  };

  return (
    <div className="flex flex-col gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors relative group">
      <button 
        onClick={() => onDelete(item.id)}
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
        title="Excluir rotina"
      >
        <Trash2 size={18} />
      </button>
      <div className="flex flex-col md:flex-row md:items-center gap-4 pr-10">
        <div className="flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 p-2 rounded-xl min-w-[140px] shrink-0">
          <Clock size={18} className="shrink-0" />
          <div className="flex items-center gap-1">
            <input
              type="time"
              value={localItem.start}
              onChange={(e) => setLocalItem({ ...localItem, start: e.target.value })}
              onBlur={handleBlur}
              className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 w-[45px] text-center cursor-pointer"
            />
            <span className="text-sm opacity-80">-</span>
            <input
              type="time"
              value={localItem.end}
              onChange={(e) => setLocalItem({ ...localItem, end: e.target.value })}
              onBlur={handleBlur}
              className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 w-[45px] text-center cursor-pointer"
            />
          </div>
        </div>
        
        <div className="flex-1 flex flex-col gap-1 w-full">
          <input
            type="text"
            value={localItem.title}
            onChange={(e) => setLocalItem({ ...localItem, title: e.target.value })}
            onBlur={handleBlur}
            placeholder="Título"
            className="w-full bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded px-2 py-1 text-lg font-bold text-slate-800 dark:text-slate-100 transition-colors"
          />
          <input
            type="text"
            value={localItem.desc}
            onChange={(e) => setLocalItem({ ...localItem, desc: e.target.value })}
            onBlur={handleBlur}
            placeholder="Descrição"
            className="w-full bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded px-2 py-1 text-sm text-slate-500 dark:text-slate-400 transition-colors"
          />
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2 pl-0 md:pl-[156px]">
        {WEEK_DAYS.map(day => (
          <button
            key={day.id}
            onClick={() => toggleDay(day.id)}
            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
              localItem.days.includes(day.id)
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
            }`}
          >
            {day.short}
          </button>
        ))}
      </div>
    </div>
  );
};

export const Schedule: React.FC = () => {
  const { schedule, updateSchedule, recalculateRoute } = useAppContext();
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        syncToGoogleCalendar();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [schedule]);

  const handleGoogleSync = async () => {
    try {
      setIsSyncing(true);
      const statusRes = await fetch('/api/auth/status');
      const status = await statusRes.json();

      if (status.authenticated) {
        await syncToGoogleCalendar();
      } else {
        const response = await fetch('/api/auth/url');
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Falha ao obter URL de autenticação');
        }
        const { url } = await response.json();

        const authWindow = window.open(
          url,
          'oauth_popup',
          'width=600,height=700'
        );

        if (!authWindow) {
          alert('Por favor, permita popups para este site para conectar sua conta do Google.');
          setIsSyncing(false);
        }
      }
    } catch (error: any) {
      console.error('OAuth error:', error);
      alert('Erro: ' + error.message);
      setIsSyncing(false);
    }
  };

  const syncToGoogleCalendar = async () => {
    try {
      setIsSyncing(true);
      const response = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ schedule }),
      });

      if (!response.ok) {
        throw new Error('Falha ao sincronizar');
      }

      const data = await response.json();
      alert(`Sincronização concluída! ${data.eventsCreated} eventos foram criados na sua agenda para os próximos 7 dias.`);
    } catch (error) {
      console.error('Sync error:', error);
      alert('Erro ao sincronizar com o Google Agenda.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateItem = (updatedItem: ScheduleItem) => {
    const newSchedule = schedule.map((item) =>
      item.id === updatedItem.id ? updatedItem : item
    );
    updateSchedule(newSchedule);
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta rotina?')) {
      const newSchedule = schedule.filter((item) => item.id !== id);
      updateSchedule(newSchedule);
    }
  };

  const filteredSchedule = schedule
    .filter((item) => item.days.includes(activeDay))
    .sort((a, b) => {
      const timeA = a.start.split(':').map(Number);
      const timeB = b.start.split(':').map(Number);
      return timeA[0] * 60 + timeA[1] - (timeB[0] * 60 + timeB[1]);
    });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Cronograma</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Ajuste seus horários de estudo de acordo com sua rotina.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={handleGoogleSync}
            disabled={isSyncing}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors font-medium shadow-sm w-full md:w-auto disabled:opacity-50"
          >
            <CalendarPlus size={18} />
            {isSyncing ? 'Sincronizando...' : 'Sincronizar com Google Agenda'}
          </button>
          <button
            onClick={recalculateRoute}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-xl hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors font-medium shadow-sm w-full md:w-auto"
          >
            <RefreshCw size={18} />
            Recalcular Rota
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="p-6 pb-4">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="text-emerald-500" size={24} />
              Sua Rotina Semanal
            </h2>
          </div>
          
          <div className="flex overflow-x-auto hide-scrollbar px-4 pb-0">
            {WEEK_DAYS.map((day) => (
              <button
                key={day.id}
                onClick={() => setActiveDay(day.id)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeDay === day.id
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <span className="hidden sm:inline">{day.label}</span>
                <span className="sm:hidden">{day.short}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {filteredSchedule.length > 0 ? (
            filteredSchedule.map((item) => (
              <ScheduleItemCard key={item.id} item={item} onUpdate={handleUpdateItem} onDelete={handleDeleteItem} />
            ))
          ) : (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              Nenhum bloco de estudo programado para este dia.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
