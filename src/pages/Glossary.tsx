import React, { useState } from 'react';
import { Search, BookA } from 'lucide-react';
import { GLOSSARY } from '../constants';

export const Glossary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTerms = GLOSSARY.filter((item) =>
    item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.definition.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Glossário de Juridiquês e Gramática</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Termos difíceis explicados de forma simples para iniciantes.</p>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Buscar termo ou definição..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-11 pr-4 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent shadow-sm transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((item, index) => (
            <div key={index} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-colors">
              <div className="flex items-start gap-3 mb-3">
                <div className="mt-1 bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                  <BookA size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{item.term}</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm pl-12">{item.definition}</p>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 border-dashed">
            <p className="text-lg">Nenhum termo encontrado para "{searchTerm}"</p>
            <p className="text-sm mt-2">Tente buscar por outra palavra-chave.</p>
          </div>
        )}
      </div>
    </div>
  );
};
