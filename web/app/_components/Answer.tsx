import type { AnchorHTMLAttributes } from 'react';
import Markdown from 'react-markdown';
import { withoutUnfinishedLink } from '@/common/chat/links';
import type { Job } from '@/common/jobs/slim';

const ALLOWED = ['p', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'br'];

interface AnswerProps {
  text: string;
  jobs: Job[];
  running: boolean;
}

function JobLink({ href, children }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (!href) return <span>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

const COMPONENTS = { a: JobLink };

export function Answer({ text, jobs, running }: AnswerProps) {
  const known = new Set(jobs.map(({ url }) => url));

  return (
    <div className="answer max-w-[65ch]">
      <Markdown
        allowedElements={ALLOWED}
        unwrapDisallowed
        components={COMPONENTS}
        urlTransform={(url) => (known.has(url) ? url : '')}
      >
        {running ? withoutUnfinishedLink(text) : text}
      </Markdown>
    </div>
  );
}
