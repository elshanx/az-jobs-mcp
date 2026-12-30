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
      <select
        name={name}
        defaultValue={value ?? ''}
        className="surface min-h-12 w-full rounded-xl border-r-12 border-transparent px-3.5 text-base text-ink"
      >
        <option value="">Any</option>
        {options.map(({ id, title }) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}
