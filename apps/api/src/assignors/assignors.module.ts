import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Assignor } from './assignor.entity.js';
import { AssignorsController } from './assignors.controller.js';
import { AssignorsService } from './assignors.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Assignor])],
  controllers: [AssignorsController],
  providers: [AssignorsService],
  exports: [AssignorsService],
})
export class AssignorsModule {}
