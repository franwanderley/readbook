import { prisma } from '../lib/prisma.js';

export class ReadingLogRepository {
  async findLastLogByBook(userId: string, googleBookId: string) {
    return prisma.readingLog.findFirst({
      where: {
        userId,
        googleBookId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(data: {
    userId: string;
    googleBookId: string;
    stoppedPage: number;
    pagesRead: number;
    notes?: string | null;
  }) {
    return prisma.readingLog.create({
      data: {
        userId: data.userId,
        googleBookId: data.googleBookId,
        stoppedPage: data.stoppedPage,
        pagesRead: data.pagesRead,
        notes: data.notes || null,
      },
    });
  }

  async findHistoryByBook(userId: string, googleBookId: string) {
    return prisma.readingLog.findMany({
      where: {
        userId,
        googleBookId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findLogsForLastYear(userId: string, startDate: Date) {
    return prisma.readingLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
        pagesRead: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async findUniqueBookIdsByUser(userId: string) {
    const logs = await prisma.readingLog.findMany({
      where: { userId },
      select: { googleBookId: true },
      distinct: ['googleBookId'],
    });
    return logs.map((log) => log.googleBookId);
  }
}
