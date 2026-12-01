import { daysBetween, parseDueDate, todayInSaoPaulo } from './dates.js';

describe('todayInSaoPaulo', () => {
  it('uses the Brasília date, not the UTC date', () => {
    expect(todayInSaoPaulo(new Date('2027-01-01T01:30:00Z'))).toBe('2026-12-31');
    expect(todayInSaoPaulo(new Date('2027-01-01T03:30:00Z'))).toBe('2027-01-01');
  });
});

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
