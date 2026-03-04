import { Subject, GlossaryTerm, ScheduleItem } from './types';

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'portugues',
    title: 'Português',
    topics: [
      {
        id: 'morfologia',
        title: 'Morfologia (Classes de Palavras)',
        subtopics: [
          { id: 'substantivo', title: 'Substantivo', completed: false },
          { id: 'adjetivo', title: 'Adjetivo', completed: false },
          { id: 'verbo', title: 'Verbo', completed: false },
          { id: 'pronome', title: 'Pronome', completed: false },
        ],
      },
      {
        id: 'sintaxe',
        title: 'Sintaxe',
        subtopics: [
          { id: 'sujeito', title: 'Sujeito e Predicado', completed: false },
          { id: 'concordancia', title: 'Concordância Verbal e Nominal', completed: false },
          { id: 'regencia', title: 'Regência Verbal e Nominal', completed: false },
          { id: 'crase', title: 'Crase', completed: false },
        ],
      },
      {
        id: 'pontuacao',
        title: 'Pontuação',
        subtopics: [
          { id: 'virgula', title: 'Uso da Vírgula', completed: false },
          { id: 'outros', title: 'Outros Sinais', completed: false },
        ],
      },
    ],
  },
  {
    id: 'legislacao',
    title: 'Legislação',
    topics: [
      {
        id: 'lei8112',
        title: 'Lei 8.112/90',
        subtopics: [
          { id: 'provimento', title: 'Provimento e Vacância', completed: false },
          { id: 'direitos', title: 'Direitos e Vantagens', completed: false },
          { id: 'deveres', title: 'Deveres e Proibições', completed: false },
          { id: 'pad', title: 'Processo Administrativo Disciplinar (PAD)', completed: false },
        ],
      },
      {
        id: 'etica',
        title: 'Ética',
        subtopics: [
          { id: 'decreto1171', title: 'Decreto 1.171/94', completed: false },
        ],
      },
      {
        id: 'processo_adm',
        title: 'Processo Administrativo',
        subtopics: [
          { id: 'lei9784', title: 'Lei 9.784/99', completed: false },
        ],
      },
    ],
  },
  {
    id: 'informatica',
    title: 'Informática',
    topics: [
      {
        id: 'windows',
        title: 'Windows',
        subtopics: [
          { id: 'conceitos', title: 'Conceitos Básicos', completed: false },
          { id: 'arquivos', title: 'Gerenciamento de Arquivos', completed: false },
        ],
      },
      {
        id: 'word',
        title: 'Word',
        subtopics: [
          { id: 'formatacao', title: 'Formatação', completed: false },
          { id: 'atalhos', title: 'Atalhos', completed: false },
        ],
      },
      {
        id: 'excel',
        title: 'Excel',
        subtopics: [
          { id: 'formulas', title: 'Fórmulas e Funções', completed: false },
          { id: 'graficos', title: 'Gráficos', completed: false },
        ],
      },
      {
        id: 'seguranca',
        title: 'Segurança da Informação',
        subtopics: [
          { id: 'malware', title: 'Tipos de Malware', completed: false },
          { id: 'backup', title: 'Backup', completed: false },
        ],
      },
    ],
  },
  {
    id: 'especificos',
    title: 'Específicos',
    topics: [
      {
        id: 'arquivologia',
        title: 'Arquivologia',
        subtopics: [
          { id: 'conceitos_arq', title: 'Conceitos Fundamentais', completed: false },
          { id: 'gestao_doc', title: 'Gestão de Documentos', completed: false },
        ],
      },
      {
        id: 'redacao',
        title: 'Redação Oficial',
        subtopics: [
          { id: 'manual', title: 'Manual da Presidência', completed: false },
          { id: 'padrao_oficio', title: 'Padrão Ofício', completed: false },
        ],
      },
      {
        id: 'atendimento',
        title: 'Atendimento',
        subtopics: [
          { id: 'qualidade', title: 'Qualidade no Atendimento', completed: false },
          { id: 'publico', title: 'Atendimento ao Público', completed: false },
        ],
      },
      {
        id: 'rotinas',
        title: 'Rotinas Administrativas',
        subtopics: [
          { id: 'comunicacao', title: 'Comunicação Oficial', completed: false },
          { id: 'protocolo', title: 'Protocolo e Arquivo', completed: false },
        ],
      },
    ],
  },
];

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  { id: '1', start: '04:30', end: '05:10', title: '🧘 Meditação', desc: 'Foco total em clareza mental antes de iniciar o dia', days: [1,2,3,4,5] },
  { id: '1a', start: '05:10', end: '05:28', title: '🚿 Preparação', desc: 'Preparação rápida para sair', days: [1,2,3,4,5] },
  { id: '2', start: '05:40', end: '06:30', title: '🚌 Rota de Ida', desc: 'ESTUDO ATIVO: Língua Portuguesa (Morfologia e Interpretação)', days: [1,2,3,4,5] },
  { id: '3', start: '06:30', end: '07:20', title: '🏢 Pré-Expediente', desc: 'ESTUDO DE LEI SECA: Lei 8.112/90 (Direitos e Deveres)', days: [1,2,3,4,5] },
  { id: '4', start: '07:20', end: '11:30', title: '🛠️ Trabalho (Turno 1)', desc: 'Foco profissional', days: [1,2,3,4,5] },
  { id: '4a', start: '11:30', end: '12:10', title: '🍴 Almoço', desc: 'Descanso necessário', days: [1,2,3,4,5] },
  { id: '5', start: '12:10', end: '13:00', title: '✍️ Pós-Almoço', desc: 'ESTUDO LEVE: Redação Oficial ou Arquivologia', days: [1,2,3,4,5] },
  { id: '6', start: '13:00', end: '17:00', title: '🛠️ Trabalho (Turno 2)', desc: 'Foco profissional', days: [1,2,3,4,5] },
  { id: '6a', start: '17:00', end: '17:30', title: '🚶 Saída', desc: 'Saída e espera da rota', days: [1,2,3,4,5] },
  { id: '7', start: '17:30', end: '18:30', title: '🚌 Rota de Volta', desc: 'REVISÃO/ÁUDIO: Informática ou Ética', days: [1,2,3,4,5] },
  { id: '8', start: '19:00', end: '20:30', title: '🏋️ Treino Físico', desc: 'Saúde e descompressão do estresse', days: [1,2,3,4,5] },
  { id: '9', start: '21:00', end: '22:00', title: '🏠 Revisão Final / Família', desc: 'Revisão rápida (20 min) + Descanso com o cônjuge', days: [1,2,3,4,5] },
  { id: '9a', start: '22:30', end: '23:59', title: '😴 Sono Reparador', desc: 'Desligar telas', days: [1,2,3,4,5] },
  { id: '10', start: '07:30', end: '11:30', title: '🛠️ Trabalho', desc: 'Foco profissional', days: [6] },
  { id: '11', start: '13:00', end: '18:00', title: '💻 Tarde Livre', desc: 'Informática e Revisão Semanal', days: [6] },
  { id: '12', start: '08:00', end: '10:00', title: '📝 Simulado UFAM', desc: 'Simulado de Múltipla Escolha', days: [0] },
];

