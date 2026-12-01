import { Assignor } from '../assignors/assignor.entity.js';
import { User } from '../auth/user.entity.js';
import { BatchError } from '../batches/batch-error.entity.js';
import { Batch } from '../batches/batch.entity.js';
import { Receivable } from '../receivables/receivable.entity.js';
import { CreateUsers1764590400000 } from './migrations/1764590400000-create-users.js';
import { CreateAssignors1764590500000 } from './migrations/1764590500000-create-assignors.js';
import { CreateBatches1764590600000 } from './migrations/1764590600000-create-batches.js';

// Listas explícitas (sem glob) para funcionar igual em dev, build e testes com ESM.
export const entities = [User, Assignor, Batch, BatchError, Receivable];

export const migrations = [
  CreateUsers1764590400000,
  CreateAssignors1764590500000,
  CreateBatches1764590600000,
];
