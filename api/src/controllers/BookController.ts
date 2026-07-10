import { FastifyRequest, FastifyReply, RawServerDefault, RawRequestDefaultExpression, FastifySchema, RouteGenericInterface } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { BaseController } from './BaseController.js';
import { BookService } from '../services/bookService.js';
import { z } from 'zod';
import { searchBooksQuerySchema, getBookDetailsParamsSchema } from '../validators/book.schema.js';

type ZodRequest<T extends RouteGenericInterface> = FastifyRequest<
  T,
  RawServerDefault,
  RawRequestDefaultExpression<RawServerDefault>,
  FastifySchema,
  ZodTypeProvider
>;

type SearchQuery = z.infer<typeof searchBooksQuerySchema>;
type GetBookDetailsParams = z.infer<typeof getBookDetailsParamsSchema>;

export class BookController extends BaseController {
  constructor(private readonly bookService: BookService) {
    super();
  }

  async search(request: ZodRequest<{ Querystring: SearchQuery }>, reply: FastifyReply) {
    try {
      const { q } = request.query;
      const results = await this.bookService.searchBooks(q);
      return this.handleSuccess(reply, results);
    } catch (error) {
      return this.handleError(reply, error, 'searchBooks');
    }
  }

  async details(request: ZodRequest<{ Params: GetBookDetailsParams }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const details = await this.bookService.getBookDetails(id);
      
      return this.handleSuccess(reply, details);
    } catch (error) {
      return this.handleError(reply, error, 'getBookDetails');
    }
  }
}
