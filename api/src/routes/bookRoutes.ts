import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { BookController } from '../controllers/BookController.js';
import { BookService } from '../services/bookService.js';
import {
  searchBooksQuerySchema,
  searchBooksResponseSchema,
  getBookDetailsParamsSchema,
  bookDetailsResponseSchema,
} from '../validators/book.schema.js';
import { errorResponseSchema } from '../validators/auth.schema.js';

export async function bookRoutes(fastify: FastifyInstance) {
  const api = fastify.withTypeProvider<ZodTypeProvider>();

  const bookService = new BookService();
  const bookController = new BookController(bookService);

  api.get('/search', {
    schema: {
      querystring: searchBooksQuerySchema,
      response: {
        200: searchBooksResponseSchema,
        400: errorResponseSchema,
      },
    },
  }, (request, reply) => bookController.search(request as any, reply));

  api.get('/:id', {
    schema: {
      params: getBookDetailsParamsSchema,
      response: {
        200: bookDetailsResponseSchema,
        400: errorResponseSchema,
      },
    },
  }, (request, reply) => bookController.details(request as any, reply));
}
