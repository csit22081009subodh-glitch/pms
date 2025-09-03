import { Role } from 'src/common/enums/user.role.enum';
import { ProjectMember } from 'src/projects/entities/project-member.entity';
import { Project } from 'src/projects/entities/project.entity';
import { Subtask } from 'src/subtasks/entities/subtask.entity';

import { Task } from 'src/tasks/entities/task.entity';
import { Worklog } from 'src/worklogs/entities/worklog.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  user_id: string;

  @Column({ length: 80 })
  first_name: string;

  @Column({ length: 80 })
  last_name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  isDefaultPassword: boolean;

  @Column({ select: false })
  password: string;

  // Store combined phone in E.164 (e.g., +9779812345678)
  @Column({ name: 'phone', length: 20, unique: true })
  phone: string;

  @Column({ length: 120 })
  designation: string;

  @Column({ type: 'text', nullable: true })
  avatar: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  department_name?: string;

  @Column({
    type: 'enum',
    enum: Role,
    enumName: 'user_role_enum',
    default: Role.USER,
  })
  user_role: Role;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  created_by?: User | null;

  @OneToMany(() => Project, (p) => p.owner)
  owned_projects?: Project[];

  @OneToMany(() => ProjectMember, (pm) => pm.user)
  project_memberships?: ProjectMember[];

  @OneToMany(() => Task, (t) => t.owner)
  owned_tasks?: Task[];

  @OneToMany(() => Task, (t) => t.assignee)
  assigned_tasks?: Task[];

  @OneToMany(() => Subtask, (s) => s.reporter)
  reported_subtasks?: Subtask[];

  @OneToMany(() => Subtask, (s) => s.assignee)
  assigned_subtasks?: Subtask[];

  @OneToMany(() => Worklog, (w) => w.user)
  worklogs?: Worklog[];
}
