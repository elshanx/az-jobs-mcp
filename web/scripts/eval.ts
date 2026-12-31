import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { textOf } from '@/common/chat/turns';
import type { ChatMessage } from '@/common/chat/types';
import { problemsIn } from '@/evals/check';
import { QUESTIONS } from '@/evals/questions';
import { askModel, PAUSE, requireModel, toMessage, wait } from './askModel';

interface Result {
  question: string;
  model: string;
  ranAt: string;
  seconds: number;
  problems: string[];
  answer: string;
  parts: ChatMessage['parts'];
}

const [name = 'latest', ...only] = process.argv.slice(2);
const file = `evals/results/${name}.json`;
const chosen = requireModel();
await mkdir('evals/results', { recursive: true });
const saved = JSON.parse(await readFile(file, 'utf8').catch(() => '[]')) as Result[];
const done = new Set(saved.map(({ question }) => question));
const isWanted = (question: string) => !only.length || only.some((text) => question.includes(text));

for (const item of QUESTIONS.filter(({ question }) => isWanted(question) && !done.has(question))) {
  const { question } = item;
  const { chunks, seconds } = await askModel(chosen, question);
  const reply = await toMessage(chunks);
  const problems = problemsIn(item, reply);
  const ranAt = new Date().toISOString();
  saved.push({ question, model: chosen.name, ranAt, seconds, problems, answer: textOf(reply), parts: reply.parts });
  await writeFile(file, `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`${problems.length ? 'FAIL' : 'pass'}  ${question}  ${problems.join('; ')}`);
  await wait(PAUSE);
}

const passed = saved.filter(({ problems }) => !problems.length).length;
console.log(`${passed} of ${saved.length} passed`);
