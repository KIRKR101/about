import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const writings = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/writings' }),
	schema: z.object({
		title: z.string(),
		longTitle: z.string().optional(),
		date: z.string(),
		snippet: z.string(),
		unlisted: z.boolean().default(false)
	})
});

export const collections = { writings };
