import { z } from 'zod';

const id = z.coerce.number().int().positive().optional().catch(undefined);

export const searchInput = z.object({
  query: z.string().trim().max(100).optional().catch(undefined),
  region: id,
  job_type: id,
  posted_within: id,
  page: id,
});
