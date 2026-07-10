import { z } from 'zod';

export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const googleLoginSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export const updateGoalSchema = z.object({
  dailyGoal: z.number().int().positive('Goal must be a positive integer'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;

export const authSuccessResponseSchema = z.object({
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    name: z.string(),
    dailyGoal: z.number().int(),
  }),
  token: z.string(),
});

export const updateGoalResponseSchema = z.object({
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    name: z.string(),
    dailyGoal: z.number().int(),
  }),
});

export const meResponseSchema = z.object({
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    name: z.string(),
  }),
});

export const errorResponseSchema = z.object({
  success: z.boolean(),
  error: z.string(),
});
