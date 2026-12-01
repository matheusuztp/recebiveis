import { isValidCnpj, isValidCpf, isValidCpfOrCnpj, onlyDigits } from './tax-id.js';

describe('tax-id', () => {
  it.each(['11222333000181', '45723174000110'])('accepts valid CNPJ %s', (cnpj) => {
    expect(isValidCnpj(cnpj)).toBe(true);
  });

  it.each(['11222333000182', '11111111111111', '1122233300018', 'abcdefghijklmn'])(
    'rejects invalid CNPJ %s',
    (cnpj) => {
      expect(isValidCnpj(cnpj)).toBe(false);
    },
  );

  it.each(['52998224725', '11144477735'])('accepts valid CPF %s', (cpf) => {
    expect(isValidCpf(cpf)).toBe(true);
  });

  it.each(['52998224724', '00000000000', '5299822472'])('rejects invalid CPF %s', (cpf) => {
    expect(isValidCpf(cpf)).toBe(false);
  });

  it('accepts either CPF or CNPJ', () => {
    expect(isValidCpfOrCnpj('52998224725')).toBe(true);
    expect(isValidCpfOrCnpj('11222333000181')).toBe(true);
    expect(isValidCpfOrCnpj('123')).toBe(false);
  });

  it('strips formatting', () => {
    expect(onlyDigits('11.222.333/0001-81')).toBe('11222333000181');
  });
});
