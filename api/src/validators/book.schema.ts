import { z } from 'zod';

export const searchBooksQuerySchema = z.object({
  q: z.string().min(1, 'Search query is required'),
});

export const getBookDetailsParamsSchema = z.object({
  id: z.string().min(1, 'Book ID is required'),
});

export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()),
  description: z.string(),
  pageCount: z.number().int(),
  thumbnail: z.string().nullable(),
  publishedDate: z.string().nullable(),
});

export const searchBooksResponseSchema = z.array(bookSchema);

export const bookDetailsResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()),
  description: z.string(),
  pageCount: z.number().int(),
  thumbnail: z.string().nullable(),
  publishedDate: z.string().nullable(),
  publisher: z.string().nullable(),
});
