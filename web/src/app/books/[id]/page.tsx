'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import Image from 'next/image';
import { ArrowLeft, BookOpen, AlertCircle, Calendar, Plus, Loader2 } from 'lucide-react';
import { api } from '@/services/api';

interface ReadingLog {
  id: string;
  stoppedPage: number;
  pagesRead: number;
  notes: string | null;
  createdAt: string;
}

export default function BookDetailsPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const [authChecked, setAuthChecked] = useState(false);
  const [stoppedPageInput, setStoppedPageInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [logError, setLogError] = useState<string | null>(null);
  const [logLoading, setLogLoading] = useState(false);

  // Rota protegida
  useEffect(() => {
    const token = localStorage.getItem('readbook_token');
    if (!token) {
      router.push('/login');
    } else {
      Promise.resolve().then(() => setAuthChecked(true));
    }
  }, [router]);

  // Busca detalhes do livro e histórico de logs em paralelo (SWR)
  const { data: book, error: bookErr } = useSWR(authChecked ? api.getDetailsUrl(id) : null);
  const { data: history, error: histErr, mutate: mutateHistory } = useSWR<ReadingLog[]>(
    authChecked ? api.getHistoryUrl(id) : null
  );

  const lastLog = history && history.length > 0 ? history[0] : null;
  const currentProgressPage = lastLog ? lastLog.stoppedPage : 0;

  // Preenche a página inicial recomendada do formulário
  useEffect(() => {
    if (lastLog) {
      Promise.resolve().then(() => setStoppedPageInput(String(lastLog.stoppedPage + 5))); // Sugere +5 páginas
    } else {
      Promise.resolve().then(() => setStoppedPageInput('5'));
    }
  }, [lastLog]);

  const handleLogSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLogError(null);
    setLogLoading(true);

    const stoppedPage = Number(stoppedPageInput);

    if (isNaN(stoppedPage) || stoppedPage <= 0) {
      setLogError('A página deve ser um número inteiro positivo.');
      setLogLoading(false);
      return;
    }

    if (book && book.pageCount > 0 && stoppedPage > book.pageCount) {
      setLogError(`A página informada (${stoppedPage}) excede o total do livro (${book.pageCount}).`);
      setLogLoading(false);
      return;
    }

    if (stoppedPage < currentProgressPage) {
      setLogError(`Você não pode informar uma página menor do que a última registrada (${currentProgressPage}).`);
      setLogLoading(false);
      return;
    }

    try {
      await api.createLog(id, stoppedPage, notesInput);
      setNotesInput('');
      
      // Revalida o histórico e o heatmap localmente
      mutateHistory();
      setLogError(null);
    } catch (err) {
      setLogError((err as Error).message || 'Erro ao registrar progresso de leitura');
    } finally {
      setLogLoading(false);
    }
  };

  if (!authChecked || bookErr || histErr) {
    if (bookErr || histErr) {
      return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-zinc-300">Erro ao carregar detalhes do livro.</p>
          <Link href="/" className="text-sm text-emerald-400 hover:underline">Voltar ao Dashboard</Link>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!book || !history) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  const progressPercent =
    book.pageCount > 0 ? Math.min(100, Math.round((currentProgressPage / book.pageCount) * 100)) : null;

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
          <span className="font-bold text-zinc-100 text-lg">Painel de Leitura</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="grow max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Lado Esquerdo: Detalhes do Livro e Formulário de Leitura */}
        <div className="w-full lg:w-3/5 flex flex-col gap-6">
          {/* Card Detalhado do Livro */}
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
                    style={{ width: `${progressPercent !== null ? progressPercent : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form de Log */}
          {progressPercent === 100 ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl shadow-md text-center flex flex-col items-center gap-2">
              <span className="text-lg font-bold text-emerald-400">Parabéns! 📚🏆</span>
              <p className="text-sm text-zinc-300">Você concluiu a leitura deste livro com sucesso!</p>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-base font-bold text-zinc-100 mb-4 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-emerald-400" />
                Registrar Progresso
              </h3>

              {logError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex gap-2 text-xs text-red-400 items-start mb-4">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{logError}</span>
                </div>
              )}

              <form onSubmit={handleLogSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400">Última Página Lida</label>
                    <input
                      type="text"
                      disabled
                      value={currentProgressPage}
                      className="block w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5 text-zinc-500 sm:text-sm mt-1.5 select-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="stoppedPage" className="block text-xs font-medium text-zinc-400">
                      Pareia na Página
                    </label>
                    <input
                      id="stoppedPage"
                      type="number"
                      required
                      min={currentProgressPage}
                      max={book.pageCount > 0 ? book.pageCount : undefined}
                      value={stoppedPageInput}
                      onChange={(e) => setStoppedPageInput(e.target.value)}
                      className="block w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-zinc-100 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-sm mt-1.5 transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-xs font-medium text-zinc-400">
                    Anotação / Nota de Leitura
                  </label>
                  <textarea
                    id="notes"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Escreva seus pensamentos sobre o capítulo de hoje (opcional)..."
                    rows={3}
                    className="block w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-zinc-100 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-sm mt-1.5 resize-none transition-all duration-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={logLoading}
                  className="flex w-full justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-sm hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:opacity-50 transition-colors"
                >
                  {logLoading ? 'Registrando...' : 'Registrar Leitura'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Lado Direito: Histórico do Livro (Linha do Tempo) */}
        <div className="w-full lg:w-2/5 flex flex-col gap-4">
          <div className="flex flex-col">
            <h3 className="text-base font-bold text-zinc-100">Histórico de Sessões</h3>
            <p className="text-xs text-zinc-400">Linha do tempo de leituras deste livro.</p>
          </div>

          {history.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 text-center text-zinc-500 text-xs flex flex-col items-center gap-2">
              <Calendar className="w-8 h-8 text-zinc-700" />
              <span>Nenhuma leitura registrada para este livro. Digite acima para começar.</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4 overflow-y-auto max-h-125 pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
              {history.map((log) => {
                const dateText = new Date(log.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={log.id}
                    className="bg-zinc-900 border border-zinc-800/60 rounded-2xl p-4 flex flex-col gap-2 relative"
                  >
                    <div className="flex justify-between items-center text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        {dateText}
                      </span>
                      <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px]">
                        +{log.pagesRead} págs
                      </span>
                    </div>

                    <p className="text-xs text-zinc-300 font-medium">
                      Lido até a página <strong className="text-zinc-100">{log.stoppedPage}</strong>.
                    </p>

                    {log.notes && (
                      <p className="text-xs bg-zinc-950/60 border border-zinc-800/80 p-2.5 rounded-xl text-zinc-400 mt-1 italic wrap-break-word">
                        &quot;{log.notes}&quot;
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
