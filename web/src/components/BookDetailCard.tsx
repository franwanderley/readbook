import React from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';
import { BookDetailCardProps } from '@/interfaces';

export function BookDetailCard({ book, currentProgressPage, progressPercent }: Readonly<BookDetailCardProps>) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex gap-6 shadow-md">
      <div className="w-24 h-36 relative bg-zinc-800 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-zinc-800 shadow">
        {book.thumbnail ? (
          <Image
            src={book.thumbnail}
            alt={`Capa de ${book.title}`}
            fill
            sizes="96px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <BookOpen className="w-8 h-8 text-zinc-600" />
        )}
      </div>

      <div className="flex flex-col justify-between grow min-w-0">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 leading-snug truncate" title={book.title}>
            {book.title}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 truncate mt-1">
            {book.authors.join(', ')}
          </p>
          {book.publisher && (
            <p className="text-[11px] text-zinc-500 mt-1">
              Editora: {book.publisher}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <div className="flex justify-between items-center text-xs text-zinc-400">
            <span>Progresso: página {currentProgressPage} de {book.pageCount > 0 ? book.pageCount : '?'}</span>
            {progressPercent !== null && (
              <span className="font-medium text-emerald-400">{progressPercent}% lido</span>
            )}
          </div>
          <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent ?? 0}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
