import { z } from 'zod';

export const createNewsSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.coerce.date().optional(),
  text: z.string().optional().nullable(),
  images: z.array(z.string()).optional().default([]),
});

export const updateNewsSchema = createNewsSchema.partial();
