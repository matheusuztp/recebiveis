import { type DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../config/env.js';
import { entities, migrations } from './schema.js';

type DatabaseOptions = {
  // Só a API roda as migrations, para dois processos não migrarem o banco ao mesmo tempo.
  runMigrations: boolean;
};

@Module({})
export class DatabaseModule {
  static forRoot({ runMigrations }: DatabaseOptions): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService<Env, true>) => ({
            type: 'postgres',
            url: config.get('DATABASE_URL', { infer: true }),
            entities,
            migrations,
            migrationsRun: runMigrations,
            synchronize: false,
          }),
        }),
      ],
    };
  }
}
