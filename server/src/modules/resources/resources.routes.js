import { Router } from 'express';
import { authMiddleware, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { resourcesController } from './resources.controller.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', asyncHandler(resourcesController.list));
router.get('/:id', asyncHandler(resourcesController.getById));

router.use(authMiddleware);
router.use(requireRole(Role.admin));
router.post('/', asyncHandler(resourcesController.create));
router.put('/:id', asyncHandler(resourcesController.update));
router.delete('/:id', asyncHandler(resourcesController.remove));

export const resourcesRoutes = router;
