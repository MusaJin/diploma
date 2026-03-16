import { Router } from 'express';
import { authMiddleware, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { usersController } from './users.controller.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authMiddleware);
router.use(requireRole(Role.admin));

router.get('/', asyncHandler(usersController.list));

export const usersRoutes = router;
