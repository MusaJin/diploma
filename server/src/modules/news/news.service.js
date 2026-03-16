import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

function parseId(id) {
  const n = parseInt(id, 10);
  if (Number.isNaN(n)) throw new AppError(400, 'Invalid id');
  return n;
}

export const newsService = {
  async list(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.news.findMany({
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      prisma.news.count(),
    ]);
    return { items, total, page, limit };
  },

  async getById(id) {
    const numId = parseId(id);
    const news = await prisma.news.findUnique({
      where: { id: numId },
    });
    if (!news) {
      throw new AppError(404, 'News not found');
    }
    return news;
  },

  async create(input) {
    return prisma.news.create({
      data: {
        title: input.title,
        date: input.date ?? new Date(),
        text: input.text ?? undefined,
        images: input.images ?? [],
      },
    });
  },

  async update(id, input) {
    const numId = parseId(id);
    await this.getById(id);
    return prisma.news.update({
      where: { id: numId },
      data: {
        ...(input.title != null && { title: input.title }),
        ...(input.date !== undefined && { date: input.date }),
        ...(input.text !== undefined && { text: input.text }),
        ...(input.images !== undefined && { images: input.images }),
      },
    });
  },

  async remove(id) {
    const numId = parseId(id);
    await this.getById(id);
    await prisma.news.delete({ where: { id: numId } });
  },
};
