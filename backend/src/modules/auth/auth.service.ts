import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ConflictError, UnauthorizedError } from '../../shared/errors.js';
import { createUser, findUserByEmail } from '../users/users.repo.js';
import { hashPassword, verifyPassword } from './password.util.js';

export interface AuthResult {
  token: string;
  user: { id: string; email: string; displayName: string };
}

function issueToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '30d' });
}

export async function registerUser(email: string, password: string, displayName: string): Promise<AuthResult> {
  const existing = findUserByEmail(email);
  if (existing) throw new ConflictError('Email already registered');

  const passwordHash = await hashPassword(password);
  const user = createUser({ email, passwordHash, displayName });
  return {
    token: issueToken(user.id),
    user: { id: user.id, email: user.email, displayName: user.displayName },
  };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const user = findUserByEmail(email);
  if (!user) throw new UnauthorizedError('Invalid email or password');

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) throw new UnauthorizedError('Invalid email or password');

  return {
    token: issueToken(user.id),
    user: { id: user.id, email: user.email, displayName: user.displayName },
  };
}

export function verifyToken(token: string): { userId: string } {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    return { userId: payload.sub };
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
