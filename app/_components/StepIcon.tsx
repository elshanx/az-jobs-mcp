import { Mark } from '@/common/components/Mark';

export type StepStatus = 'running' | 'done' | 'failed' | 'stopped';

const ICONS = {
  done: { path: 'm3 8.5 3.5 3.500L13 4.500', className: 'text-lit' },
  failed: { path: 'm4 4 8 8M12 4l-8 8', className: 'text-bad' },
  stopped: { path: 'M4 4h8v8H4z', className: 'text-soft' },
};

export function StepIcon({ status }: { status: StepStatus }) {
  if (status === 'running') return <Mark running className="w-4 flex-none" />;
  const { path, className } = ICONS[status];

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`w-4 flex-none ${className}`}
    >
      <path d={path} />
    </svg>
  );
}
