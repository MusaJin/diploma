import { resourcesService } from './resources.service.js';
import { createResourceSchema, updateResourceSchema } from './resources.validation.js';
import { AppError } from '../../middleware/errorHandler.js';

function parseQueryPageLimit(query) {
  const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '20', 10) || 20));
  return { page, limit };
}

export const resourcesController = {
  // @desc    Get resources list (paginated)
  // @route   GET /api/resources
  // @access  Public
  async list(req, res) {
    const { page, limit } = parseQueryPageLimit(req.query);
    const result = await resourcesService.list(page, limit);
    res.json(result);
  },

  // @desc    Get single resource by id
  // @route   GET /api/resources/:id
  // @access  Public
  async getById(req, res) {
    const { id } = req.params;
    const resource = await resourcesService.getById(id);
    res.json(resource);
  },

  // @desc    Create resource
  // @route   POST /api/resources
  // @access  Private (Admin)
  async create(req, res) {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const data = createResourceSchema.safeParse(req.body);
    if (!data.success) {
      const msg = Object.values(data.error.flatten().fieldErrors).flat().join('; ') || 'Validation failed';
      throw new AppError(400, msg);
    }
    const resource = await resourcesService.create(data.data);
    res.status(201).json(resource);
  },

  // @desc    Update resource by id
  // @route   PUT /api/resources/:id
  // @access  Private (Admin)
  async update(req, res) {
    const { id } = req.params;
    const data = updateResourceSchema.safeParse(req.body);
    if (!data.success) {
      const msg = Object.values(data.error.flatten().fieldErrors).flat().join('; ') || 'Validation failed';
      throw new AppError(400, msg);
    }
    const resource = await resourcesService.update(id, data.data);
    res.json(resource);
  },

  // @desc    Delete resource by id
  // @route   DELETE /api/resources/:id
  // @access  Private (Admin)
  async remove(req, res) {
    const { id } = req.params;
    await resourcesService.remove(id);
    res.status(204).send();
  },
};
