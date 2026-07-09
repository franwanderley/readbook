import { FastifyRequest, FastifyReply } from 'fastify';
import { BaseController } from './BaseController.js';
import { BookService } from '../services/bookService.js';

export class BookController extends BaseController {
  constructor(private readonly bookService: BookService) {
    super();
  }

  async search(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { q } = request.query as { q?: string };
      if (!q) {
        throw new Error('Search query parameter "q" is required');
      }

      const results = await this.bookService.searchBooks(q);
      return this.handleSuccess(reply, results);
    } catch (error) {
      return this.handleError(reply, error, 'searchBooks');
    }
  }

  async details(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const details = await this.bookService.getBookDetails(id);
      
      return this.handleSuccess(reply, details);
    } catch (error) {
      return this.handleError(reply, error, 'getBookDetails');
    }
  }
}
