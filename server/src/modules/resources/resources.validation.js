import { z } from 'zod';

export const createResourceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  type: z.enum(['link', 'file', 'course']).optional().default('link'),
  urlOrPath: z.string().min(1, 'URL or path is required'),
  category: z.string().optional().nullable(),
});

export const updateResourceSchema = createResourceSchema.partial();
