import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { Assignor } from './assignor.entity.js';
import type { CreateAssignor } from './assignors.schemas.js';

@Injectable()
export class AssignorsService {
  constructor(@InjectRepository(Assignor) private readonly assignors: Repository<Assignor>) {}

  async create(ownerId: string, data: CreateAssignor): Promise<Assignor> {
    const exists = await this.assignors.existsBy({ ownerId, cnpj: data.cnpj });
    if (exists) throw new ConflictException('Cedente já cadastrado');

    return this.assignors.save(this.assignors.create({ ...data, ownerId }));
  }

  list(ownerId: string): Promise<Assignor[]> {
    return this.assignors.find({ where: { ownerId }, order: { name: 'ASC' } });
  }

  // Responde 404 também quando o cedente é de outro usuário, para não revelar que ele existe.
  async findOwned(ownerId: string, id: string): Promise<Assignor> {
    const assignor = await this.assignors.findOneBy({ id, ownerId });
    if (!assignor) throw new NotFoundException('Cedente não encontrado');
    return assignor;
  }
}
