import React from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { RegisterProgressFormProps } from '@/interfaces';

export function RegisterProgressForm({
  progressPercent,
  logError,
  logLoading,
  currentProgressPage,
  pageCount,
  stoppedPageInput,
  onStoppedPageChange,
  notesInput,
  onNotesChange,
  onSubmit,
}: Readonly<RegisterProgressFormProps>) {
  if (progressPercent === 100) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl shadow-md text-center flex flex-col items-center gap-2 animate-fade-in">
        <span className="text-lg font-bold text-emerald-400">Parabéns! 📚🏆</span>
        <p className="text-sm text-zinc-300">Você concluiu a leitura deste livro com sucesso!</p>
      </div>
    );
  }

  return (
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

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="lastPage" className="block text-xs text-zinc-400">Última Página Lida</label>
            <input
              type="text"
              id="lastPage"
              disabled
              value={currentProgressPage}
              className="block w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 py-2.5 text-zinc-500 sm:text-sm mt-1.5 select-none"
            />
          </div>
          <div>
            <label htmlFor="stoppedPage" className="block text-xs font-medium text-zinc-400">
              Parei na Página
            </label>
            <input
              id="stoppedPage"
              type="number"
              required
              min={currentProgressPage}
              max={pageCount > 0 ? pageCount : undefined}
              value={stoppedPageInput}
              onChange={(e) => onStoppedPageChange(e.target.value)}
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
            onChange={(e) => onNotesChange(e.target.value)}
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
  );
}
