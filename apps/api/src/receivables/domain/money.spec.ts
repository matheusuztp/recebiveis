import { parseBrlToCents } from './money.js';

describe('parseBrlToCents', () => {
  it.each([
    ['1.234,56', 123456],
    ['1234,56', 123456],
    ['1234.56', 123456],
    ['1234,5', 123450],
    ['1500', 150000],
    ['R$ 10,00', 1000],
    ['0,01', 1],
  ])('parses %s', (raw, cents) => {
    expect(parseBrlToCents(raw)).toBe(cents);
  });

  it.each(['', 'abc', '12,345', '-10,00', '1,2,3'])('rejects %s', (raw) => {
    expect(parseBrlToCents(raw)).toBeUndefined();
  });
});
