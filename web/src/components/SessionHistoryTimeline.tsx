import React from 'react';
import { Calendar } from 'lucide-react';
import { SessionHistoryTimelineProps } from '@/interfaces';

export function SessionHistoryTimeline({ history }: Readonly<SessionHistoryTimelineProps>) {
  return (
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
  );
}
