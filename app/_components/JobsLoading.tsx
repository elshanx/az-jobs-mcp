const ROWS = ['first', 'second', 'third'];

export function JobsLoading() {
  return (
    <div aria-hidden="true" className="grid content-start gap-2">
      {ROWS.map((row) => (
        <div key={row} className="grid h-19 content-center gap-2.5 rounded-[13px] bg-raised px-4.5">
          <div className="h-3 w-3/5 animate-pulse rounded bg-hover" />
          <div className="h-2.5 w-1/3 animate-pulse rounded bg-hover" />
        </div>
      ))}
    </div>
  );
}
