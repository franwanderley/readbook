import { FastifyInstance } from 'fastify';
import { BookController } from '../controllers/BookController.js';
import { BookService } from '../services/bookService.js';

export async function bookRoutes(fastify: FastifyInstance) {
  const bookService = new BookService();
  const bookController = new BookController(bookService);

  fastify.get('/search', (request, reply) => bookController.search(request, reply));
  fastify.get('/:id', (request, reply) => bookController.details(request, reply));
}
