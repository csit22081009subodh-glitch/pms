import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { SubtasksModule } from './subtasks/subtasks.module';
import { WorklogsModule } from './worklogs/worklogs.module';
import { AuthModule } from './auth/auth.module';
import { JwtModule } from '@nestjs/jwt';

// Your config files are default exports (from the Joi file you showed)

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // <== makes ConfigService available everywhere
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        host: cfg.get<string>('DATABASE_HOST'),
        port: cfg.get<number>('DATABASE_PORT', 5432),
        database: cfg.get<string>('DATABASE_NAME'),
        username: cfg.get<string>('DATABASE_USER'),
        password: cfg.get<string>('DATABASE_PASSWORD'),
        autoLoadEntities: true,
        synchronize: false, // dev only; use migrations in prod
      }),
    }),
    UserModule,
    ProjectsModule,
    TasksModule,
    SubtasksModule,
    WorklogsModule,
    JwtModule,
    AuthModule,
  ],
})
export class AppModule {}
