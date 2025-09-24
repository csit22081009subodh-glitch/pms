import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/auth/decorators/getuser.decorator';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Role } from 'src/common/enums/user.role.enum';
import { PaginationQueryDto } from 'src/common/pagination/dto/pagination-query.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';

type JwtUser = {
  user_id: string;
  role: Role;
};

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('all-tasks')
  async findAllTasks(): Promise<Task[]> {
    return this.tasksService.findAllTasks();
  }
  // Create task (ADMIN only)
  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() dto: CreateTaskDto, @GetUser() user: JwtUser) {
    return this.tasksService.create(dto, user.user_id);
  }

  // List tasks by project
  @Get('project/:projectId')
  findByProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Query() dto: PaginationQueryDto,
  ) {
    return this.tasksService.findAllByProject(projectId, dto);
  }

  // Project board stats
  @Get('project/:projectId/stats')
  projectStats(@Param('projectId', new ParseUUIDPipe()) projectId: string) {
    return this.tasksService.getProjectBoardStats(projectId);
  }

  // Deleted tasks for a project (ADMIN)
  @Roles(Role.ADMIN)
  @Get('project/:projectId/trash')
  findDeletedByProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ) {
    return this.tasksService.findDeletedByProject(projectId);
  }

  // Tasks assigned to current user
  @Get('my')
  findMyTasks(@GetUser() user: JwtUser, @Query() dto: PaginationQueryDto) {
    return this.tasksService.findAllByUser(user.user_id, dto);
  }

  // Task time spent
  @Get(':taskId/time-spent')
  timeSpent(@Param('taskId', new ParseUUIDPipe()) taskId: string) {
    return this.tasksService.getTimeSpentForTask(taskId);
  }

  // Get single task
  // @Get(':taskId')
  // findOne(@Param('taskId', new ParseUUIDPipe()) taskId: string) {
  //   return this.tasksService.findOne(taskId);
  // }

  @Get(':taskId')
  @ApiOkResponse({
    type: TaskResponseDto,
    description: 'Task with project, assignee (with role), subtasks',
  })
  async findOne(
    @Param('taskId', new ParseUUIDPipe()) taskId: string,
  ): Promise<TaskResponseDto> {
    return this.tasksService.findOne(taskId);
  }

  // Update task (ADMIN)
  @Roles(Role.ADMIN)
  @Patch(':taskId')
  update(
    @Param('taskId', new ParseUUIDPipe()) taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(taskId, dto);
  }

  // Assign task (ADMIN)
  @Roles(Role.ADMIN)
  @Patch(':taskId/assign')
  assign(
    @Param('taskId', new ParseUUIDPipe()) taskId: string,
    @Body() dto: AssignTaskDto,
  ) {
    return this.tasksService.assign(taskId, dto);
  }

  // Change status (allowed for assigned user or admin)
  @Patch(':taskId/status')
  changeStatus(
    @Param('taskId', new ParseUUIDPipe()) taskId: string,
    @Body() dto: ChangeStatusDto,
    @GetUser() user: JwtUser,
  ) {
    // wrap single role in array for service
    return this.tasksService.changeStatus(taskId, dto, user.user_id, [
      user.role,
    ]);
  }

  // Soft delete (ADMIN)
  @Roles(Role.ADMIN)
  @Delete(':taskId')
  softDelete(@Param('taskId', new ParseUUIDPipe()) taskId: string) {
    return this.tasksService.remove(taskId);
  }

  // Restore (ADMIN)
  @Roles(Role.ADMIN)
  @Patch(':taskId/restore')
  restore(@Param('taskId', new ParseUUIDPipe()) taskId: string) {
    return this.tasksService.restore(taskId);
  }

  // Hard delete (ADMIN)
  @Roles(Role.ADMIN)
  @Delete(':taskId/hard')
  hardDelete(@Param('taskId', new ParseUUIDPipe()) taskId: string) {
    return this.tasksService.hardRemove(taskId);
  }
}
