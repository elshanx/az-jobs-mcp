import type { Option } from '@/common/jobs/schemas';

interface FilterSelectProps {
  name: string;
  label: string;
  options: Option[];
  value?: number;
}

export function FilterSelect({ name, label, options, value }: FilterSelectProps) {
  return (
    <label className="grid gap-1.5 text-sm text-soft">
      {label}
      <span className="relative">
        <select
          name={name}
          defaultValue={value ?? ''}
          className="surface min-h-12 w-full appearance-none rounded-xl pr-10 pl-3.5 text-base text-ink"
        >
          <option value="">Any</option>
          {options.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 w-3 -translate-y-1/2"
        >
          <path d="m2 4 4 4 4-4" />
        </svg>
      </span>
    </label>
  );
}
