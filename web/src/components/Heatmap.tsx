'use client';

import { useMemo, useState, useRef, useEffect } from 'react';
import { Check, Calendar, HelpCircle } from 'lucide-react';
import { HeatmapProps, HeatmapDay } from '@/interfaces';

type DailyStatus = 'met' | 'partial' | 'none';

const getDailyStatus = (pages: number, isMet: boolean): DailyStatus => {
  if (isMet) return 'met';
  if (pages > 0) return 'partial';
  return 'none';
};

const weekCardClassMap: Record<DailyStatus, string> = {
  met: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:border-emerald-500/50 shadow shadow-emerald-500/5',
  partial: 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500/80 hover:border-emerald-500/30',
  none: 'bg-zinc-950/40 border-zinc-800/80 text-zinc-500 hover:border-zinc-800',
};

const monthCellClassMap: Record<DailyStatus, string> = {
  met: 'bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-bold shadow-md shadow-emerald-500/15',
  partial: 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25',
  none: 'bg-zinc-800 border border-zinc-700/10 text-zinc-400 hover:bg-zinc-750',
};

const renderWeekCircle = (status: DailyStatus, pages: number) => {
  if (status === 'met') {
    return (
      <div className="w-11 h-11 rounded-full bg-emerald-500 flex items-center justify-center text-emerald-950 shadow-md">
        <Check className="w-5 h-5 stroke-3" />
      </div>
    );
  }
  
  if (status === 'partial') {
    return (
      <div className="w-11 h-11 rounded-full border-2 border-dashed border-emerald-500/40 flex items-center justify-center text-xs font-semibold text-emerald-400 bg-emerald-500/5">
        {pages}
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-full border-2 border-zinc-800 flex items-center justify-center text-zinc-700">
      -
    </div>
  );
};

export function Heatmap({ data = [], dailyGoal }: Readonly<HeatmapProps>) {
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'year'>('year');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewMode === 'year' && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const timer = setTimeout(() => {
        container.scrollLeft = container.scrollWidth;
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [viewMode]);

  const dataMap = useMemo(() => {
    const map = new Map<string, HeatmapDay>();
    data.forEach((day) => {
      map.set(day.date, day);
    });
    return map;
  }, [data]);

  // --- MODO ANUAL: Lógica original do Heatmap de 53 semanas ---
  const yearWeeks = useMemo(() => {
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

  const monthLabels = useMemo(() => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const labels: { text: string; index: number }[] = [];
    let lastMonth = -1;

    yearWeeks.forEach((week, weekIndex) => {
      const firstDayOfWeek = week[0];
      const month = firstDayOfWeek.getMonth();
      if (month !== lastMonth) {
        labels.push({ text: months[month], index: weekIndex });
        lastMonth = month;
      }
    });

    return labels;
  }, [yearWeeks]);

  // --- MODO MENSAL: Calendário do Mês Atual ---
  const currentMonthData = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth(); // 0-11
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay(); // 0 = Domingo, 1 = Segunda...

    const calendarCells: (Date | null)[] = [];
    
    // Preenchimento de dias vazios no início do mês
    for (let i = 0; i < startDayOfWeek; i++) {
      calendarCells.push(null);
    }
    
    // Dias do mês
    for (let i = 1; i <= totalDays; i++) {
      calendarCells.push(new Date(year, month, i));
    }

    // Preenchimento final para fechar a semana
    while (calendarCells.length % 7 !== 0) {
      calendarCells.push(null);
    }

    // Agrupa por semanas de 7 dias
    const weeks: (Date | null)[][] = [];
    for (let i = 0; i < calendarCells.length; i += 7) {
      weeks.push(calendarCells.slice(i, i + 7));
    }

    const monthName = today.toLocaleDateString('pt-BR', { month: 'long' });
    const capitalizedMonthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    return { weeks, monthName: capitalizedMonthName, year };
  }, []);

  // --- MODO SEMANAL: 7 dias da Semana Atual ---
  const currentWeekDays = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Domingo
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek); // Alinha no Domingo da semana atual
    
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  // --- Auxiliares de Estilização e Tooltips ---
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

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col gap-6 shadow-xl">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            Meta e Consistência
          </h3>
          <p className="text-sm text-zinc-400 mt-0.5">
            {viewMode === 'year' && 'Heatmap de consistência do último ano.'}
            {viewMode === 'month' && `Calendário detalhado de ${currentMonthData.monthName} de ${currentMonthData.year}.`}
            {viewMode === 'week' && 'Seu progresso diário na semana atual.'}
          </p>
        </div>

        {/* Seletor de Período */}
        <div className="flex bg-zinc-950/60 p-1 rounded-xl border border-zinc-800 self-start sm:self-auto shadow-inner">
          {(['week', 'month', 'year'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                viewMode === mode
                  ? 'bg-emerald-500 text-emerald-950 shadow font-bold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {mode === 'week' && 'Semana'}
              {mode === 'month' && 'Mês'}
              {mode === 'year' && 'Ano'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Exibição Dinâmico */}
      <div className="w-full select-none py-1">
        
        {/* --- VIEW: SEMANAL (Grandes cards por dia da semana) --- */}
        {viewMode === 'week' && (
          <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
            {currentWeekDays.map((day) => {
              const dateStr = day.toISOString().slice(0, 10);
              const dayData = dataMap.get(dateStr);
              const pages = dayData?.totalPages ?? 0;
              const isMet = dayData?.goalMet ?? false;
              
              const status = getDailyStatus(pages, isMet);
              const cardClass = weekCardClassMap[status];
              
              // Dia formatado por extenso
              const weekdayLong = day.toLocaleDateString('pt-BR', { weekday: 'long' });
              const capitalizedWeekday = weekdayLong.charAt(0).toUpperCase() + weekdayLong.slice(1).split('-')[0];

              return (
                <div
                  key={dateStr}
                  title={getTooltipText(day, dateStr)}
                  className={`flex flex-col items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${cardClass} group cursor-pointer`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 group-hover:text-zinc-400 transition-colors">
                    {capitalizedWeekday}
                  </span>
                  
                  <span className="text-xl font-bold text-zinc-200 mt-1">
                    {day.getDate()}
                  </span>

                  <div className="my-4 flex items-center justify-center">
                    {renderWeekCircle(status, pages)}
                  </div>

                  <span className="text-[10px] font-medium text-zinc-400 text-center truncate w-full">
                    {pages > 0 ? `${pages} págs` : 'Sem leitura'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* --- VIEW: MENSAL (Calendário do mês atual com células maiores) --- */}
        {viewMode === 'month' && (
          <div className="flex flex-col items-center justify-center gap-4 py-2">
            <span className="text-sm font-semibold text-zinc-300">
              {currentMonthData.monthName} {currentMonthData.year}
            </span>
            <div className="grid grid-cols-7 gap-2 max-w-sm w-full">
              {/* Cabeçalho do Calendário */}
              {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((header, idx) => (
                <div key={`${header}-${idx}`} className="text-center text-[10px] font-bold uppercase tracking-wider text-zinc-500 h-6 flex items-center justify-center">
                  {header}
                </div>
              ))}
              
              {/* Células */}
              {currentMonthData.weeks.map((week, weekIdx) => 
                week.map((day, dayIdx) => {
                  if (!day) {
                    return <div key={`empty-${weekIdx}-${dayIdx}`} className="aspect-square" />;
                  }

                  const dateStr = day.toISOString().slice(0, 10);
                  const dayData = dataMap.get(dateStr);
                  const pages = dayData?.totalPages ?? 0;
                  const isMet = dayData?.goalMet ?? false;

                  const status = getDailyStatus(pages, isMet);
                  const cellClass = monthCellClassMap[status];

                  return (
                    <div
                      key={dateStr}
                      title={getTooltipText(day, dateStr)}
                      className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-200 cursor-pointer text-xs sm:text-sm font-semibold ${cellClass}`}
                    >
                      {day.getDate()}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* --- VIEW: ANUAL (Heatmap clássico de 53 semanas) --- */}
        {viewMode === 'year' && (
          <div ref={scrollContainerRef} className="w-full overflow-x-auto select-none py-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
            <div className="min-w-175 flex flex-col gap-1 pr-4">
              {/* Rótulos dos Meses */}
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

                {/* Células de Dias do Ano */}
                <div className="flex gap-1">
                  {yearWeeks.map((week, weekIdx) => (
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
        )}

      </div>

      {/* Legenda de cores */}
      <div className="flex justify-between items-center text-xs text-zinc-500 pt-2 border-t border-zinc-800/60">
        <span className="flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-zinc-600" />
          Legenda baseada na meta ({dailyGoal} págs):
        </span>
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
