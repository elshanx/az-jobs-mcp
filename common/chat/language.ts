interface AnswerLanguage {
  name: string;
  noSalary: string;
  noCity: string;
}

const AZERBAIJANI = { name: 'Azerbaijani', noSalary: 'maaş göstərilməyib', noCity: 'şəhər təsdiqlənməyib' };
const RUSSIAN = { name: 'Russian', noSalary: 'зарплата не указана', noCity: 'город не подтверждён' };
const OTHER = { name: 'the language of the question', noSalary: 'salary not shown', noCity: 'city not confirmed' };

export function answerLanguage(question: string): AnswerLanguage {
  if (/[əğışçöü]/i.test(question)) return AZERBAIJANI;
  if (/[а-яё]/i.test(question)) return RUSSIAN;
  return OTHER;
}
