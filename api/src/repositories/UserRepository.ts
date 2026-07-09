import { prisma } from '../lib/prisma.js';

export class UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: { email: string; name: string; passwordHash?: string | null }) {
    return prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: data.passwordHash || null,
      },
    });
  }

  async updateGoal(id: string, dailyGoal: number) {
    return prisma.user.update({
      where: { id },
      data: { dailyGoal },
    });
  }
}
