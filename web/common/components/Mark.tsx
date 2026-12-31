const SQUARES = [
  { id: 'top-left', path: 'M0 0h8.5v8.5H0z', delay: '0s' },
  { id: 'top-right', path: 'M11.5 0H20v8.5h-8.500z', delay: '0.3s' },
  { id: 'bottom-right', path: 'M11.5 11.5H20V20h-8.500z', delay: '0.6s' },
  { id: 'bottom-left', path: 'M0 11.5h8.5V20H0z', delay: '0.9s' },
];

interface MarkProps {
  className?: string;
  running?: boolean;
}

export function Mark({ className, running = false }: MarkProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      {SQUARES.map(({ id, path, delay }) => (
        <path
          key={id}
          d={path}
          className={running ? 'animate-square fill-dim' : id === 'top-right' ? 'fill-lit' : 'fill-dim'}
          style={running ? { animationDelay: delay } : undefined}
        />
      ))}
    </svg>
  );
}
