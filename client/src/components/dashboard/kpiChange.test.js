import { describe, expect, it } from 'vitest';
import kpiChange, { PARTIAL_MONTH_PERIOD } from './kpiChange';

const points = (value) => `${value} pts`;

describe('kpiChange absolute', () => {
  it('prints a rate drop as a signed difference through the formatter, not a percent of a percent', () => {
    expect(kpiChange(60, 80, { absolute: true, format: points })).toMatchObject({ delta: '-20 pts', deltaDirection: 'down' });
    expect(kpiChange(80, 60, { absolute: true, format: points })).toMatchObject({ delta: '+20 pts', deltaDirection: 'up', deltaTone: 'positive' });
  });

  it('keeps the default percent behaviour when absolute is not set', () => {
    expect(kpiChange(60, 80, { format: points })).toMatchObject({ delta: '-25%' });
    expect(kpiChange(150, 100)).toEqual({ delta: '+50%', deltaDirection: 'up', deltaTone: 'positive', period: 'vs last month' });
  });

  it('still says no change when the rate did not move', () => {
    expect(kpiChange(80, 80, { absolute: true, format: points })).toEqual({ context: 'No change vs last month' });
  });
});

describe('PARTIAL_MONTH_PERIOD', () => {
  it('is the wording for a month so far set against a whole last month', () => {
    expect(PARTIAL_MONTH_PERIOD).toBe('so far, vs all of last month');
    expect(kpiChange(10, 100, { period: PARTIAL_MONTH_PERIOD })).toMatchObject({ delta: '-90%', period: 'so far, vs all of last month' });
  });
});
