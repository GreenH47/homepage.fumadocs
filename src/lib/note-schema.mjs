import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

const text = z.string().trim().min(1);
const unique = (values) => new Set(values.map((value) => value.toLowerCase())).size === values.length;

export const noteSchema = pageSchema.extend({
  title: text,
  description: text,
  // Fumadocs separates multiple tag filters with commas.
  tags: z
    .array(text.regex(/^[^,]+$/, 'Use separate tags for each topic'))
    .refine(unique, 'Duplicate tag')
    .optional(),
  keywords: z.array(text).refine(unique, 'Duplicate keyword').optional(),
});