export const GLOSSARY: GlossaryTerm[] = [
  { term: 'Vacância', definition: 'Situação em que um cargo público fica vago, sem titular (ex: exoneração, demissão, aposentadoria).' },
  { term: 'Provimento', definition: 'Ato de preenchimento de um cargo público por um servidor (ex: nomeação, promoção).' },
  { term: 'Sintaxe', definition: 'Parte da gramática que estuda a disposição das palavras na frase e as relações lógicas entre elas.' },
  { term: 'Morfologia', definition: 'Estudo da estrutura, formação e classificação das palavras (ex: substantivo, verbo).' },
  { term: 'Arquivologia', definition: 'Ciência que estuda as funções do arquivo e os princípios e técnicas a serem observados na produção, organização, guarda e preservação dos documentos.' },
  { term: 'Peculato', definition: 'Crime praticado por funcionário público contra a administração em geral, que consiste em apropriar-se de dinheiro, valor ou qualquer outro bem móvel, público ou particular, de que tem a posse em razão do cargo.' },
  { term: 'Concussão', definition: 'Crime de exigir, para si ou para outrem, direta ou indiretamente, ainda que fora da função ou antes de assumi-la, mas em razão dela, vantagem indevida.' },
  { term: 'Prevaricação', definition: 'Crime de retardar ou deixar de praticar, indevidamente, ato de ofício, ou praticá-lo contra disposição expressa de lei, para satisfazer interesse ou sentimento pessoal.' },
  { term: 'Exoneração', definition: 'Desligamento do servidor do cargo que ocupa, sem caráter punitivo (pode ser a pedido ou de ofício).' },
  { term: 'Demissão', definition: 'Punição aplicada ao servidor por infração disciplinar grave, acarretando o desligamento do cargo.' },
  { term: 'PAD (Processo Administrativo Disciplinar)', definition: 'Instrumento destinado a apurar responsabilidade de servidor por infração praticada no exercício de suas atribuições.' },
  { term: 'Crase', definition: 'Fusão de duas vogais idênticas, geralmente a preposição "a" com o artigo definido feminino "a".' },
  { term: 'Malware', definition: 'Software malicioso projetado para infiltrar-se em um sistema de computador alheio de forma ilícita, com o intuito de causar danos, roubar informações ou alterar o funcionamento do sistema.' },
  { term: 'Inafastável', definition: 'Aquilo que não pode ser afastado, evitado ou ignorado. No direito, refere-se ao princípio de que a lei não excluirá da apreciação do Poder Judiciário lesão ou ameaça a direito.' },
  { term: 'Padrão Ofício', definition: 'Formato padronizado de formatação e estrutura utilizado nas comunicações oficiais da Administração Pública, como ofícios, avisos e memorandos, conforme o Manual de Redação da Presidência.' },
];
