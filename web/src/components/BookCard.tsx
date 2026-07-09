import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

interface BookCardProps {
  book: {
    id: string;
    title: string;
    authors: string[];
    thumbnail: string | null;
    pageCount: number;
  };
  lastLog?: {
    stoppedPage: number;
    createdAt: string;
  } | null;
}

export function BookCard({ book, lastLog }: BookCardProps) {
  const stoppedPage = lastLog ? lastLog.stoppedPage : 0;
  const progressPercent =
    book.pageCount > 0 ? Math.min(100, Math.round((stoppedPage / book.pageCount) * 100)) : null;

  return (
    <Link
      href={`/books/${book.id}`}
      className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex gap-4 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md group cursor-pointer"
    >
      {/* Imagem de Capa do Livro */}
      <div className="w-20 h-28 relative bg-zinc-800 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-zinc-800 shadow">
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt={`Capa de ${book.title}`}
            fill
            sizes="80px"
            className="object-cover group-hover:scale-105 transition-transform duration-200"
            unoptimized // A API do Google Books costuma usar URLs HTTP ou externas
          />
        ) : (
          <BookOpen className="w-8 h-8 text-zinc-600" />
        )}
      </div>

      {/* Detalhes do Livro */}
      <div className="flex flex-col justify-between grow min-w-0">
        <div className="flex flex-col">
          <h4 className="font-semibold text-zinc-100 truncate text-sm sm:text-base group-hover:text-emerald-400 transition-colors" title={book.title}>
            {book.title}
          </h4>
          <p className="text-xs text-zinc-400 truncate mt-0.5">
            {book.authors.join(', ')}
          </p>
        </div>

        {/* Informações de Progresso */}
        <div className="flex flex-col gap-1.5 mt-2">
          <div className="flex justify-between items-center text-xs text-zinc-400">
            <span>Página {stoppedPage} de {book.pageCount > 0 ? book.pageCount : '?'}</span>
            {progressPercent !== null && (
              <span className="font-medium text-emerald-400">{progressPercent}%</span>
            )}
          </div>

          {/* Barra de Progresso */}
          <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent !== null ? progressPercent : 0}%` }}
            />
          </div>
        </div>

        {/* Link para painel de logs */}
        <div className="mt-3 flex justify-end">
          <span
            className="text-xs text-emerald-400 group-hover:text-emerald-300 font-medium flex items-center gap-1 group-hover:underline"
          >
            Ver Detalhes &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
