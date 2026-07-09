import { FastifyInstance } from 'fastify';
import { ReadingLogController } from '../controllers/ReadingLogController.js';
import { ReadingLogService } from '../services/readingLogService.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { ReadingLogRepository } from '../repositories/ReadingLogRepository.js';

export async function readingLogRoutes(fastify: FastifyInstance) {
  const userRepository = new UserRepository();
  const readingLogRepository = new ReadingLogRepository();
  const readingLogService = new ReadingLogService(readingLogRepository);
  const readingLogController = new ReadingLogController(readingLogService, userRepository);

  // Aplica o middleware de autenticação a todas as rotas deste plugin
  fastify.addHook('preHandler', fastify.authenticate);

  fastify.post('/', (request, reply) => readingLogController.create(request, reply));
  fastify.get('/heatmap', (request, reply) => readingLogController.getHeatmap(request, reply));
  fastify.get('/history/:googleBookId', (request, reply) => readingLogController.getBookHistory(request, reply));
  fastify.get('/books', (request, reply) => readingLogController.getTrackedBooks(request, reply));
}
