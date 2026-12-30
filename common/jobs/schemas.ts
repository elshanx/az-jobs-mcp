import { z } from 'zod';

const listing = z.object({
  title: z.string(),
  slug: z.string(),
  company: z.string().nullable(),
  salary: z.number().nullable(),
  posted: z.string().nullable(),
  url: z.url({ protocol: /^https$/, hostname: /^jobsearch\.az$/ }),
});

export const rawSearch = z.object({
  jobs: z.array(listing),
  next_page: z.number().nullable(),
  related: z.object({ jobs: z.array(listing) }).optional(),
});

export const rawJob = listing.extend({
  category: z.string().nullable(),
  deadline: z.string().nullable(),
  description: z.string(),
});

const option = z.object({ id: z.number(), title: z.string() });

export const rawFilters = z.object({
  regions: z.array(option.extend({ jobs: z.number() })),
  job_types: z.array(option),
  position_levels: z.array(option),
  posted_within: z.array(option),
  salary_ranges: z.array(option),
  sort: z.array(option),
});

export type RawListing = z.infer<typeof listing>;
export type RawSearch = z.infer<typeof rawSearch>;
export type RawJob = z.infer<typeof rawJob>;
export type Filters = z.infer<typeof rawFilters>;
export type Option = z.infer<typeof option>;
