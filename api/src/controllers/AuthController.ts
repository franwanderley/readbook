import {
  FastifyRequest,
  FastifyReply,
  RawServerDefault,
  RawRequestDefaultExpression,
  FastifySchema,
  RouteGenericInterface,
} from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { BaseController } from "./BaseController.js";
import { AuthService } from "../services/authService.js";
import {
  SignUpInput,
  LoginInput,
  GoogleLoginInput,
  UpdateGoalInput,
} from "../validators/auth.schema.js";

type ZodRequest<T extends RouteGenericInterface> = FastifyRequest<
  T,
  RawServerDefault,
  RawRequestDefaultExpression<RawServerDefault>,
  FastifySchema,
  ZodTypeProvider
>;

export class AuthController extends BaseController {
  constructor(private readonly authService: AuthService) {
    super();
  }

  async signUp(
    request: ZodRequest<{ Body: SignUpInput }>,
    reply: FastifyReply,
  ) {
    try {
      const { email, name, password } = request.body;
      const user = await this.authService.signUp(email, name, password);

      const token = request.server.jwt.sign({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      return this.handleSuccess(
        reply,
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            dailyGoal: user.dailyGoal,
          },
          token,
        },
        201,
      );
    } catch (error) {
      return this.handleError(reply, error, "signUp");
    }
  }

  async login(request: ZodRequest<{ Body: LoginInput }>, reply: FastifyReply) {
    try {
      const { email, password } = request.body;
      const user = await this.authService.login(email, password);

      const token = request.server.jwt.sign({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      return this.handleSuccess(reply, {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          dailyGoal: user.dailyGoal,
        },
        token,
      });
    } catch (error) {
      return this.handleError(reply, error, "login");
    }
  }

  async googleLogin(
    request: ZodRequest<{ Body: GoogleLoginInput }>,
    reply: FastifyReply,
  ) {
    try {
      const { token: googleToken } = request.body;
      const user = await this.authService.googleLogin(googleToken);

      const token = request.server.jwt.sign({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      return this.handleSuccess(reply, {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          dailyGoal: user.dailyGoal,
        },
        token,
      });
    } catch (error) {
      return this.handleError(reply, error, "googleLogin");
    }
  }

  async updateDailyGoal(
    request: ZodRequest<{ Body: UpdateGoalInput }>,
    reply: FastifyReply,
  ) {
    try {
      const userPayload = request.user as { id: string };
      const { dailyGoal } = request.body;

      const updatedUser = await this.authService.updateDailyGoal(
        userPayload.id,
        dailyGoal,
      );

      return this.handleSuccess(reply, {
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          dailyGoal: updatedUser.dailyGoal,
        },
      });
    } catch (error) {
      return this.handleError(reply, error, "updateDailyGoal");
    }
  }

  async me(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userPayload = request.user as {
        id: string;
        email: string;
        name: string;
      };
      return this.handleSuccess(reply, { user: userPayload });
    } catch (error) {
      return this.handleError(reply, error, "me");
    }
  }
}
