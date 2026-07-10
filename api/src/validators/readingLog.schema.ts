import { z } from 'zod';

export const createLogSchema = z.object({
  googleBookId: z.string().min(1, 'Book ID is required'),
  stoppedPage: z.number().int().positive('Stopped page must be a positive integer'),
  notes: z.string().nullable().optional(),
});

export type CreateLogInput = z.infer<typeof createLogSchema>;

export const getHistoryParamsSchema = z.object({
  googleBookId: z.string().min(1, 'Book ID is required'),
});

export const readingLogResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  googleBookId: z.string(),
  stoppedPage: z.number().int(),
  pagesRead: z.number().int(),
  notes: z.string().nullable(),
  createdAt: z.date(),
});

export const heatmapResponseSchema = z.array(
  z.object({
    date: z.string(),
    totalPages: z.number().int(),
    goalMet: z.boolean(),
  })
);

export const historyResponseSchema = z.array(readingLogResponseSchema);

export const trackedBooksResponseSchema = z.array(z.string());
