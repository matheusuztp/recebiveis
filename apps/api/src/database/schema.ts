import { User } from '../auth/user.entity.js';
import { CreateUsers1764590400000 } from './migrations/1764590400000-create-users.js';

// Listas explícitas (sem glob) para funcionar igual em dev, build e testes com ESM.
export const entities = [User];

export const migrations = [CreateUsers1764590400000];
