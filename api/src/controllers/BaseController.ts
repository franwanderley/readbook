import { FastifyReply } from 'fastify';

export class BaseController {
  protected handleSuccess<T>(reply: FastifyReply, data: T, statusCode = 200) {
    return reply.status(statusCode).send(data);
  }

  protected handleError(reply: FastifyReply, error: unknown, actionName: string) {
    const message = error instanceof Error ? error.message : 'Unknown internal error';
    
    // Log do erro no servidor (ou Sentry se estivesse configurado)
    console.error(`[BaseController] Error in action '${actionName}':`, error);

    // Retorna resposta padronizada
    return reply.status(400).send({
      success: false,
      error: message,
    });
  }
}
