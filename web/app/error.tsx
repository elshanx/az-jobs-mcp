'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto grid w-full max-w-[47.5rem] flex-1 content-center justify-items-start gap-5 px-5 pb-24">
      <h1 className="text-3xl leading-tight font-medium tracking-[-0.03em]">This page did not load</h1>
      <p className="text-soft">An error in the app stopped it. Try again, or reload the page.</p>
      <button type="button" onClick={reset} className="button bg-ink text-[#111] hover:bg-white">
        Try again
      </button>
    </main>
  );
}
