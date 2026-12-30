import Form from 'next/form';
import { getFilters, type SearchInput } from '@/common/jobs/jobs';
import { FilterSelect } from './FilterSelect';

export async function SearchForm({ input }: { input: SearchInput }) {
  const filters = await getFilters().catch(() => null);

  return (
    <Form action="/search" className="grid grid-cols-1 gap-4">
      <div className="surface flex items-center gap-3 rounded-[18px] py-2.5 pr-2.5 pl-4.5 has-[input:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--color-lit)]">
        <label htmlFor="query" className="sr-only">
          Job title, skill or company
        </label>
        <input
          id="query"
          name="query"
          type="search"
          defaultValue={input.query}
          placeholder="Job title, skill or company"
          maxLength={100}
          className="h-12 min-w-0 flex-1 bg-transparent text-lg tracking-[-0.015em] caret-lit outline-none placeholder:text-[#8b8e96]"
        />
        <button type="submit" className="button bg-ink text-[#111] hover:bg-white">
          Search
        </button>
      </div>
      {filters && (
        <div className="grid gap-3 sm:grid-cols-3">
          <FilterSelect name="region" label="City" options={filters.regions} value={input.region} />
          <FilterSelect name="job_type" label="Work type" options={filters.job_types} value={input.job_type} />
          <FilterSelect
            name="posted_within"
            label="Posted in the last"
            options={filters.posted_within}
            value={input.posted_within}
          />
        </div>
      )}
    </Form>
  );
}
