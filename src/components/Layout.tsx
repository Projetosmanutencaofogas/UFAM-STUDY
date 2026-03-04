import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Timer, 
  BookOpen, 
  BookA, 
  Link as LinkIcon, 
  Layers, 
  FileText, 
  MessageSquare,
  Menu,
  X,
  Moon,
  Sun,
  Calendar,
  Settings
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ApiKeyModal } from './ApiKeyModal';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { theme, toggleTheme, hasMeditatedToday } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  useEffect(() => {
    const checkMeditationTime = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const timeInMinutes = currentHour * 60 + currentMinute;
      
      const startMeditation = 4 * 60 + 30; // 04:30
      const endMeditation = 5 * 60 + 10; // 05:10

      if (timeInMinutes >= startMeditation && timeInMinutes <= endMeditation && !hasMeditatedToday) {
        if (activeTab !== 'meditation') {
          setActiveTab('meditation');
        }
      }
    };

    checkMeditationTime();
    const interval = setInterval(checkMeditationTime, 60000); // check every minute
    return () => clearInterval(interval);
  }, [hasMeditatedToday, activeTab, setActiveTab]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, requiresMeditation: false },
    { id: 'schedule', label: 'Cronograma', icon: Calendar, requiresMeditation: false },
    { id: 'meditation', label: 'Meditação', icon: Timer, requiresMeditation: false },
    { id: 'trails', label: 'Trilhas', icon: BookOpen, requiresMeditation: true },
    { id: 'glossary', label: 'Glossário', icon: BookA, requiresMeditation: false },
    { id: 'hub', label: 'Materiais', icon: LinkIcon, requiresMeditation: false },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, requiresMeditation: true },
    { id: 'simulator', label: 'Simulador', icon: FileText, requiresMeditation: true },
    { id: 'pdfchat', label: 'PDF Chat', icon: MessageSquare, requiresMeditation: true },
  ];

  const handleNavClick = (id: string, requiresMeditation: boolean) => {
    if (requiresMeditation && !hasMeditatedToday) {
      alert('Você precisa concluir a meditação diária antes de acessar este conteúdo!');
      setActiveTab('meditation');
    } else {
      setActiveTab(id);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300`}>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-800 shadow-sm z-20">
        <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          UFAM Study
        </h1>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-16 left-0 right-0 bg-white dark:bg-slate-800 shadow-lg z-10 border-t border-slate-100 dark:border-slate-700"
          >
            <div className="flex flex-col p-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id, item.requiresMeditation)}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    activeTab === item.id
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  } ${item.requiresMeditation && !hasMeditatedToday ? 'opacity-50' : ''}`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {item.requiresMeditation && !hasMeditatedToday && (
                    <span className="ml-auto text-xs bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded-full">Bloqueado</span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 h-screen sticky top-0">
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            UFAM Study
          </h1>
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto pb-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id, item.requiresMeditation)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium shadow-sm'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300'
              } ${item.requiresMeditation && !hasMeditatedToday ? 'opacity-50' : ''}`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-emerald-500' : ''} />
              <span>{item.label}</span>
              {item.requiresMeditation && !hasMeditatedToday && (
                <span className="ml-auto text-[10px] uppercase tracking-wider font-semibold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full">
                  Bloqueado
                </span>
              )}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            className="w-full flex items-center gap-3 p-3 mb-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Settings size={20} />
            <span>Configurações API</span>
          </button>
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold">
              TA
            </div>
            <div>
              <p className="text-sm font-medium">Téc. Administrativo</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Edital 03/2026</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 w-full max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
      />
    </div>
  );
};
