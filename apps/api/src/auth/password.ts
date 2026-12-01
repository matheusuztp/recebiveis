import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

// Formato salvo: "<salt hex>:<hash hex>".
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(password, salt);
  return `${salt}:${hash.toString('hex')}`;
};

export const verifyPassword = async (password: string, stored: string): Promise<boolean> => {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;

  const expected = Buffer.from(hashHex, 'hex');
  const actual = await deriveKey(password, salt);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const deriveKey = async (password: string, salt: string): Promise<Buffer> => {
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  if (!Buffer.isBuffer(key)) throw new Error('scrypt did not return a Buffer');
  return key;
};
