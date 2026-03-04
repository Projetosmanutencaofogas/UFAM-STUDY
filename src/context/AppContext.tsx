import React, { createContext, useContext, useState, useEffect } from 'react';
import { Subject, ScheduleItem } from '../types';
import { INITIAL_SUBJECTS, INITIAL_SCHEDULE } from '../constants';

interface AppContextType {
  hasMeditatedToday: boolean;
  setHasMeditatedToday: (value: boolean) => void;
  subjects: Subject[];
  toggleSubtopic: (subjectId: string, topicId: string, subtopicId: string) => void;
  schedule: ScheduleItem[];
  updateSchedule: (newSchedule: ScheduleItem[]) => void;
  recalculateRoute: () => void;
  isRecalculateModalOpen: boolean;
  openRecalculateModal: () => void;
  closeRecalculateModal: () => void;
  markTodayAsRecess: () => void;
  recessDays: string[];
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  userApiKey: string | null;
  setUserApiKey: (key: string | null) => void;
  completedRoutinesToday: string[];
  toggleRoutineCompleted: (id: string) => void;
  resetProgress: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasMeditatedToday, setHasMeditatedToday] = useState(false);
  const [isRecalculateModalOpen, setIsRecalculateModalOpen] = useState(false);
  const [userApiKey, setUserApiKey] = useState<string | null>(() => {
    return localStorage.getItem('ufam_gemini_api_key');
  });
  const [recessDays, setRecessDays] = useState<string[]>(() => {
    const saved = localStorage.getItem('ufam_recess_days');
    return saved ? JSON.parse(saved) : [];
  });
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('ufam_subjects_v2');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });
  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem('ufam_schedule_v2');
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULE;
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ufam_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [completedRoutinesToday, setCompletedRoutinesToday] = useState<string[]>(() => {
    const saved = localStorage.getItem('ufam_completed_routines');
    const savedDate = localStorage.getItem('ufam_completed_routines_date');
    const today = new Date().toDateString();
    
    if (savedDate === today && saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('ufam_completed_routines', JSON.stringify(completedRoutinesToday));
    localStorage.setItem('ufam_completed_routines_date', new Date().toDateString());
  }, [completedRoutinesToday]);

  useEffect(() => {
    if (userApiKey) {
      localStorage.setItem('ufam_gemini_api_key', userApiKey);
    } else {
      localStorage.removeItem('ufam_gemini_api_key');
    }
  }, [userApiKey]);

  useEffect(() => {
    localStorage.setItem('ufam_subjects_v2', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('ufam_schedule_v2', JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem('ufam_recess_days', JSON.stringify(recessDays));
  }, [recessDays]);

  useEffect(() => {
    localStorage.setItem('ufam_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Check if it's a new day to reset meditation
  useEffect(() => {
    const lastMeditation = localStorage.getItem('ufam_last_meditation');
    const today = new Date().toDateString();
    if (lastMeditation === today) {
      setHasMeditatedToday(true);
    } else {
      setHasMeditatedToday(false);
    }
  }, []);

  const handleSetMeditated = (value: boolean) => {
    setHasMeditatedToday(value);
    if (value) {
      localStorage.setItem('ufam_last_meditation', new Date().toDateString());
    } else {
      localStorage.removeItem('ufam_last_meditation');
    }
  };

  const toggleSubtopic = (subjectId: string, topicId: string, subtopicId: string) => {
    setSubjects((prev) =>
      prev.map((subject) => {
        if (subject.id !== subjectId) return subject;
        return {
          ...subject,
          topics: subject.topics.map((topic) => {
            if (topic.id !== topicId) return topic;
            return {
              ...topic,
              subtopics: topic.subtopics.map((sub) => {
                if (sub.id !== subtopicId) return sub;
                return { ...sub, completed: !sub.completed };
              }),
            };
          }),
        };
      })
    );
  };

  const updateSchedule = (newSchedule: ScheduleItem[]) => {
    setSchedule(newSchedule);
  };

  const recalculateRoute = () => {
    setIsRecalculateModalOpen(true);
  };

  const openRecalculateModal = () => setIsRecalculateModalOpen(true);
  const closeRecalculateModal = () => setIsRecalculateModalOpen(false);

  const markTodayAsRecess = () => {
    const today = new Date().toDateString();
    if (!recessDays.includes(today)) {
      setRecessDays([...recessDays, today]);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleRoutineCompleted = (id: string) => {
    setCompletedRoutinesToday(prev => 
      prev.includes(id) ? prev.filter(rId => rId !== id) : [...prev, id]
    );
  };

  const resetProgress = () => {
    if (window.confirm('Tem certeza que deseja reiniciar todo o seu progresso? Isso apagará todas as tarefas concluídas e restaurará o cronograma e as disciplinas para o estado inicial.')) {
      setHasMeditatedToday(false);
      setSubjects(INITIAL_SUBJECTS);
      setSchedule(INITIAL_SCHEDULE);
      setRecessDays([]);
      setCompletedRoutinesToday([]);
      localStorage.removeItem('ufam_last_meditation');
      localStorage.removeItem('ufam_subjects_v2');
      localStorage.removeItem('ufam_schedule_v2');
      localStorage.removeItem('ufam_recess_days');
      localStorage.removeItem('ufam_completed_routines');
      localStorage.removeItem('ufam_completed_routines_date');
      alert('Progresso reiniciado com sucesso!');
    }
  };

  return (
    <AppContext.Provider
      value={{
        hasMeditatedToday,
        setHasMeditatedToday: handleSetMeditated,
        subjects,
        toggleSubtopic,
        schedule,
        updateSchedule,
        recalculateRoute,
        isRecalculateModalOpen,
        openRecalculateModal,
        closeRecalculateModal,
        markTodayAsRecess,
        recessDays,
        theme,
        toggleTheme,
        userApiKey,
        setUserApiKey,
        completedRoutinesToday,
        toggleRoutineCompleted,
        resetProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
