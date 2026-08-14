import { Router } from 'express';
import { leaveController } from '../controllers/leaveController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

export const leaveRoutes = Router();

leaveRoutes.use(requireAuth);

leaveRoutes.get('/', leaveController.list);
leaveRoutes.post('/', leaveController.create);
leaveRoutes.put('/:id', leaveController.decide);
