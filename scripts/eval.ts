import { readFile, writeFile } from 'node:fs/promises';
import { linksIn } from '@/common/chat/links';
import { textOf } from '@/common/chat/turns';
import { problemsIn } from '@/evals/check';
import { QUESTIONS } from '@/evals/questions';
import { askModel, PAUSE, requireModel, toMessage, wait } from './askModel';

interface Result {
  question: string;
  model: string;
  ranAt: string;
  seconds: number;
  problems: string[];
  links: number;
  answer: string;
}

const FILE = 'evals/results.json';
const chosen = requireModel();
const saved = process.argv.includes('--resume')
  ? (JSON.parse(await readFile(FILE, 'utf8').catch(() => '[]')) as Result[])
  : [];
const done = new Set(saved.map(({ question }) => question));

for (const item of QUESTIONS.filter(({ question }) => !done.has(question))) {
  const { chunks, seconds } = await askModel(chosen, item.question);
  const reply = await toMessage(chunks);
  const answer = textOf(reply);
  const problems = problemsIn(item, reply);
  const ranAt = new Date().toISOString();
  const links = linksIn(answer).length;
  saved.push({ question: item.question, model: chosen.name, ranAt, seconds, problems, links, answer });
  await writeFile(FILE, `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`${problems.length ? 'FAIL' : 'pass'}  ${item.question}  ${problems.join('; ')}`);
  await wait(PAUSE);
}

const passed = saved.filter(({ problems }) => !problems.length).length;
console.log(`${passed} of ${saved.length} passed`);
