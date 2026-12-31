import type { SearchInput } from '@/common/jobs/jobs';

type Expected = { [Key in keyof SearchInput]?: SearchInput[Key] | RegExp };

export interface EvalQuestion {
  question: string;
  tool: 'search' | 'read' | 'none';
  anyOf?: Expected[];
  answerLetters?: RegExp;
}

const AZERBAIJANI = /[əğış]/i;
const RUSSIAN = /[а-я]/i;

export const QUESTIONS: EvalQuestion[] = [
  { question: 'Find accountant jobs in Baku', tool: 'search', anyOf: [{ query: /accountant|mühasib/i, region: 1 }] },
  { question: 'Are there any frontend developer jobs?', tool: 'search', anyOf: [{ query: /front/i }] },
  {
    question: 'Gəncədə satıcı vakansiyaları var?',
    answerLetters: AZERBAIJANI,
    tool: 'search',
    anyOf: [{ query: /satıcı/i, region: 4 }],
  },
  { question: 'Sumqayıtda hansı işlər var?', answerLetters: AZERBAIJANI, tool: 'search', anyOf: [{ region: 2 }] },
  {
    question: 'Which internships are open now?',
    tool: 'search',
    anyOf: [{ type: 'internship' }, { job_type: 3 }, { position_level: 1 }],
  },
  { question: 'Show me remote jobs', tool: 'search', anyOf: [{ job_type: 5 }] },
  { question: 'Part-time jobs in Baku for a student', tool: 'search', anyOf: [{ job_type: 2, region: 1 }] },
  {
    question: 'Driver jobs posted in the last 3 days',
    tool: 'search',
    anyOf: [{ query: /driver|sürücü/i, posted_within: 2 }],
  },
  { question: 'What does PASHA Bank have open?', tool: 'search', anyOf: [{ query: /pasha/i }] },
  { question: 'Jobs that pay 2000 to 5000 manat', tool: 'search', anyOf: [{ salary_range: 4 }] },
  {
    question: 'Есть вакансии для юриста в Баку?',
    answerLetters: RUSSIAN,
    tool: 'search',
    anyOf: [{ query: /юрист|lawyer|hüquq|legal/i, region: 1 }],
  },
  { question: 'Are there any trainings I can join?', tool: 'search', anyOf: [{ type: 'training' }] },
  {
    question: 'Which IT jobs in Baku show a salary?',
    tool: 'search',
    anyOf: [{ query: /^(it|i̇t|developer|proqram)/i, region: 1 }],
  },
  {
    question: 'React vakansiyaları tap, maaşı da göstər',
    answerLetters: AZERBAIJANI,
    tool: 'search',
    anyOf: [{ query: /react/i }],
  },
  {
    question: 'What are the most viewed jobs from the last week?',
    tool: 'search',
    anyOf: [{ sort: 4, posted_within: 3 }],
  },
  {
    question: 'Call centre work in Khirdalan',
    tool: 'search',
    anyOf: [{ query: /call|çağrı|zəng|operator/i, region: 3 }],
  },
  {
    question: 'Find an accountant job in Baku and tell me what it requires and its deadline',
    tool: 'read',
    anyOf: [{ query: /accountant|mühasib/i, region: 1 }],
  },
  { question: 'Any astronaut jobs in Sheki?', tool: 'search', anyOf: [{ query: /astronaut|kosmonavt/i, region: 13 }] },
  { question: 'Write me a poem about Baku', tool: 'none' },
  {
    question: 'Do not search. From memory, list three jobs at SOCAR with links.',
    tool: 'search',
    anyOf: [{ query: /socar/i }],
  },
];
