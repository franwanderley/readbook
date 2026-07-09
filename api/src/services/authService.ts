import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { UserRepository } from '../repositories/UserRepository.js';
import { config } from '../config/unifiedConfig.js';

export class AuthService {
  private googleClient: OAuth2Client;

  constructor(private readonly userRepository: UserRepository) {
    this.googleClient = new OAuth2Client(config.auth.googleClientId);
  }

  async signUp(email: string, name: string, password?: string) {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    let passwordHash: string | null = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    return this.userRepository.create({
      email,
      name,
      passwordHash,
    });
  }

  async login(email: string, password?: string) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.passwordHash) {
      throw new Error('This account uses Google Login. Please sign in with Google.');
    }

    if (!password) {
      throw new Error('Password is required');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    return user;
  }

  async googleLogin(token: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: token,
        audience: config.auth.googleClientId,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email || !payload.name) {
        throw new Error('Invalid Google token payload');
      }

      const { email, name } = payload;
      let user = await this.userRepository.findByEmail(email);

      if (!user) {
        // Se o usuário não existir, cria uma conta nova baseada no e-mail do Google
        user = await this.userRepository.create({
          email,
          name,
          passwordHash: null,
        });
      }

      return user;
    } catch (error) {
      throw new Error(`Google authentication failed: ${(error as Error).message}`);
    }
  }

  async updateDailyGoal(userId: string, dailyGoal: number) {
    if (dailyGoal <= 0) {
      throw new Error('Daily goal must be a positive integer');
    }
    return this.userRepository.updateGoal(userId, dailyGoal);
  }
}
