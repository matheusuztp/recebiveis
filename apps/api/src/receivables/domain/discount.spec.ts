import { calculateDiscount } from './discount.js';

describe('calculateDiscount', () => {
  it('discounts one month at the monthly rate', () => {
    const result = calculateDiscount({
      faceValueCents: 102_000,
      dueDate: '2026-12-31',
      referenceDate: '2026-12-01',
      monthlyRate: 0.02,
    });

    expect(result).toEqual({ days: 30, presentValueCents: 100_000, discountCents: 2_000 });
  });

  it('compounds over two months', () => {
    const result = calculateDiscount({
      faceValueCents: 100_000,
      dueDate: '2027-01-30',
      referenceDate: '2026-12-01',
      monthlyRate: 0.02,
    });

    // 1000 / 1.02^2 = 961.1688...
    expect(result.presentValueCents).toBe(96_117);
    expect(result.discountCents).toBe(3_883);
  });

  it('keeps present value + discount equal to face value', () => {
    const result = calculateDiscount({
      faceValueCents: 123_457,
      dueDate: '2027-03-17',
      referenceDate: '2026-12-01',
      monthlyRate: 0.0175,
    });

    expect(result.presentValueCents + result.discountCents).toBe(123_457);
  });

  it('rejects a due date that is not in the future', () => {
    expect(() =>
      calculateDiscount({
        faceValueCents: 1_000,
        dueDate: '2026-12-01',
        referenceDate: '2026-12-01',
        monthlyRate: 0.02,
      }),
    ).toThrow(RangeError);
  });
});
