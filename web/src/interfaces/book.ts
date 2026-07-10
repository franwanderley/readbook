export interface Book {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string | null;
  publisher?: string | null;
  pageCount: number;
}

export interface BookCardProps {
  book: Book;
  lastLog?: {
    stoppedPage: number;
    createdAt: string;
  } | null;
}

export interface BookDetailCardProps {
  book: Omit<Book, 'id'>;
  currentProgressPage: number;
  progressPercent: number | null;
}
