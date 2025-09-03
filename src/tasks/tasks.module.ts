import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { User } from 'src/user/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Worklog } from 'src/worklogs/entities/worklog.entity';
import { Task } from './entities/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Worklog, Task])],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
