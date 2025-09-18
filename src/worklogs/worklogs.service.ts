import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';

import { calculateWorkingDays } from './utils/date.utils';
import { Project } from 'src/projects/entities/project.entity';
import { ProjectTarget } from 'src/projects/entities/project-target.entity';
import { ProjectStatus } from 'src/common/enums/project.status.enum';

@Injectable()
export class WorkLogService {
  constructor(
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(ProjectTarget)
    private readonly targetRepo: Repository<ProjectTarget>,
  ) {}

  async getProjectWorkingDays(projectId: string) {
    const project = await this.projectRepository.findOne({
      where: { project_id: projectId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const today = new Date();
    const workingDays = calculateWorkingDays(project.created_at, today);

    return {
      projectId: project.project_id,
      projectName: project.title,
      createdAt: project.created_at,
      workingDays,
    };
  }
  async getAllProjectsWorkingDays() {
    const projects = await this.projectRepository.find();
    const today = new Date();
    return projects.map((project) => ({
      projectId: project.project_id,
      projectName: project.title,
      createdAt: project.created_at,
      workingDays: calculateWorkingDays(project.created_at, today),
    }));
  }
  async getPerformance(startDate: string, endDate: string) {
    // 1. Fetch achieved projects grouped by month
    const achieved = await this.projectRepository
      .createQueryBuilder('project')
      .select("DATE_TRUNC('month', project.end_date)", 'month')
      .addSelect('COUNT(*)', 'count')
      .where('project.project_status = :status', {
        status: ProjectStatus.COMPLETED,
      })
      .andWhere('project.end_date BETWEEN :start AND :end', {
        start: startDate,
        end: endDate,
      })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    // 2. Fetch targets
    const targets = await this.targetRepo.find({
      where: { month: Between(new Date(startDate), new Date(endDate)) },
      order: { month: 'ASC' },
    });

    // 3. Merge into a single dataset
    return targets.map((t) => ({
      month: t.month.toISOString().substring(0, 7), // e.g. "2022-01"
      target: t.target_count,
      achieved:
        achieved.find(
          (a) =>
            a.month.substring(0, 7) === t.month.toISOString().substring(0, 7),
        )?.count || 0,
    }));
  }
}
