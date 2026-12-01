// Datas de vencimento são só "dia" (sem hora), guardadas como "YYYY-MM-DD" e comparadas em UTC.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Aceita "dd/mm/aaaa" e "aaaa-mm-dd". Retorna "YYYY-MM-DD" ou undefined se a data não existir. */
export const parseDueDate = (raw: string): string | undefined => {
  const value = raw.trim();
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const [year, month, day] = br ? [br[3], br[2], br[1]] : iso ? [iso[1], iso[2], iso[3]] : [];
  if (!year || !month || !day) return undefined;

  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const isRealDate =
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day);
  return isRealDate ? `${year}-${month}-${day}` : undefined;
};

// "Hoje" no fuso de Brasília: às 22h de 31/12 ainda é dia 31, mesmo que em UTC já seja 01/01.
export const todayInSaoPaulo = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);

export const daysBetween = (fromIsoDate: string, toIsoDateValue: string): number =>
  Math.round((Date.parse(toIsoDateValue) - Date.parse(fromIsoDate)) / MS_PER_DAY);
