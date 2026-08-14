import type { NextFunction, Response } from 'express';
import type { UserRole } from '../models/userModel.js';
import type { AuthedRequest } from './authMiddleware.js';

export const requireRole = (allowed: UserRole[]) => {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const role = req.auth?.role;
    if (!role) {
      res.status(401).json({ message: 'Unauthenticated' });
      return;
    }

    if (!allowed.includes(role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }

    next();
  };
};
