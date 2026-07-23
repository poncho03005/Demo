import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../shared/errors.js';
import { verifyToken } from './auth.service.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing bearer token'));
  }
  const token = header.slice('Bearer '.length);
  const { userId } = verifyToken(token);
  req.userId = userId;
  next();
}
