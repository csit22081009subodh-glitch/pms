import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PerformanceResponseDto } from './dto/performance-metrics.dto';
import { StatusStatsDto } from './dto/status-stats.dto';
import { PerformanceService } from './performance.service';

@ApiTags('performance')
@Controller('performance')
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get()
  async getCompanyPerformance(): Promise<PerformanceResponseDto> {
    return this.performanceService.getPerformance();
  }

  @Get('projects-stats')
  async getProjectStats(): Promise<StatusStatsDto[]> {
    return this.performanceService.getProjectStatusStats();
  }

  @Get('task-stats')
  async getTaskStats(): Promise<StatusStatsDto[]> {
    return this.performanceService.getTaskStatusStats();
  }
}
