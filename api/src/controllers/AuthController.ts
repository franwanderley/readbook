import { FastifyRequest, FastifyReply } from 'fastify';
import { BaseController } from './BaseController.js';
import { AuthService } from '../services/authService.js';
import { signUpSchema, loginSchema, googleLoginSchema, updateGoalSchema } from '../validators/auth.schema.js';

export class AuthController extends BaseController {
  constructor(private readonly authService: AuthService) {
    super();
  }

  async signUp(request: FastifyRequest, reply: FastifyReply) {
    try {
      const body = signUpSchema.parse(request.body);
      const user = await this.authService.signUp(body.email, body.name, body.password);
      
      const token = request.server.jwt.sign({ id: user.id, email: user.email, name: user.name });

      return this.handleSuccess(reply, {
        user: { id: user.id, email: user.email, name: user.name, dailyGoal: user.dailyGoal },
        token,
      }, 201);
    } catch (error) {
      return this.handleError(reply, error, 'signUp');
    }
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    try {
      const body = loginSchema.parse(request.body);
      const user = await this.authService.login(body.email, body.password);

      const token = request.server.jwt.sign({ id: user.id, email: user.email, name: user.name });

      return this.handleSuccess(reply, {
        user: { id: user.id, email: user.email, name: user.name, dailyGoal: user.dailyGoal },
        token,
      });
    } catch (error) {
      return this.handleError(reply, error, 'login');
    }
  }

  async googleLogin(request: FastifyRequest, reply: FastifyReply) {
    try {
      const body = googleLoginSchema.parse(request.body);
      const user = await this.authService.googleLogin(body.token);

      const token = request.server.jwt.sign({ id: user.id, email: user.email, name: user.name });

      return this.handleSuccess(reply, {
        user: { id: user.id, email: user.email, name: user.name, dailyGoal: user.dailyGoal },
        token,
      });
    } catch (error) {
      return this.handleError(reply, error, 'googleLogin');
    }
  }

  async updateDailyGoal(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      const body = updateGoalSchema.parse(request.body);
      
      const updatedUser = await this.authService.updateDailyGoal(userPayload.id, body.dailyGoal);

      return this.handleSuccess(reply, {
        user: { id: updatedUser.id, email: updatedUser.email, name: updatedUser.name, dailyGoal: updatedUser.dailyGoal },
      });
    } catch (error) {
      return this.handleError(reply, error, 'updateDailyGoal');
    }
  }

  async me(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userPayload = request.user as { id: string };
      // O usuário já está autenticado pelo middleware de JWT
      return this.handleSuccess(reply, { user: userPayload });
    } catch (error) {
      return this.handleError(reply, error, 'me');
    }
  }
}
