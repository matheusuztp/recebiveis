// Valores monetários trafegam sempre em centavos inteiros para não acumular erro de ponto flutuante.

const BRL_PATTERN = /^\d+(\.\d{1,2})?$/;

/** Aceita "1.234,56", "1234,56" e "1234.56". Retorna undefined se não for um valor válido. */
export const parseBrlToCents = (raw: string): number | undefined => {
  const value = raw.trim().replace(/^R\$\s*/, '');
  const normalized = value.includes(',') ? value.replaceAll('.', '').replace(',', '.') : value;
  if (!BRL_PATTERN.test(normalized)) return undefined;

  const [reais = '0', centavos = ''] = normalized.split('.');
  return Number(reais) * 100 + Number(centavos.padEnd(2, '0'));
};
