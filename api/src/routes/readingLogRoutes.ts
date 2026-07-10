import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ReadingLogController } from '../controllers/ReadingLogController.js';
import { ReadingLogService } from '../services/readingLogService.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { ReadingLogRepository } from '../repositories/ReadingLogRepository.js';
import {
  createLogSchema,
  getHistoryParamsSchema,
  readingLogResponseSchema,
  heatmapResponseSchema,
  historyResponseSchema,
  trackedBooksResponseSchema,
} from '../validators/readingLog.schema.js';
import { errorResponseSchema } from '../validators/auth.schema.js';

export async function readingLogRoutes(fastify: FastifyInstance) {
  const api = fastify.withTypeProvider<ZodTypeProvider>();

  const userRepository = new UserRepository();
  const readingLogRepository = new ReadingLogRepository();
  const readingLogService = new ReadingLogService(readingLogRepository);
  const readingLogController = new ReadingLogController(readingLogService, userRepository);

  // Aplica o middleware de autenticação a todas as rotas deste plugin
  api.addHook('preHandler', fastify.authenticate);

  api.post('/', {
    schema: {
      body: createLogSchema,
      response: {
        201: readingLogResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => readingLogController.create(request as any, reply));

  api.get('/heatmap', {
    schema: {
      response: {
        200: heatmapResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => readingLogController.getHeatmap(request as any, reply));

  api.get('/history/:googleBookId', {
    schema: {
      params: getHistoryParamsSchema,
      response: {
        200: historyResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => readingLogController.getBookHistory(request as any, reply));

  api.get('/books', {
    schema: {
      response: {
        200: trackedBooksResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => readingLogController.getTrackedBooks(request as any, reply));
}
