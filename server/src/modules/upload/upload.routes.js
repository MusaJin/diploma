import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { authMiddleware, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../middleware/asyncHandler.js';
import { AppError } from '../../middleware/errorHandler.js';
import { Role } from '@prisma/client';

const router = Router();
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-').slice(0, 50);
    const name = `${base}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /^image\/(jpeg|png|gif|webp)$/i.test(file.mimetype);
    if (allowed) cb(null, true);
    else cb(new AppError(400, 'Только изображения: JPEG, PNG, GIF, WebP'));
  },
});

router.use(authMiddleware);
router.use(requireRole(Role.admin));

router.post('/', upload.single('file'), asyncHandler((req, res) => {
  if (!req.file) {
    throw new AppError(400, 'Файл не выбран');
  }
  const pathInDb = `/uploads/${req.file.filename}`;
  res.status(201).json({ path: pathInDb });
}));

export const uploadRoutes = router;
