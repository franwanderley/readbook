import { ReadingLogRepository } from '../repositories/ReadingLogRepository.js';

export class ReadingLogService {
  constructor(private readonly readingLogRepository: ReadingLogRepository) {}

  async createLog(userId: string, googleBookId: string, stoppedPage: number, notes?: string | null) {
    if (stoppedPage <= 0) {
      throw new Error('Stopped page must be a positive integer');
    }

    const lastLog = await this.readingLogRepository.findLastLogByBook(userId, googleBookId);
    let pagesRead = stoppedPage;

    if (lastLog) {
      if (stoppedPage < lastLog.stoppedPage) {
        throw new Error(`New page (${stoppedPage}) cannot be less than the previously logged page (${lastLog.stoppedPage})`);
      }
      pagesRead = stoppedPage - lastLog.stoppedPage;
    }

    return this.readingLogRepository.create({
      userId,
      googleBookId,
      stoppedPage,
      pagesRead,
      notes,
    });
  }

  async getBookHistory(userId: string, googleBookId: string) {
    return this.readingLogRepository.findHistoryByBook(userId, googleBookId);
  }

  async getHeatmap(userId: string, dailyGoal: number) {
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1);
    startDate.setHours(0, 0, 0, 0); // Começo do dia de 1 ano atrás

    const logs = await this.readingLogRepository.findLogsForLastYear(userId, startDate);

    // Agrupa e soma as páginas por data YYYY-MM-DD
    const aggregatedData: Record<string, number> = {};

    logs.forEach((log) => {
      // Formata a data para YYYY-MM-DD baseado no fuso horário do servidor / UTC
      const dateKey = log.createdAt.toISOString().slice(0, 10);
      aggregatedData[dateKey] = (aggregatedData[dateKey] || 0) + log.pagesRead;
    });

    // Converte o mapa agrupado no formato de array de resposta do heatmap
    return Object.entries(aggregatedData).map(([date, totalPages]) => ({
      date,
      totalPages,
      goalMet: totalPages >= dailyGoal,
    }));
  }

  async getTrackedBookIds(userId: string) {
    return this.readingLogRepository.findUniqueBookIdsByUser(userId);
  }
}
