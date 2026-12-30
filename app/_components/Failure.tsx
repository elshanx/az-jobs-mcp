import Link from 'next/link';

export function Failure({ onRetry }: { onRetry?: () => void }) {
  if (!onRetry) return <p className="text-soft">This question got no answer because of an error.</p>;

  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p className="text-bad">The answer stopped because of an error.</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={onRetry} className="button bg-raised hover:bg-hover">
          Try again
        </button>
        <Link
          href="/search"
          className="inline-flex min-h-11 items-center underline decoration-lit underline-offset-4 transition-colors duration-160 hover:text-lit"
        >
          Search without AI
        </Link>
      </div>
    </div>
  );
}
