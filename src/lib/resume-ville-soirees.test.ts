//ms comment : Unit tests for the one-sentence city calendar summary helpers
import { describe, expect, it } from 'vitest';
import { derniereDateSoirees, formaterDateCourte } from './resume-ville-soirees.ts';

describe('derniereDateSoirees', () => {
  it('returns null on an empty or invalid list', () => {
    expect(derniereDateSoirees([])).toBeNull();
    expect(derniereDateSoirees(['', 'not-a-date'])).toBeNull();
  });

  it('returns the single valid date', () => {
    expect(derniereDateSoirees(['2027-02-14'])).toBe('2027-02-14');
  });

  it('picks the furthest timestamp even when unsorted', () => {
    expect(
      derniereDateSoirees([
        '2027-01-10T22:00:00Z',
        '2027-03-02T01:00:00Z',
        '2027-02-15T20:00:00+01:00',
        '2027-03-01T23:30:00-05:00',
      ])
    ).toBe('2027-03-01T23:30:00-05:00');
  });
});

describe('formaterDateCourte', () => {
  it('formats bare YYYY-MM-DD dates without shifting back a day', () => {
    expect(formaterDateCourte('2027-01-02', 'America/Toronto', 'fr-CA')).toBe('2 janvier 2027');
    expect(formaterDateCourte('2027-01-02', 'America/Toronto', 'en-CA')).toBe('January 2, 2027');
  });

  it('formats UTC timestamps in the requested city time zone', () => {
    expect(formaterDateCourte('2027-02-01T02:00:00Z', 'America/Toronto', 'fr-CA')).toBe('31 janvier 2027');
    expect(formaterDateCourte('2027-02-01T02:00:00Z', 'Europe/Berlin', 'en-CA')).toBe('February 1, 2027');
  });
});
