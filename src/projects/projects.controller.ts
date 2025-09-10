import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { GetUser } from 'src/auth/decorators/getuser.decorator';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Role } from 'src/common/enums/user.role.enum';

import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';

type JwtUser = { user_id: string; role: Role };

/**
 * ProjectsController
 * -------------------
 * Read = any authenticated user.
 * Mutations = ADMIN only.
 */
@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  /** List projects (read-only for all authenticated users) */
  @Get()
  async findAll() {
    return this.projectsService.findAll();
  }

  /** Get one project (read-only for all authenticated users) */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  /** Create project (ADMIN only) */
  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() dto: CreateProjectDto, @GetUser() user: JwtUser) {
    return this.projectsService.create(dto, user);
  }

  /** Update project (ADMIN only) */
  @Patch(':id')
  @Roles(Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @GetUser() user: JwtUser,
  ) {
    return this.projectsService.update(id, dto, user);
  }

  /** Soft delete project (ADMIN only) */
  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string, @GetUser() user: JwtUser) {
    return this.projectsService.remove(id, user);
  }
}
