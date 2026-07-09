'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import Image from 'next/image';
import { ArrowLeft, Search, BookOpen, Loader2 } from 'lucide-react';
import { api } from '@/services/api';

interface SearchBook {
  id: string;
  title: string;
  authors: string[];
  thumbnail: string | null;
  pageCount: number;
}

export default function SearchPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Rota protegida
  useEffect(() => {
    const token = localStorage.getItem('readbook_token');
    if (!token) {
      router.push('/login');
    } else {
      Promise.resolve().then(() => setAuthChecked(true));
    }
  }, [router]);

  // Consome a rota do proxy de busca usando SWR
  const { data: books, error, isValidating } = useSWR(
    authChecked && searchQuery ? api.getSearchUrl(searchQuery) : null
  );

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchInput.trim() !== '') {
      setSearchQuery(searchInput.trim());
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-4 z-30 mx-auto w-[calc(100%-2rem)] max-w-7xl border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md rounded-2xl shadow-lg transition-all duration-200">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <Link
            href="/"
            className="p-2.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 rounded-xl transition-colors min-w-11 min-h-11 flex items-center justify-center"
            aria-label="Voltar para o Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="font-bold text-zinc-100 text-lg">Buscar Livro</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="grow max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Barra de Pesquisa */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative grow">
            <Search className="w-5 h-5 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Pesquise por título, autor, assunto ou ISBN..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-zinc-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-sm transition-all duration-200"
            />
          </div>
          <button
            type="submit"
            disabled={isValidating}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-emerald-950 font-bold px-6 py-3 rounded-xl text-sm transition-colors flex items-center gap-1.5"
          >
            {isValidating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>Buscar</span>
            )}
          </button>
        </form>

        {/* Resultados */}
        <div className="grow flex flex-col mt-4">
          {isValidating && !books && (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          )}

          {error && (
            <div className="text-center py-12 text-red-400">
              Erro ao carregar livros. Verifique sua conexão.
            </div>
          )}

          {books && books.length === 0 && (
            <div className="text-center py-12 text-zinc-500 text-sm">
              Nenhum livro encontrado para &quot;{searchQuery}&quot;. Tente outros termos.
            </div>
          )}

          {!searchQuery && (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-3 text-zinc-500">
              <BookOpen className="w-12 h-12 text-zinc-700" />
              <p className="text-sm font-medium">Pesquise por livros na barra acima</p>
              <p className="text-xs max-w-xs text-zinc-600">Busca integrada com a base de volumes oficial da Google Books API.</p>
            </div>
          )}

          {books && books.length > 0 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Resultados para &quot;{searchQuery}&quot;
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                {books.map((book: SearchBook) => (
                  <div
                    key={book.id}
                    className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4 flex gap-4 hover:border-zinc-700/80 transition-all shadow-sm"
                  >
                    {/* Imagem */}
                    <div className="w-16 h-24 relative bg-zinc-800 rounded overflow-hidden shrink-0 flex items-center justify-center shadow">
                      {book.thumbnail ? (
                        <Image
                          src={book.thumbnail}
                          alt={`Capa de ${book.title}`}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <BookOpen className="w-6 h-6 text-zinc-600" />
                      )}
                    </div>

                    {/* Detalhes */}
                    <div className="flex flex-col justify-between grow min-w-0">
                      <div>
                        <h4 className="font-semibold text-zinc-100 truncate text-sm sm:text-base">
                          {book.title}
                        </h4>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          {book.authors.join(', ')}
                        </p>
                        {book.pageCount > 0 && (
                          <p className="text-[11px] text-zinc-500 mt-1">
                            {book.pageCount} páginas
                          </p>
                        )}
                      </div>

                      <div className="mt-2 flex justify-end">
                        <Link
                          href={`/books/${book.id}`}
                          className="bg-zinc-850 hover:bg-zinc-800 border border-zinc-700 text-xs text-emerald-400 font-semibold px-4 py-2 rounded-xl transition-colors"
                        >
                          Rastrear Livro
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
