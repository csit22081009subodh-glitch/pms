import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';

import { Role } from 'src/common/enums/user.role.enum';
import { User } from 'src/user/entities/user.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './entities/project.entity';
import { NotificationService } from 'src/notification/notification.service';

/** JWT user shape used throughout services */
type JwtUser = { user_id: string; role: Role };

/** Allow DTOs to optionally carry project_roles in either string or string[] form */
type WithProjectRoles = { project_roles?: string | string[] | null };

/**
 * normalizeProjectRoles
 * ---------------------
 * Accepts string | string[] | null/undefined and returns a clean, NON-NULL string[].
 */
function normalizeProjectRoles(
  input: string | string[] | null | undefined,
): string[] {
  if (input == null) return [];
  if (Array.isArray(input))
    return input.map((s) => String(s).trim()).filter(Boolean);
  return String(input)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * parseDateOrNull
 * ---------------
 * Converts acceptable DTO date inputs (Date|string|null/undefined) into Date|null.
 */
function parseDateOrNull(d?: string | Date | null): Date | null {
  if (d == null) return null;
  if (d instanceof Date) {
    if (isNaN(d.valueOf())) throw new BadRequestException('Invalid date value');
    return d;
  }
  const asDate = new Date(d);
  if (isNaN(asDate.valueOf()))
    throw new BadRequestException('Invalid date value');
  return asDate;
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projects: Repository<Project>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly notificationService: NotificationService,
  ) {}

  /**
   * findAll
   * -------
   * Any authenticated user can view all non-archived (soft-not-deleted) projects.
   */
  async findAll() {
    return this.projects.find({
      where: { deleted_at: IsNull() }, // requires @DeleteDateColumn on Project
      relations: ['owner'],
      order: { title: 'ASC' },
    });
  }

  /**
   * findOne
   * -------
   * Any authenticated user can view a single non-archived project by id.
   */
  async findOne(id: string) {
    const project = await this.projects.findOne({
      where: { project_id: id, deleted_at: IsNull() },
      relations: ['owner'],
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  /**
   * create (ADMIN only)
   * -------------------
   * - Validates/derives owner (from dto.ownerUserId or current admin)
   * - Validates dates (start <= end) when provided
   * - Normalizes project_roles to string[]
   */

  //todo:previous code block before implemnting notifications
  // async create(
  //   dto: CreateProjectDto & Partial<WithProjectRoles>,
  //   currentUser: JwtUser,
  // ) {
  //   if (currentUser.role !== Role.ADMIN) {
  //     throw new ForbiddenException('Only ADMIN can create projects');
  //   }

  //   // Resolve owner: prefer dto.ownerUserId, else the current admin
  //   const ownerId = dto.ownerUserId ?? currentUser.user_id;
  //   const owner = await this.users.findOne({ where: { user_id: ownerId } });
  //   if (!owner) throw new BadRequestException('Owner user not found');

  //   const start = parseDateOrNull(
  //     dto.start_date as unknown as string | Date | null,
  //   );
  //   const end = parseDateOrNull(
  //     dto.end_date as unknown as string | Date | null,
  //   );
  //   if (start && end && start > end) {
  //     throw new BadRequestException(
  //       'start_date must be before or equal to end_date',
  //     );
  //   }

  //   const roles = normalizeProjectRoles(dto.project_roles);

  //   const entity = this.projects.create({
  //     title: dto.title,
  //     description: dto.description ?? null,
  //     start_date: start,
  //     end_date: end,
  //     project_roles: roles, // always string[]
  //     owner, // relation set; if your entity uses ownerUserId, this still works
  //     project_status: dto.project_status, // will use entity default if undefined
  //   });

  //   return this.projects.save(entity);
  // }

  async create(
    dto: CreateProjectDto & Partial<WithProjectRoles>,
    currentUser: JwtUser,
  ) {
    if (currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException('Only ADMIN can create projects');
    }

    // Resolve owner
    const owner = await this.users.findOne({
      where: { user_id: dto.ownerUserId },
    });
    if (!owner) throw new BadRequestException('Owner user not found');

    const start = parseDateOrNull(dto.start_date as string | null);
    const end = parseDateOrNull(dto.end_date as string | null);
    if (start && end && start > end) {
      throw new BadRequestException(
        'start_date must be before or equal to end_date',
      );
    }

    const roles = normalizeProjectRoles(dto.project_roles);

    const entity = this.projects.create({
      title: dto.title,
      description: dto.description ?? null,
      start_date: start,
      end_date: end,
      project_roles: roles,
      owner,
      project_status: dto.project_status,
    });

    const savedProject = await this.projects.save(entity);

    // Notify owner
    await this.notificationService.notifyUser(
      owner,
      `You are assigned as OWNER of project: ${savedProject.title}`,
    );

    //  Notify all team members
    if (dto.members?.length) {
      const memberIds = dto.members.map((m) => m.user_id);
      const members = await this.users.find({
        where: { user_id: In(memberIds) },
      });

      for (const member of members) {
        const memberRole =
          dto.members.find((m) => m.user_id === member.user_id)?.role ??
          'MEMBER';

        await this.notificationService.notifyUser(
          member,
          `You are assigned as ${memberRole} in project: ${savedProject.title}`,
        );
      }
    }

    return savedProject;
  }

  /**
   * update (ADMIN only)
   * -------------------
   * - Partial update with strict conversions
   * - Validates date ordering if both supplied
   * - Keeps project_roles as non-null string[]
   */
  async update(
    id: string,
    dto: UpdateProjectDto & Partial<WithProjectRoles>,
    currentUser: JwtUser,
  ) {
    if (currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException('Only ADMIN can update projects');
    }

    const existing = await this.projects.findOne({
      where: { project_id: id, deleted_at: IsNull() },
      relations: ['owner'],
    });
    if (!existing) throw new NotFoundException('Project not found');

    // Prepare next dates
    const nextStart =
      dto.start_date !== undefined
        ? parseDateOrNull(dto.start_date as unknown as string | Date | null)
        : existing.start_date;

    const nextEnd =
      dto.end_date !== undefined
        ? parseDateOrNull(dto.end_date as unknown as string | Date | null)
        : existing.end_date;

    if (nextStart && nextEnd && nextStart > nextEnd) {
      throw new BadRequestException(
        'start_date must be before or equal to end_date',
      );
    }

    // Prepare next roles (always string[])
    const nextRoles =
      dto.project_roles !== undefined
        ? normalizeProjectRoles(dto.project_roles)
        : (existing.project_roles ?? []);

    // Optional: transfer ownership (admin-only)
    if (dto.ownerUserId) {
      const newOwner = await this.users.findOne({
        where: { user_id: dto.ownerUserId },
      });
      if (!newOwner) throw new BadRequestException('New owner not found');
      existing.owner = newOwner;
    }

    // Apply changes
    existing.title = dto.title ?? existing.title;
    existing.description =
      dto.description !== undefined ? dto.description : existing.description;
    existing.start_date = nextStart;
    existing.end_date = nextEnd;
    existing.project_roles = nextRoles;
    if (dto.project_status !== undefined) {
      existing.project_status = dto.project_status;
    }

    return this.projects.save(existing);
  }

  /**
   * remove (ADMIN only, SOFT DELETE)
   * --------------------------------
   * Performs a soft delete.
   */
  async remove(id: string, currentUser: JwtUser) {
    if (currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException('Only ADMIN can delete projects');
    }

    const existing = await this.projects.findOne({
      where: { project_id: id, deleted_at: IsNull() },
    });
    if (!existing) throw new NotFoundException('Project not found');

    await this.projects.softDelete(id);
    return { id, status: 'archived' as const };
  }
}
