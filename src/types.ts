export interface Subtopic {
  id: string;
  title: string;
  completed: boolean;
}

export interface Topic {
  id: string;
  title: string;
  subtopics: Subtopic[];
}

export interface Subject {
  id: string;
  title: string;
  topics: Topic[];
}

export interface AppState {
  hasMeditatedToday: boolean;
  lastMeditationDate: string | null;
  subjects: Subject[];
  theme: 'light' | 'dark';
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface ScheduleItem {
  id: string;
  start: string;
  end: string;
  title: string;
  desc: string;
  days: number[];
}
