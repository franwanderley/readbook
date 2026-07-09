import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/AuthController.js';
import { AuthService } from '../services/authService.js';
import { UserRepository } from '../repositories/UserRepository.js';

export async function authRoutes(fastify: FastifyInstance) {
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  // Rotas públicas
  fastify.post('/signup', (request, reply) => authController.signUp(request, reply));
  fastify.post('/login', (request, reply) => authController.login(request, reply));
  fastify.post('/google', (request, reply) => authController.googleLogin(request, reply));
  
  // Rotas protegidas (Requer JWT)
  fastify.post('/goal', { preHandler: [fastify.authenticate] }, (request, reply) => authController.updateDailyGoal(request, reply));
  fastify.get('/me', { preHandler: [fastify.authenticate] }, (request, reply) => authController.me(request, reply));
}
