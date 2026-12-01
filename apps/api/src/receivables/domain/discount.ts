import { daysBetween } from './dates.js';

export type DiscountInput = {
  faceValueCents: number;
  dueDate: string;
  referenceDate: string;
  monthlyRate: number;
};

export type Discount = {
  days: number;
  presentValueCents: number;
  discountCents: number;
};

/**
 * Deságio por juros compostos: valor presente = valor de face / (1 + taxa mensal)^(dias / 30).
 * O arredondamento acontece uma vez só, no valor presente; o deságio é a diferença exata.
 */
export const calculateDiscount = ({
  faceValueCents,
  dueDate,
  referenceDate,
  monthlyRate,
}: DiscountInput): Discount => {
  const days = daysBetween(referenceDate, dueDate);
  if (days <= 0) throw new RangeError('Due date must be after the reference date');

  const presentValueCents = Math.round(faceValueCents / (1 + monthlyRate) ** (days / 30));
  return { days, presentValueCents, discountCents: faceValueCents - presentValueCents };
};
