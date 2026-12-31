import { writeFile } from 'node:fs/promises';
import type { Recording } from '@/common/chat/recordings';
import { askModel, PAUSE, requireModel, wait } from './askModel';

const QUESTIONS = [
  { id: '1-accountant-baku', question: 'Find accountant jobs in Baku' },
  { id: '2-react-salary', question: 'React vakansiyaları tap, maaşı da göstər' },
  { id: '3-pasha-bank', question: 'What does PASHA Bank have open for analysts?' },
  { id: '4-internships', question: 'Which internships are open now?' },
  { id: '5-requirements', question: 'Find a driver job in Baku and tell me what it requires' },
];

const chosen = requireModel();
const wanted = process.argv.slice(2);
const questions = QUESTIONS.filter(({ id }) => !wanted.length || wanted.includes(id));

for (const { id, question } of questions) {
  const { chunks } = await askModel(chosen, question);
  const recording: Recording = { id, question, model: chosen.name, recordedAt: new Date().toISOString(), chunks };
  await writeFile(`recordings/${id}.json`, `${JSON.stringify(recording, null, 1)}\n`);
  console.log(`Recorded ${id}`);
  await wait(PAUSE);
}
