import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, CheckCircle2, Circle, Lock, CircleDot, PlayCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { SubtopicTestModal } from '../components/SubtopicTestModal';

export const StudyTrails: React.FC = () => {
  const { subjects, toggleSubtopic } = useAppContext();
  const [expandedSubject, setExpandedSubject] = useState<string | null>(subjects[0].id);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  // Modal state
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testContext, setTestContext] = useState<{
    subjectId: string;
    topicId: string;
    subtopicId: string;
    subjectTitle: string;
    topicTitle: string;
    subtopicTitle: string;
  } | null>(null);

  const handleToggleSubject = (id: string) => {
    setExpandedSubject(expandedSubject === id ? null : id);
  };

  const handleToggleTopic = (id: string) => {
    setExpandedTopic(expandedTopic === id ? null : id);
  };

  const isTopicLocked = (subjectIndex: number, topicIndex: number) => {
    if (topicIndex === 0) return false;
    const previousTopic = subjects[subjectIndex].topics[topicIndex - 1];
    return !previousTopic.subtopics.every(sub => sub.completed);
  };

  const handleOpenTest = (
    e: React.MouseEvent,
    subjectId: string,
    topicId: string,
    subtopicId: string,
    subjectTitle: string,
    topicTitle: string,
    subtopicTitle: string
  ) => {
    e.stopPropagation();
    setTestContext({
      subjectId,
      topicId,
      subtopicId,
      subjectTitle,
      topicTitle,
      subtopicTitle,
    });
    setTestModalOpen(true);
  };

  const handleTestPass = () => {
    if (testContext) {
      // Only toggle if it's not already completed
      const subject = subjects.find(s => s.id === testContext.subjectId);
      const topic = subject?.topics.find(t => t.id === testContext.topicId);
      const subtopic = topic?.subtopics.find(s => s.id === testContext.subtopicId);
      
      if (subtopic && !subtopic.completed) {
        toggleSubtopic(testContext.subjectId, testContext.topicId, testContext.subtopicId);
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Trilhas de Estudo</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Siga o fluxo progressivo para cobrir todo o edital.</p>
      </div>

      <div className="space-y-4">
        {subjects.map((subject, sIndex) => (
          <div key={subject.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <button
              onClick={() => handleToggleSubject(subject.id)}
              className="w-full flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
            >
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{subject.title}</h2>
              {expandedSubject === subject.id ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>

            <AnimatePresence>
              {expandedSubject === subject.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    {subject.topics.map((topic, tIndex) => {
                      const locked = isTopicLocked(sIndex, tIndex);
                      const currentSubIndex = locked ? -1 : topic.subtopics.findIndex(s => !s.completed);

                      return (
                        <div key={topic.id} className={`border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden ${locked ? 'bg-slate-50 dark:bg-slate-800/30' : ''}`}>
                          <button
                            onClick={() => handleToggleTopic(topic.id)}
                            className={`w-full flex items-center justify-between p-4 transition-colors ${locked ? 'hover:bg-slate-100 dark:hover:bg-slate-800/50' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                          >
                            <div className="flex items-center gap-3">
                              {locked ? (
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                  <Lock size={16} />
                                </span>
                              ) : (
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                                  {tIndex + 1}
                                </span>
                              )}
                              <h3 className={`font-medium ${locked ? 'text-slate-500 dark:text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{topic.title}</h3>
                            </div>
                            {expandedTopic === topic.id ? <ChevronUp size={20} className={locked ? 'text-slate-400' : ''} /> : <ChevronDown size={20} className={locked ? 'text-slate-400' : ''} />}
                          </button>

                          <AnimatePresence>
                            {expandedTopic === topic.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700"
                              >
                                <div className="p-4 space-y-2">
                                  {topic.subtopics.map((sub, subIndex) => {
                                    const isSubCompleted = sub.completed;
                                    const isSubLocked = locked;
                                    const isCurrent = subIndex === currentSubIndex;

                                    return (
                                      <div
                                        key={sub.id}
                                        className={`w-full flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg transition-all group ${
                                          isCurrent 
                                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 shadow-sm' 
                                            : 'hover:bg-white dark:hover:bg-slate-800 border border-transparent'
                                        } ${isSubLocked ? 'opacity-60' : ''}`}
                                      >
                                        <button
                                          onClick={() => {
                                            if (isSubLocked) {
                                              alert('Conclua o tópico anterior para desbloquear estes assuntos.');
                                              return;
                                            }
                                            toggleSubtopic(subject.id, topic.id, sub.id);
                                          }}
                                          className={`flex-1 flex items-center gap-3 text-left ${isSubLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                          {isSubCompleted ? (
                                            <CheckCircle2 className="text-emerald-500 flex-shrink-0" size={20} />
                                          ) : isSubLocked ? (
                                            <Lock className="text-slate-400 dark:text-slate-500 flex-shrink-0" size={18} />
                                          ) : isCurrent ? (
                                            <CircleDot className="text-emerald-500 dark:text-emerald-400 flex-shrink-0" size={20} />
                                          ) : (
                                            <Circle className="text-slate-300 dark:text-slate-600 group-hover:text-emerald-400 transition-colors flex-shrink-0" size={20} />
                                          )}
                                          
                                          <span className={`text-sm flex-1 ${
                                            isSubCompleted ? 'text-slate-500 dark:text-slate-400 line-through' : 
                                            isCurrent ? 'text-emerald-800 dark:text-emerald-200 font-medium' : 
                                            'text-slate-700 dark:text-slate-300'
                                          }`}>
                                            {sub.title}
                                          </span>
                                          
                                          {isCurrent && (
                                            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-1 rounded-full hidden sm:inline-block">
                                              Em Foco
                                            </span>
                                          )}
                                        </button>

                                        {!isSubLocked && !isSubCompleted && (
                                          <button
                                            onClick={(e) => handleOpenTest(e, subject.id, topic.id, sub.id, subject.title, topic.title, sub.title)}
                                            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                              isCurrent 
                                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' 
                                                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 dark:text-indigo-300'
                                            }`}
                                          >
                                            <PlayCircle size={16} />
                                            Realizar Prova
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {testContext && (
        <SubtopicTestModal
          isOpen={testModalOpen}
          onClose={() => setTestModalOpen(false)}
          subjectTitle={testContext.subjectTitle}
          topicTitle={testContext.topicTitle}
          subtopicTitle={testContext.subtopicTitle}
          onPass={handleTestPass}
        />
      )}
    </div>
  );
};
