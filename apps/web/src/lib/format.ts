const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export const formatCents = (cents: number): string => brl.format(cents / 100);

export const formatDateTime = (iso: string): string => dateTime.format(new Date(iso));

/** "2026-12-31" → "31/12/2026", sem passar por Date (evita deslocamento de fuso). */
export const formatIsoDate = (iso: string): string => iso.split('-').reverse().join('/');

export const formatTaxId = (digits: string): string =>
  digits.length === 14
    ? digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
    : digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
