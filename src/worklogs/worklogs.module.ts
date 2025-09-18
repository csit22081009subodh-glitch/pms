import { Module } from '@nestjs/common';
import { WorkLogController } from './worklogs.controller';
import { WorkLogService } from './worklogs.service';
import { Project } from 'src/projects/entities/project.entity';
import { ProjectsModule } from 'src/projects/projects.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Worklog } from './entities/worklog.entity';
import { ProjectTarget } from 'src/projects/entities/project-target.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Worklog, Project, ProjectTarget])],
  controllers: [WorkLogController],
  providers: [WorkLogService],
})
export class WorklogsModule {}
