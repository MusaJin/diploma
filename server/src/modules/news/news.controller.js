import { newsService } from './news.service.js';
import { createNewsSchema, updateNewsSchema } from './news.validation.js';
import { AppError } from '../../middleware/errorHandler.js';

function parseQueryPageLimit(query) {
  const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '20', 10) || 20));
  return { page, limit };
}

export const newsController = {
  // @desc    Get news list (paginated)
  // @route   GET /api/news
  // @access  Public
  async list(req, res) {
    const { page, limit } = parseQueryPageLimit(req.query);
    const result = await newsService.list(page, limit);
    res.json(result);
  },

  // @desc    Get single news by id
  // @route   GET /api/news/:id
  // @access  Public
  async getById(req, res) {
    const { id } = req.params;
    const news = await newsService.getById(id);
    res.json(news);
  },

  // @desc    Create news
  // @route   POST /api/news
  // @access  Private (Admin)
  async create(req, res) {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const data = createNewsSchema.safeParse(req.body);
    if (!data.success) {
      const msg = Object.values(data.error.flatten().fieldErrors).flat().join('; ') || 'Validation failed';
      throw new AppError(400, msg);
    }
    const news = await newsService.create(data.data);
    res.status(201).json(news);
  },

  // @desc    Update news by id
  // @route   PUT /api/news/:id
  // @access  Private (Admin)
  async update(req, res) {
    const { id } = req.params;
    const data = updateNewsSchema.safeParse(req.body);
    if (!data.success) {
      const msg = Object.values(data.error.flatten().fieldErrors).flat().join('; ') || 'Validation failed';
      throw new AppError(400, msg);
    }
    const news = await newsService.update(id, data.data);
    res.json(news);
  },

  // @desc    Delete news by id
  // @route   DELETE /api/news/:id
  // @access  Private (Admin)
  async remove(req, res) {
    const { id } = req.params;
    await newsService.remove(id);
    res.status(204).send();
  },
};
