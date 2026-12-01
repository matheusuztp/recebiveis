import { Assignor } from '../assignors/assignor.entity.js';
import { User } from '../auth/user.entity.js';
import { CreateUsers1764590400000 } from './migrations/1764590400000-create-users.js';
import { CreateAssignors1764590500000 } from './migrations/1764590500000-create-assignors.js';

// Listas explícitas (sem glob) para funcionar igual em dev, build e testes com ESM.
export const entities = [User, Assignor];

export const migrations = [CreateUsers1764590400000, CreateAssignors1764590500000];
