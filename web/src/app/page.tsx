'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { BookOpen, LogOut, Plus, Edit2, Check, X, Loader2 } from 'lucide-react';
import { api } from '@/services/api';
import { Heatmap } from '@/components/Heatmap';
import { BookCard } from '@/components/BookCard';

// Subcomponente otimizado para carregar de forma paralela os dados e histórico de cada livro
function TrackedBookItem({ googleBookId }: { googleBookId: string }) {
  const { data: book, error: bookErr } = useSWR(api.getDetailsUrl(googleBookId));
  const { data: history, error: histErr } = useSWR(api.getHistoryUrl(googleBookId));

  if (bookErr || histErr) return null;
  if (!book || !history) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 h-32 flex items-center justify-center animate-pulse">
        <Loader2 className="w-5 h-5 text-zinc-600 animate-spin" />
      </div>
    );
  }

  const lastLog = history.length > 0 ? history[0] : null;

  return <BookCard book={book} lastLog={lastLog} />;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string; name: string; dailyGoal: number } | null>(null);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState(15);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('readbook_token');
    const userData = localStorage.getItem('readbook_user');

    if (!token || !userData) {
      router.push('/login');
    } else {
      const parsedUser = JSON.parse(userData);
      Promise.resolve().then(() => {
        setUser(parsedUser);
        setNewGoal(parsedUser.dailyGoal || 15);
        setAuthChecked(true);
      });
    }
  }, [router]);

  const { data: trackedBooks } = useSWR(authChecked ? api.getTrackedBooksUrl() : null);
  const { data: heatmapData, mutate: mutateHeatmap } = useSWR(authChecked ? api.getHeatmapUrl() : null);

  const handleLogout = () => {
    api.logout();
    router.push('/login');
  };

  const handleSaveGoal = async () => {
    if (!user) return;
    try {
      await api.updateDailyGoal(newGoal);
      const updatedUser = { ...user, dailyGoal: newGoal };
      setUser(updatedUser);
      setIsEditingGoal(false);
      // Revalida o heatmap para atualizar as cores dos blocos baseando-se na nova meta
      mutateHeatmap();
    } catch (err) {
      alert((err as Error).message || 'Erro ao atualizar meta');
    }
  };

  if (!authChecked || !user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20 text-emerald-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold text-zinc-100 tracking-tight text-lg">ReadBook</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-400 hidden sm:inline">Olá, <strong className="text-zinc-200">{user.name}</strong></span>
            <button
              onClick={handleLogout}
              className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-900 rounded-xl transition-colors"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Welcome Section & Goal Editor */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-md">
          <div className="flex flex-col">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100">Seu Dashboard</h2>
            <p className="text-sm text-zinc-400">Acompanhe seu hábito de leitura diária.</p>
          </div>

          {/* Goal Editor */}
          <div className="flex items-center gap-3 bg-zinc-950/60 border border-zinc-800 px-4 py-2.5 rounded-xl self-start sm:self-auto">
            <span className="text-xs sm:text-sm text-zinc-400">Meta Diária:</span>
            {isEditingGoal ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  value={newGoal}
                  onChange={(e) => setNewGoal(Number(e.target.value))}
                  className="w-14 bg-zinc-900 border border-zinc-700 rounded px-1.5 py-0.5 text-center text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                />
                <button onClick={handleSaveGoal} className="p-1 text-emerald-400 hover:bg-zinc-800 rounded">
                  <Check className="w-4 h-4" />
                </button>
                <button onClick={() => { setNewGoal(user.dailyGoal); setIsEditingGoal(false); }} className="p-1 text-red-400 hover:bg-zinc-800 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <strong className="text-sm sm:text-base text-zinc-200">{user.dailyGoal} páginas</strong>
                <button onClick={() => setIsEditingGoal(true)} className="text-zinc-500 hover:text-emerald-400 transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Heatmap Section */}
        <Heatmap data={heatmapData || []} dailyGoal={user.dailyGoal} />

        {/* Book shelf list */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h3 className="text-lg font-bold text-zinc-100">Sua Estante</h3>
              <p className="text-xs text-zinc-400">Livros que você está monitorando.</p>
            </div>
            <Link
              href="/search"
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold px-4 py-2 rounded-xl text-sm shadow transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Livro</span>
            </Link>
          </div>

          {!trackedBooks || trackedBooks.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
              <BookOpen className="w-10 h-10 text-zinc-600" />
              <div className="flex flex-col">
                <p className="text-sm text-zinc-300 font-medium">Nenhum livro cadastrado ainda</p>
                <p className="text-xs text-zinc-500 mt-0.5">Clique em &quot;Adicionar Livro&quot; acima para pesquisar no Google Books.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trackedBooks.map((bookId: string) => (
                <TrackedBookItem key={bookId} googleBookId={bookId} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
