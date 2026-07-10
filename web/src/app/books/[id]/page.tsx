'use client';

import React, { useState, useEffect, SubmitEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '@/services/api';
import { BookDetailCard } from '@/components/BookDetailCard';
import { RegisterProgressForm } from '@/components/RegisterProgressForm';
import { SessionHistoryTimeline } from '@/components/SessionHistoryTimeline';
import { ReadingLog } from '@/interfaces';

export default function BookDetailsPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const [authChecked, setAuthChecked] = useState(false);
  const [stoppedPageInput, setStoppedPageInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [logError, setLogError] = useState<string | null>(null);
  const [logLoading, setLogLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('readbook_token');
    if (!token) {
      router.push('/login');
    } else {
      Promise.resolve().then(() => setAuthChecked(true));
    }
  }, [router]);

  const { data: book, error: bookErr } = useSWR(authChecked ? api.getDetailsUrl(id) : null);
  const { data: history, error: histErr, mutate: mutateHistory } = useSWR<ReadingLog[]>(
    authChecked ? api.getHistoryUrl(id) : null
  );

  const lastLog = history && history.length > 0 ? history[0] : null;
  const currentProgressPage = lastLog ? lastLog.stoppedPage : 0;

  useEffect(() => {
    if (lastLog) {
      Promise.resolve().then(() => setStoppedPageInput(String(lastLog.stoppedPage + 5)));
    } else {
      Promise.resolve().then(() => setStoppedPageInput('5'));
    }
  }, [lastLog]);

  const handleLogSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLogError(null);
    setLogLoading(true);

    const stoppedPage = Number(stoppedPageInput);

    if (Number.isNaN(stoppedPage) || stoppedPage <= 0) {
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
          <BookDetailCard
            book={book}
            currentProgressPage={currentProgressPage}
            progressPercent={progressPercent}
          />

          <RegisterProgressForm
            progressPercent={progressPercent}
            logError={logError}
            logLoading={logLoading}
            currentProgressPage={currentProgressPage}
            pageCount={book.pageCount}
            stoppedPageInput={stoppedPageInput}
            onStoppedPageChange={setStoppedPageInput}
            notesInput={notesInput}
            onNotesChange={setNotesInput}
            onSubmit={handleLogSubmit}
          />
        </div>

        {/* Lado Direito: Histórico do Livro (Linha do Tempo) */}
        <SessionHistoryTimeline history={history} />

      </main>
    </div>
  );
}
