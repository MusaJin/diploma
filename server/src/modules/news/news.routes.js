import { Router } from 'express';
import { authMiddleware, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { newsController } from './news.controller.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', asyncHandler(newsController.list));
router.get('/:id', asyncHandler(newsController.getById));

router.use(authMiddleware);
router.use(requireRole(Role.admin));
router.post('/', asyncHandler(newsController.create));
router.put('/:id', asyncHandler(newsController.update));
router.delete('/:id', asyncHandler(newsController.remove));

export const newsRoutes = router;
