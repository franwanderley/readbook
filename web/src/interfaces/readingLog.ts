import { SubmitEvent } from 'react';

export interface ReadingLog {
  id: string;
  stoppedPage: number;
  pagesRead: number;
  notes: string | null;
  createdAt: string;
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  totalPages: number;
  goalMet: boolean;
}

export interface SessionHistoryTimelineProps {
  history: ReadingLog[];
}

export interface RegisterProgressFormProps {
  progressPercent: number | null;
  logError: string | null;
  logLoading: boolean;
  currentProgressPage: number;
  pageCount: number;
  stoppedPageInput: string;
  onStoppedPageChange: (val: string) => void;
  notesInput: string;
  onNotesChange: (val: string) => void;
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
}

export interface HeatmapProps {
  data: HeatmapDay[];
  dailyGoal: number;
}
