import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { AuthController } from '../controllers/AuthController.js';
import { AuthService } from '../services/authService.js';
import { UserRepository } from '../repositories/UserRepository.js';
import {
  signUpSchema,
  loginSchema,
  googleLoginSchema,
  updateGoalSchema,
  authSuccessResponseSchema,
  updateGoalResponseSchema,
  meResponseSchema,
  errorResponseSchema,
} from '../validators/auth.schema.js';

export async function authRoutes(fastify: FastifyInstance) {
  const api = fastify.withTypeProvider<ZodTypeProvider>();

  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  // Rotas públicas
  api.post('/signup', {
    schema: {
      body: signUpSchema,
      response: {
        201: authSuccessResponseSchema,
        400: errorResponseSchema,
      },
    },
  }, (request, reply) => authController.signUp(request as any, reply));

  api.post('/login', {
    schema: {
      body: loginSchema,
      response: {
        200: authSuccessResponseSchema,
        400: errorResponseSchema,
      },
    },
  }, (request, reply) => authController.login(request as any, reply));

  api.post('/google', {
    schema: {
      body: googleLoginSchema,
      response: {
        200: authSuccessResponseSchema,
        400: errorResponseSchema,
      },
    },
  }, (request, reply) => authController.googleLogin(request as any, reply));
  
  // Rotas protegidas (Requer JWT)
  api.post('/goal', {
    preHandler: [fastify.authenticate],
    schema: {
      body: updateGoalSchema,
      response: {
        200: updateGoalResponseSchema,
        400: errorResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => authController.updateDailyGoal(request as any, reply));

  api.get('/me', {
    preHandler: [fastify.authenticate],
    schema: {
      response: {
        200: meResponseSchema,
        401: errorResponseSchema,
      },
    },
  }, (request, reply) => authController.me(request, reply));
}
