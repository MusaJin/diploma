import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

export const resourcesService = {
  async list(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.resource.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.resource.count(),
    ]);
    return { items, total, page, limit };
  },

  async getById(id) {
    const resource = await prisma.resource.findUnique({
      where: { id },
    });
    if (!resource) {
      throw new AppError(404, 'Resource not found');
    }
    return resource;
  },

  async create(input) {
    return prisma.resource.create({
      data: {
        title: input.title,
        description: input.description ?? undefined,
        type: input.type,
        urlOrPath: input.urlOrPath,
        category: input.category ?? undefined,
      },
    });
  },

  async update(id, input) {
    await this.getById(id);
    return prisma.resource.update({
      where: { id },
      data: {
        ...(input.title != null && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.type != null && { type: input.type }),
        ...(input.urlOrPath != null && { urlOrPath: input.urlOrPath }),
        ...(input.category !== undefined && { category: input.category }),
      },
    });
  },

  async remove(id) {
    await this.getById(id);
    await prisma.resource.delete({ where: { id } });
  },
};
