import { z } from 'zod';

export const createLogSchema = z.object({
  googleBookId: z.string().min(1, 'Book ID is required'),
  stoppedPage: z.number().int().positive('Stopped page must be a positive integer'),
  notes: z.string().nullable().optional(),
});

export type CreateLogInput = z.infer<typeof createLogSchema>;
