import { SAMPLE_CHAR_ALEX } from '../data/sample-characters';
import { computeXpMultiplier } from './progression.service';

describe('progression service', () => {
  it('increases multiplier with education', () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    c.education = [
      {
        id: 'e1',
        institution: 'U',
        courseName: 'CS Bootcamp',
        startDate: '2020-01-01',
        endDate: '2020-06-01',
        hours: 300,
        skillsGained: [{ key: 'programming', xp: 100 }],
      },
    ];
    const mult = computeXpMultiplier(c, 'programming');
    expect(mult).toBeGreaterThan(1);
  });

  it('applies soft cap when xp high', () => {
    const c = JSON.parse(JSON.stringify(SAMPLE_CHAR_ALEX));
    c.skills.programming.xp = 2000;
    c.skills.programming.level = 21;
    const mult = computeXpMultiplier(c, 'programming');
    expect(mult).toBeLessThan(1.3);
  });
});
