import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { User } from 'src/user/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project-member.entity';
import { Task } from 'src/tasks/entities/task.entity';
import { Subtask } from 'src/subtasks/entities/subtask.entity';
import { Worklog } from 'src/worklogs/entities/worklog.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Project, ProjectMember, Task, Subtask]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}
