'use client';

import React, { useMemo } from 'react';
import { HeatmapProps, HeatmapDay } from '@/interfaces';

export function Heatmap({ data = [], dailyGoal }: Readonly<HeatmapProps>) {
  const dataMap = useMemo(() => {
    const map = new Map<string, HeatmapDay>();
    data.forEach((day) => {
      map.set(day.date, day);
    });
    return map;
  }, [data]);

  const weeks = useMemo(() => {
    const dates: Date[] = [];
    const today = new Date();
    
    const startDate = new Date();
    startDate.setDate(today.getDate() - 364);
    const dayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - dayOfWeek);
    const currentDate = new Date(startDate);
    
    for (let i = 0; i < 371; i++) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const groupedWeeks: Date[][] = [];
    for (let i = 0; i < dates.length; i += 7) {
      groupedWeeks.push(dates.slice(i, i + 7));
    }
    return groupedWeeks;
  }, []);

  const getCellColor = (dateStr: string) => {
    const dayData = dataMap.get(dateStr);
    if (!dayData || dayData.totalPages === 0) {
      return 'bg-zinc-800 hover:bg-zinc-700';
    }
    if (dayData.goalMet) {
      return 'bg-emerald-500 hover:bg-emerald-400';
    }
    return 'bg-emerald-500/40 hover:bg-emerald-500/50';
  };

  const getTooltipText = (date: Date, dateStr: string) => {
    const dayData = dataMap.get(dateStr);
    const formattedDate = date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    if (!dayData || dayData.totalPages === 0) {
      return `${formattedDate}: nenhuma página lida`;
    }

    const pagesText = dayData.totalPages === 1 ? '1 página lida' : `${dayData.totalPages} páginas lidas`;
    const goalText = dayData.goalMet ? ' (Meta batida! 🎉)' : ` (Meta diária: ${dailyGoal} págs)`;
    return `${formattedDate}: ${pagesText}${goalText}`;
  };

  const monthLabels = useMemo(() => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const labels: { text: string; index: number }[] = [];
    let lastMonth = -1;

    weeks.forEach((week, weekIndex) => {
      const firstDayOfWeek = week[0];
      const month = firstDayOfWeek.getMonth();
      if (month !== lastMonth) {
        labels.push({ text: months[month], index: weekIndex });
        lastMonth = month;
      }
    });

    return labels;
  }, [weeks]);

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col gap-4 shadow-xl">
      <div className="flex flex-col">
        <h3 className="text-lg font-semibold text-zinc-100">Frequência de Leitura</h3>
        <p className="text-sm text-zinc-400">Heatmap de consistência do último ano.</p>
      </div>

      <div className="w-full overflow-x-auto select-none py-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
        <div className="min-w-175 flex flex-col gap-1 pr-4">
          <div className="flex text-[11px] text-zinc-500 h-5 relative pl-7">
            {monthLabels.map((label, idx) => (
              <span
                key={`${idx}-${label.text}`}
                className="absolute"
                style={{ left: `${28 + label.index * 13}px` }}
              >
                {label.text}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Labels de Dias da Semana */}
            <div className="flex flex-col justify-around text-[10px] text-zinc-500 w-6 pb-1">
              <span>Dom</span>
              <span>Qua</span>
              <span>Sáb</span>
            </div>

            <div className="flex gap-1">
              {weeks.map((week, weekIdx) => (
                <div key={`${weekIdx}-${week[0]}`} className="flex flex-col gap-1">
                  {week.map((day) => {
                    const dateStr = day.toISOString().slice(0, 10);
                    return (
                      <div
                        key={dateStr}
                        className={`w-2.75 h-2.75 rounded-xs transition-colors duration-150 cursor-pointer ${getCellColor(
                          dateStr
                        )}`}
                        title={getTooltipText(day, dateStr)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center text-xs text-zinc-500 pt-2 border-t border-zinc-800/60">
        <span>Legenda baseada na sua meta de {dailyGoal} páginas:</span>
        <div className="flex items-center gap-1.5">
          <span>Menos</span>
          <div className="w-3 h-3 rounded-xs bg-zinc-800" title="Nenhuma página lida" />
          <div className="w-3 h-3 rounded-xs bg-emerald-500/40" title="Parcial (Menos que a meta)" />
          <div className="w-3 h-3 rounded-xs bg-emerald-500" title="Meta atingida" />
          <span>Mais</span>
        </div>
      </div>
    </div>
  );
}
