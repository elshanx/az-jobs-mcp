import { deepStrictEqual } from 'node:assert';
import { describe, test } from 'node:test';
import { companyProfile } from './catalog.ts';

const company = {
  id: 2,
  title: 'IRES',
  vacancy_count: 52,
  industry: [{ id: 53, title: 'Administrative & Support Services' }],
  description: '<p>Recruitment agency</p>',
  address: 'Bakı, AZ 1025',
  web: [{ url: 'https://ires.az/', title: 'ires.az/' }],
  phone: ['+994502056620'],
  email: 'recruitment@example.com',
};

describe('companyProfile', () => {
  test('maps a company to the tool output', () => {
    deepStrictEqual(companyProfile(company, 'ires-2'), {
      id: 2,
      name: 'IRES',
      open_jobs: 52,
      industries: ['Administrative & Support Services'],
      about: 'Recruitment agency',
      address: 'Bakı, AZ 1025',
      phones: ['+994502056620'],
      emails: ['recruitment@example.com'],
      websites: ['https://ires.az/'],
      url: 'https://jobsearch.az/companies/ires-2',
    });
  });

  test('gives empty lists when contacts are missing', () => {
    const profile = companyProfile({ ...company, web: null, phone: null, email: null, description: null }, 'ires-2');

    deepStrictEqual([profile.websites, profile.phones, profile.emails, profile.about], [[], [], [], '']);
  });
});
