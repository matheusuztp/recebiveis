import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/decorators.js';
import { createAssignorSchema, uuidSchema, type CreateAssignor } from './assignors.schemas.js';
import { AssignorsService } from './assignors.service.js';

@Controller('assignors')
export class AssignorsController {
  constructor(private readonly assignorsService: AssignorsService) {}

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createAssignorSchema }) data: CreateAssignor,
  ) {
    return this.assignorsService.create(user.id, data);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.assignorsService.list(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', { schema: uuidSchema }) id: string) {
    return this.assignorsService.findOwned(user.id, id);
  }
}
