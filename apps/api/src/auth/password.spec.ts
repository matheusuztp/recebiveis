import { hashPassword, verifyPassword } from './password.js';

describe('password', () => {
  it('accepts the original password', async () => {
    const stored = await hashPassword('senha-segura');

    await expect(verifyPassword('senha-segura', stored)).resolves.toBe(true);
  });

  it('rejects a different password', async () => {
    const stored = await hashPassword('senha-segura');

    await expect(verifyPassword('outra-senha', stored)).resolves.toBe(false);
  });

  it('uses a different salt on every hash', async () => {
    const [first, second] = await Promise.all([hashPassword('igual'), hashPassword('igual')]);

    expect(first).not.toBe(second);
  });

  it('rejects a malformed stored value', async () => {
    await expect(verifyPassword('qualquer', 'sem-separador')).resolves.toBe(false);
  });
});
