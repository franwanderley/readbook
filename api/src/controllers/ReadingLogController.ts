import { FastifyRequest, FastifyReply, RawServerDefault, RawRequestDefaultExpression, FastifySchema, RouteGenericInterface } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { BaseController } from './BaseController.js';
import { ReadingLogService } from '../services/readingLogService.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { CreateLogInput, getHistoryParamsSchema } from '../validators/readingLog.schema.js';
import { z } from 'zod';

type ZodRequest<T extends RouteGenericInterface> = FastifyRequest<
  T,
  RawServerDefault,
  RawRequestDefaultExpression<RawServerDefault>,
  FastifySchema,
  ZodTypeProvider
>;

type GetHistoryParams = z.infer<typeof getHistoryParamsSchema>;

export class ReadingLogController extends BaseController {
  constructor(
    private readonly readingLogService: ReadingLogService,
    private readonly userRepository: UserRepository
  ) {
    super();
  }

  async create(request: ZodRequest<{ Body: CreateLogInput }>, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      const { googleBookId, stoppedPage, notes } = request.body;

      const log = await this.readingLogService.createLog(
        userPayload.id,
        googleBookId,
        stoppedPage,
        notes
      );

      return this.handleSuccess(reply, log, 201);
    } catch (error) {
      return this.handleError(reply, error, 'createLog');
    }
  }

  async getHeatmap(request: ZodRequest<{}>, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      
      const user = await this.userRepository.findById(userPayload.id);
      if (!user) {
        throw new Error('User not found');
      }

      const heatmap = await this.readingLogService.getHeatmap(user.id, user.dailyGoal);
      
      return this.handleSuccess(reply, heatmap);
    } catch (error) {
      return this.handleError(reply, error, 'getHeatmap');
    }
  }

  async getBookHistory(request: ZodRequest<{ Params: GetHistoryParams }>, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      const { googleBookId } = request.params;

      const history = await this.readingLogService.getBookHistory(userPayload.id, googleBookId);
      
      return this.handleSuccess(reply, history);
    } catch (error) {
      return this.handleError(reply, error, 'getBookHistory');
    }
  }

  async getTrackedBooks(request: ZodRequest<{}>, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      const bookIds = await this.readingLogService.getTrackedBookIds(userPayload.id);
      
      return this.handleSuccess(reply, bookIds);
    } catch (error) {
      return this.handleError(reply, error, 'getTrackedBooks');
    }
  }
}
