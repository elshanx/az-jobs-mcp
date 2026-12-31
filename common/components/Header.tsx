import Link from 'next/link';
import { GitHubIcon } from './GitHubIcon';
import { Mark } from './Mark';

const link = 'inline-flex min-h-11 items-center transition-colors duration-160 hover:text-ink';

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-17 items-center justify-between bg-bg px-5 sm:h-20 sm:px-8">
      <Link href="/" className="flex min-h-11 items-center gap-3 text-[1.0625rem] font-medium tracking-[-0.01em]">
        <Mark className="w-5.5" />
        az-jobs
      </Link>
      <nav aria-label="Main" className="flex gap-5 text-[0.9375rem] text-soft sm:gap-8">
        <Link href="/search" className={link}>
          Search without AI
        </Link>
        <a href="https://github.com/elshanx/az-jobs-mcp" className={`${link} gap-2 max-sm:hidden`}>
          <GitHubIcon className="w-4.5" />
          GitHub
        </a>
      </nav>
    </header>
  );
}
