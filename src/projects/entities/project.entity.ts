import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ProjectStatus } from 'src/common/enums/project.status.enum';
import { Task } from 'src/tasks/entities/task.entity';
import { User } from 'src/user/entities/user.entity';
import { ProjectMember } from './project-member.entity';

@Entity({ name: 'projects' })
export class Project {
  @PrimaryGeneratedColumn('uuid')
  project_id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'date', nullable: true })
  start_date: Date | null;

  @Column({ type: 'date', nullable: true })
  end_date: Date | null;

  @Column({ type: 'simple-array', nullable: true })
  project_roles: string[] | null;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.ON_PROGRESS,
  })
  project_status: ProjectStatus;

  // projects.user_id - user.user_id (owner/creator of project)
  @ManyToOne(() => User, (u) => u.owned_projects, { nullable: true })
  owner?: User;

  @OneToMany(() => ProjectMember, (pm) => pm.project)
  members?: ProjectMember[];

  @OneToMany(() => Task, (t) => t.project)
  tasks?: Task[];
}
