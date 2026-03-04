import React from 'react';
import { ExternalLink, Youtube, FileText, Search } from 'lucide-react';

export const Hub: React.FC = () => {
  const materials = [
    {
      title: 'Lei 8.112/90',
      description: 'Regime Jurídico dos Servidores Públicos Civis da União.',
      url: 'http://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm',
      icon: FileText,
      color: 'text-blue-500',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Manual de Redação da Presidência',
      description: 'Padrão oficial de comunicação do serviço público.',
      url: 'http://www4.planalto.gov.br/centrodeestudos/assuntos/manual-de-redacao-da-presidencia-da-republica/manual-de-redacao.pdf',
      icon: FileText,
      color: 'text-amber-500',
      bg: 'bg-amber-100 dark:bg-amber-900/30',
    },
    {
      title: 'Provas Anteriores UFAM',
      description: 'Filtro direto no PCI Concursos para baixar provas.',
      url: 'https://www.pciconcursos.com.br/provas/ufam/',
      icon: Search,
      color: 'text-emerald-500',
      bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    },
  ];

  const youtubeChannels = [
    {
      name: 'Prof. Noslen',
      subject: 'Português',
      query: 'Prof.+Noslen+Português',
    },
    {
      name: 'Thallius Moraes',
      subject: 'Direito / Legislação',
      query: 'Thallius+Moraes+Legislação',
    },
    {
      name: 'Darlan Azevedo',
      subject: 'Arquivologia',
      query: 'Darlan+Azevedo+Arquivologia',
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Biblioteca Zero Custos</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Links diretos para os melhores conteúdos gratuitos da internet.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FileText className="text-emerald-500" size={24} />
            Documentos Oficiais
          </h2>
          <div className="space-y-4">
            {materials.map((item, index) => (
              <a
                key={index}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                      <item.icon size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{item.description}</p>
                    </div>
                  </div>
                  <ExternalLink className="text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" size={20} />
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Youtube className="text-red-500" size={24} />
            Playlists de Ouro
          </h2>
          <div className="space-y-4">
            {youtubeChannels.map((channel, index) => (
              <a
                key={index}
                href={`https://www.youtube.com/results?search_query=${channel.query}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-900/50 transition-all hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-500">
                      <Youtube size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {channel.name}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{channel.subject}</p>
                    </div>
                  </div>
                  <ExternalLink className="text-slate-300 dark:text-slate-600 group-hover:text-red-500 transition-colors" size={20} />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
