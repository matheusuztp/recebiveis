import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { uuidSchema } from '../assignors/assignors.schemas.js';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/decorators.js';
import { BatchesService } from './batches.service.js';

const MAX_FILE_SIZE = 1024 * 1024;

@Controller()
export class BatchesController {
  constructor(private readonly batchesService: BatchesService) {}

  @Post('assignors/:assignorId/batches')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE } }))
  upload(
    @CurrentUser() user: AuthUser,
    @Param('assignorId', { schema: uuidSchema }) assignorId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) throw new BadRequestException('Envie o arquivo no campo "file"');
    if (!file.originalname.toLowerCase().endsWith('.csv')) {
      throw new BadRequestException('O arquivo precisa ser .csv');
    }

    return this.batchesService.upload(user.id, assignorId, {
      fileName: file.originalname,
      content: file.buffer.toString('utf8'),
    });
  }

  @Get('assignors/:assignorId/batches')
  list(
    @CurrentUser() user: AuthUser,
    @Param('assignorId', { schema: uuidSchema }) assignorId: string,
  ) {
    return this.batchesService.listByAssignor(user.id, assignorId);
  }

  @Get('batches/:id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', { schema: uuidSchema }) id: string) {
    return this.batchesService.findOwned(user.id, id);
  }
}
