import { daysBetween, parseDueDate } from './dates.js';

describe('parseDueDate', () => {
  it.each([
    ['31/12/2026', '2026-12-31'],
    ['2026-12-31', '2026-12-31'],
    ['29/02/2028', '2028-02-29'],
  ])('parses %s', (raw, iso) => {
    expect(parseDueDate(raw)).toBe(iso);
  });

  it.each(['31/02/2026', '29/02/2027', '2026-13-01', '1/1/2026', 'amanhã'])('rejects %s', (raw) => {
    expect(parseDueDate(raw)).toBeUndefined();
  });
});

describe('daysBetween', () => {
  it('counts calendar days', () => {
    expect(daysBetween('2026-12-01', '2026-12-31')).toBe(30);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2026-12-01', '2026-12-01')).toBe(0);
  });
});
