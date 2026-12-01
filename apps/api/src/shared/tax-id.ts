// Validação de CPF/CNPJ pelos dígitos verificadores. Recebe só dígitos.

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

export const isValidCpf = (cpf: string): boolean =>
  isValidTaxId(cpf, 11, [10, 9, 8, 7, 6, 5, 4, 3, 2], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);

export const isValidCnpj = (cnpj: string): boolean =>
  isValidTaxId(
    cnpj,
    14,
    [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
  );

export const isValidCpfOrCnpj = (value: string): boolean => isValidCpf(value) || isValidCnpj(value);

const isValidTaxId = (
  value: string,
  length: number,
  firstWeights: number[],
  secondWeights: number[],
): boolean => {
  if (!new RegExp(`^\\d{${length}}$`).test(value)) return false;
  if (/^(\d)\1+$/.test(value)) return false;

  const digits = Array.from(value, Number);
  const first = checkDigit(digits, firstWeights);
  const second = checkDigit(digits, secondWeights);
  return digits[length - 2] === first && digits[length - 1] === second;
};

const checkDigit = (digits: number[], weights: number[]): number => {
  const sum = weights.reduce((total, weight, index) => total + weight * (digits[index] ?? 0), 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
};
