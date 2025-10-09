import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectStatus } from 'src/common/enums/project.status.enum';
import { TaskStatus } from 'src/common/enums/task.status.enum';
import { Project } from 'src/projects/entities/project.entity';
import { Subtask } from 'src/subtasks/entities/subtask.entity';
import { Task } from 'src/tasks/entities/task.entity';
import { Repository } from 'typeorm';
import { PerformanceResponseDto } from './dto/performance-metrics.dto';
import { StatusStatsDto } from './dto/status-stats.dto';

@Injectable()
export class PerformanceService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
    @InjectRepository(Subtask)
    private readonly subtaskRepo: Repository<Subtask>,
  ) {}

  async getPerformance(): Promise<PerformanceResponseDto> {
    const [projectsTotal, projectsCompleted] = await Promise.all([
      this.projectRepo.count(),
      this.projectRepo.count({
        where: { project_status: ProjectStatus.COMPLETED },
      }),
    ]);

    const [tasksTotal, tasksCompleted] = await Promise.all([
      this.taskRepo.count(),
      this.taskRepo.count({ where: { status: TaskStatus.COMPLETED } }),
    ]);

    const [subtasksTotal, subtasksCompleted] = await Promise.all([
      this.subtaskRepo.count(),
      this.subtaskRepo.count({ where: { status: TaskStatus.COMPLETED } }),
    ]);

    const calc = (target: number, achieved: number) => ({
      target,
      achieved,
      percentage: target === 0 ? 0 : Math.round((achieved / target) * 100),
    });

    return {
      projects: calc(projectsTotal, projectsCompleted),
      tasks: calc(tasksTotal, tasksCompleted),
      subtasks: calc(subtasksTotal, subtasksCompleted),
    };
  }

  async getProjectStatusStats(): Promise<StatusStatsDto[]> {
    const total = await this.projectRepo.count();
    if (total === 0) return [];

    const statuses = [
      ProjectStatus.COMPLETED,
      ProjectStatus.ON_HOLD,
      ProjectStatus.ON_PROGRESS,
      ProjectStatus.PENDING,
      ProjectStatus.OFF_TRACK,
    ];

    const stats: StatusStatsDto[] = [];

    for (const s of statuses) {
      const count = await this.projectRepo.count({
        where: { project_status: s },
      });
      stats.push({
        status: s,
        count,
        percentage: Math.round((count / total) * 100),
      });
    }

    return stats;
  }

  async getTaskStatusStats(): Promise<StatusStatsDto[]> {
    const total = await this.taskRepo.count();
    if (total === 0) return [];

    const statuses = [
      TaskStatus.COMPLETED,
      TaskStatus.ON_HOLD,
      TaskStatus.ON_PROGRESS,
      TaskStatus.PENDING,
    ];

    const stats: StatusStatsDto[] = [];

    for (const s of statuses) {
      const count = await this.taskRepo.count({
        where: { status: s },
      });
      stats.push({
        status: s,
        count,
        percentage: Math.round((count / total) * 100),
      });
    }

    return stats;
  }
}
