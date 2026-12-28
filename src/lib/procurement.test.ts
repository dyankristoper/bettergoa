import { describe, expect, it } from 'vitest';

import { formatAwardDateRange } from './procurement';

describe('formatAwardDateRange', () => {
  it('names the months of the oldest and newest award', () => {
    expect(
      formatAwardDateRange('2011-10-03 00:00:00', '2022-03-23 00:00:00')
    ).toBe('October 2011 to March 2022');
  });

  it('names a single month once', () => {
    expect(formatAwardDateRange('2022-03-01', '2022-03-23')).toBe('March 2022');
  });

  it('is null when a date is missing or unreadable', () => {
    expect(formatAwardDateRange(undefined, '2022-03-23')).toBeNull();
    expect(formatAwardDateRange('2022-03-23', '')).toBeNull();
    expect(formatAwardDateRange('soon', '2022-03-23')).toBeNull();
  });
});
